-- Pedagogical workspace. Coordinate and apply manually on the primary project only.
begin;
do $pre$
begin
 if to_regclass('de_exam_v8.revisions') is null or to_regclass('public.admin_access') is null
 or to_regprocedure('public.admin_manage_access(text,uuid,text,text[])') is null
 or to_regprocedure('public.de_exam_v8_catalog_manage(text,jsonb)') is null then
  raise exception 'pedagogy_preflight_missing_dependencies';
 end if;
end $pre$;

-- Extend the existing RBAC allowlist without changing its other rules.
do $rbac$
declare definition text;
begin
 select pg_get_functiondef('public.admin_manage_access(text,uuid,text,text[])'::regprocedure) into definition;
 if position('''courses'',''tasks''' in definition)=0 then raise exception 'pedagogy_rbac_contract_changed'; end if;
 execute replace(definition,'''courses'',''tasks''','''courses'',''exam_editor'',''exam_drafts'',''tasks''');
end $rbac$;
alter table public.admin_access drop constraint admin_access_permissions_check;
alter table public.admin_access add constraint admin_access_permissions_check check (
 permissions <@ array['students','edit_students','finance','activate_pro','cancel_pro','revoke_pro','courses','exam_editor','tasks','stats','notifications','appoint','edit_admins','revoke_admins','audit','results','exam_drafts']::text[]
 and array_position(permissions,null::text) is null
 and (not ('exam_editor'=any(permissions)) or permissions <@ array['exam_editor','exam_drafts']::text[])
);

create or replace function de_exam_v8.pedagogy_owner() returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.admin_access a join public.profiles p on p.id=a.user_id
 where a.user_id=auth.uid() and a.is_owner and p.role='admin')
$$;
create or replace function de_exam_v8.pedagogy_editor() returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.admin_access a join public.profiles p on p.id=a.user_id
 where a.user_id=auth.uid() and p.role='admin' and (a.is_owner or 'exam_editor'=any(a.permissions)))
$$;
revoke all on function de_exam_v8.pedagogy_owner(),de_exam_v8.pedagogy_editor() from public,anon,authenticated;

-- A catalogue number is unique per certification, level AND skill.
do $catalog$
declare definition text;
begin
 select pg_get_functiondef('de_exam_v8.validate_catalog_number()'::regprocedure) into definition;
 if position('where r.model<>new.model and rp.provider=p and r.level=new.level' in definition)=0 then
  raise exception 'pedagogy_catalog_contract_changed';
 end if;
 execute replace(definition,'where r.model<>new.model and rp.provider=p and r.level=new.level',
  'where r.model<>new.model and rp.provider=p and r.level=new.level and coalesce(nullif(r.content->>''skill'',''''),''lesen'')=s');
end $catalog$;

-- Only the owner may grant or revoke the dedicated role, including through delegated RBAC RPCs.
create or replace function de_exam_v8.guard_pedagogy_grant() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if (case when tg_op='INSERT' then 'exam_editor'=any(new.permissions)
          when tg_op='DELETE' then 'exam_editor'=any(old.permissions)
          else ('exam_editor'=any(new.permissions)) is distinct from ('exam_editor'=any(old.permissions)) end)
 and not de_exam_v8.pedagogy_owner() then
  raise exception 'owner_required_for_exam_editor' using errcode='42501';
 end if;
 if tg_op='DELETE' then return old; end if;
 return new;
end $$;
revoke all on function de_exam_v8.guard_pedagogy_grant() from public,anon,authenticated;
create trigger exam_v8_pedagogy_grant_guard before insert or update of permissions or delete on public.admin_access
for each row execute function de_exam_v8.guard_pedagogy_grant();

-- Existing catalog RPCs may be called directly. Protect publication and live content here too.
create or replace function de_exam_v8.guard_owner_publication() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if (tg_op='INSERT' and new.published)
 or (tg_op='UPDATE' and (old.published or new.published))
 or (tg_op='DELETE' and old.published) then
  if not de_exam_v8.pedagogy_owner() then raise exception 'owner_publication_required' using errcode='42501'; end if;
 end if;
 if tg_op='DELETE' then return old; end if;
 return new;
end $$;
revoke all on function de_exam_v8.guard_owner_publication() from public,anon,authenticated;
create trigger exam_v8_owner_publication_guard before insert or update or delete on de_exam_v8.revisions
for each row execute function de_exam_v8.guard_owner_publication();

create table de_exam_v8.pedagogy_workflow(
 revision uuid primary key references de_exam_v8.revisions(id) on delete restrict,
 state text not null default 'draft' check(state in ('draft','submitted','changes_requested','published')),
 version integer not null default 1 check(version>0),
 updated_by uuid not null references auth.users(id),
 updated_at timestamptz not null default now(),
 review_note text
);
alter table de_exam_v8.pedagogy_workflow enable row level security;
revoke all on de_exam_v8.pedagogy_workflow from public,anon,authenticated;

-- Validation is repeated on the server before submission and publication.
create or replace function de_exam_v8.validate_pedagogy_doc(doc jsonb) returns void
language plpgsql set search_path='' as $$
declare part jsonb; q jsonb; lang text; turn jsonb; ids text[]:='{}'; skill text:=doc->>'skill';
begin
 if skill is null or skill not in ('lesen','hoeren','schreiben','sprechen','sprachbausteine')
 or nullif(btrim(doc->>'title'),'') is null or jsonb_typeof(doc->'parts') is distinct from 'array'
 or jsonb_array_length(doc->'parts')=0 or not coalesce((doc->>'minutes')::int between 1 and 1440,false)
 or not coalesce((doc->>'pass')::numeric between 0 and 100,false) then raise exception 'incomplete_document'; end if;
 for part in select value from jsonb_array_elements(doc->'parts') loop
  if nullif(btrim(part->>'title'),'') is null or nullif(btrim(part->>'instruction'),'') is null
  or jsonb_typeof(part->'questions') is distinct from 'array' or jsonb_array_length(part->'questions')=0 then raise exception 'incomplete_part'; end if;
  if skill='lesen' and (jsonb_typeof(part->'texts') is distinct from 'array' or jsonb_array_length(part->'texts')=0
    or exists(select 1 from jsonb_array_elements(part->'texts') t where nullif(btrim(t->>'body'),'') is null)) then raise exception 'incomplete_text'; end if;
  if skill='hoeren' and (jsonb_typeof(part->'audio_script'->'turns') is distinct from 'array'
    or jsonb_array_length(part->'audio_script'->'turns')=0
    or jsonb_typeof(part->'audio_script'->'speakers') is distinct from 'array'
    or jsonb_array_length(part->'audio_script'->'speakers') not between 1 and 4) then raise exception 'incomplete_audio_script'; end if;
  foreach lang in array array['fr','en','ar'] loop
   if nullif(btrim(part->'translations'->lang->>'instruction'),'') is null then raise exception 'part_translation_required:%',lang; end if;
   if skill='lesen' and exists(select 1 from jsonb_array_elements(part->'texts') with ordinality t(value,n)
    where nullif(btrim(part->'translations'->lang->'texts'->>(t.n-1)::integer),'') is null
     or nullif(btrim(part->'translations'->lang->'titles'->>(t.n-1)::integer),'') is null) then
    raise exception 'text_translation_required:%',lang; end if;
   if skill='hoeren' and (nullif(btrim(part->>'audio_transcript'),'') is null or
      nullif(btrim(part->'audio_translations'->>lang),'') is null) then raise exception 'audio_translation_required:%',lang; end if;
  end loop;
  if skill='hoeren' then
   for turn in select value from jsonb_array_elements(part->'audio_script'->'turns') loop
    if nullif(btrim(turn->>'text'),'') is null or not exists(select 1 from jsonb_array_elements(part->'audio_script'->'speakers') sp
     where sp->>'speaker'=turn->>'speaker' and nullif(btrim(sp->>'voice'),'') is not null) then raise exception 'invalid_audio_speaker'; end if;
   end loop;
  end if;
  for q in select value from jsonb_array_elements(part->'questions') loop
   if nullif(btrim(q->>'id'),'') is null or q->>'id'=any(ids) or nullif(btrim(q->>'prompt'),'') is null then raise exception 'invalid_question'; end if;
   ids:=array_append(ids,q->>'id');
   foreach lang in array array['fr','en','ar'] loop
    if nullif(btrim(q->'translations'->lang->>'prompt'),'') is null then raise exception 'question_translation_required:%',lang; end if;
   end loop;
   if skill in ('schreiben','sprechen') then
    if jsonb_typeof(q->'rubric') is distinct from 'array' or jsonb_array_length(q->'rubric')=0 or not exists(select 1 from jsonb_array_elements(q->'rubric') t where nullif(btrim(t#>>'{}'),'') is not null) then raise exception 'rubric_required'; end if;
   else
    if nullif(btrim(q->>'why'),'') is null or jsonb_typeof(q->'options') is distinct from 'array'
    or jsonb_array_length(q->'options')<2 or jsonb_typeof(q->'answer') is distinct from 'number'
    or not coalesce((q->>'answer')::numeric=trunc((q->>'answer')::numeric) and
       (q->>'answer')::numeric between 0 and jsonb_array_length(q->'options')-1,false)
    or exists(select 1 from jsonb_array_elements(q->'options') o where jsonb_typeof(o)<>'string' or btrim(o#>>'{}')='') then raise exception 'invalid_correction'; end if;
    foreach lang in array array['fr','en','ar'] loop
     if nullif(btrim(q->'translations'->lang->>'why'),'') is null or
       jsonb_typeof(q->'translations'->lang->'options') is distinct from 'array' or
       jsonb_array_length(q->'translations'->lang->'options')<>jsonb_array_length(q->'options') or
       exists(select 1 from jsonb_array_elements(q->'translations'->lang->'options') t where nullif(btrim(t#>>'{}'),'') is null)
     then raise exception 'correction_translation_required:%',lang; end if;
    end loop;
    if skill in ('lesen','hoeren') and nullif(btrim(q->>'evidence'),'') is not null and
      not (case when skill='hoeren' then position(q->>'evidence' in coalesce(part->>'audio_transcript',''))>0
       else exists(select 1 from jsonb_array_elements(part->'texts') t where position(q->>'evidence' in coalesce(t->>'body',''))>0) end)
    then raise exception 'evidence_not_in_source'; end if;
   end if;
  end loop;
 end loop;
end $$;
revoke all on function de_exam_v8.validate_pedagogy_doc(jsonb) from public,anon,authenticated;

create or replace function public.de_exam_v8_pedagogy(action text,arg jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); r de_exam_v8.revisions; w de_exam_v8.pedagogy_workflow; key text; n integer; cert text; lvl text; doc jsonb; rid uuid; result jsonb;
begin
 if u is null or not de_exam_v8.pedagogy_editor() then raise exception 'pedagogy_required' using errcode='42501'; end if;
 if action in ('publish','request_changes') and not de_exam_v8.pedagogy_owner() then raise exception 'owner_required' using errcode='42501'; end if;
 if action='list' then
  return coalesce((select jsonb_agg(to_jsonb(x) order by x.model) from (
   select distinct on (r.model) r.*,case when r.published then 'published' when w.state='published' then 'draft' else coalesce(w.state,'draft') end state,
    coalesce(w.version,0) workflow_version,w.review_note
   from de_exam_v8.revisions r left join de_exam_v8.pedagogy_workflow w on w.revision=r.id
   order by r.model,r.revision desc) x),'[]');
 end if;
 if action='fork' then
  select * into strict r from de_exam_v8.revisions where id=(arg->>'id')::uuid;
  key:=r.model; perform pg_advisory_xact_lock(hashtextextended('de-exam-v8-publish:'||key,0));
  select * into strict r from de_exam_v8.revisions where model=key order by revision desc limit 1 for update;
  if not r.published and not r.archived then
   insert into de_exam_v8.pedagogy_workflow(revision,updated_by) values(r.id,u) on conflict(revision) do nothing;
   return to_jsonb(r.id);
  end if;
  insert into de_exam_v8.revisions(model,revision,providers,level,free_access,content,published)
   values(key,r.revision+1,r.providers,r.level,r.free_access,r.content,false) returning * into r;
  insert into de_exam_v8.pedagogy_workflow(revision,updated_by) values(r.id,u);
  return to_jsonb(r.id);
 end if;
 if action='save' then
  key:=arg->>'model'; lvl:=arg->>'level'; doc:=arg->'content'; cert:=arg->'providers'->>0;
  if key is null or key !~ '^[a-z0-9][-a-z0-9]{0,99}$' or lvl is null or lvl not in ('b1','b2')
  or jsonb_typeof(arg->'providers') is distinct from 'array' or jsonb_array_length(arg->'providers')<>1
  or cert is null or cert not in ('goethe','telc','oesd') or jsonb_typeof(arg->'free_access') is distinct from 'boolean'
  or jsonb_typeof(doc) is distinct from 'object' or octet_length(doc::text)>2097152
  or coalesce(doc->>'skill','') not in ('lesen','hoeren','schreiben','sprechen','sprachbausteine')
  or (doc->>'skill'='sprachbausteine' and cert<>'telc')
  or nullif(btrim(doc->>'title'),'') is null or coalesce((doc->>'catalog_number')::int,0) not between 1 and 999 then raise exception 'invalid_draft_settings'; end if;
  perform pg_advisory_xact_lock(hashtextextended('de-exam-v8-publish:'||key,0));
  rid:=nullif(arg->>'revision_id','')::uuid;
  if rid is null then
   if lvl='b2' then raise exception 'new_b2_subjects_disabled'; end if;
   if exists(select 1 from de_exam_v8.revisions where model=key) then raise exception 'model_already_exists'; end if;
   insert into de_exam_v8.revisions(model,revision,providers,level,free_access,content,published)
    values(key,1,array[cert],lvl,(arg->>'free_access')::boolean,doc,false) returning * into r;
   insert into de_exam_v8.pedagogy_workflow(revision,updated_by) values(r.id,u);
  else
   select * into strict r from de_exam_v8.revisions where id=rid and model=key for update;
   if (r.level='b2' or lvl='b2') and (r.level<>lvl or r.providers<>array[cert] or r.content->>'skill' is distinct from doc->>'skill'
     or r.content->>'catalog_number' is distinct from doc->>'catalog_number') then raise exception 'b2_identity_locked'; end if;
   if r.published or r.archived or r.revision<>(select max(revision) from de_exam_v8.revisions where model=key) then raise exception 'draft_not_editable'; end if;
   select * into w from de_exam_v8.pedagogy_workflow where revision=rid for update;
   if found and coalesce((arg->>'workflow_version')::int,0)<>w.version then raise exception 'draft_version_conflict'; end if;
   update de_exam_v8.revisions set providers=array[cert],level=lvl,free_access=(arg->>'free_access')::boolean,content=doc where id=rid;
   insert into de_exam_v8.pedagogy_workflow(revision,updated_by) values(rid,u)
    on conflict(revision) do update set state='draft',version=coalesce(w.version,0)+1,updated_by=u,updated_at=now(),review_note=null;
  end if;
  return to_jsonb(r.id);
 end if;
 if action in ('submit','publish','request_changes') then
  rid:=(arg->>'id')::uuid;
  select * into strict r from de_exam_v8.revisions where id=rid;
  perform pg_advisory_xact_lock(hashtextextended('de-exam-v8-publish:'||r.model,0));
  select * into strict r from de_exam_v8.revisions where id=rid for update;
  select * into strict w from de_exam_v8.pedagogy_workflow where revision=rid for update;
  if r.published or r.archived or r.revision<>(select max(revision) from de_exam_v8.revisions where model=r.model)
   or coalesce((arg->>'workflow_version')::int,0)<>w.version then raise exception 'draft_version_conflict'; end if;
  if action='submit' then
   perform de_exam_v8.validate_pedagogy_doc(r.content);
   update de_exam_v8.pedagogy_workflow set state='submitted',version=version+1,updated_by=u,updated_at=now(),review_note=null where revision=rid;
  elsif action='request_changes' then
   if w.state<>'submitted' or nullif(btrim(arg->>'note'),'') is null then raise exception 'review_note_required'; end if;
   update de_exam_v8.pedagogy_workflow set state='changes_requested',version=version+1,updated_by=u,updated_at=now(),review_note=left(arg->>'note',2000) where revision=rid;
  else
   if w.state<>'submitted' then raise exception 'submission_required'; end if;
   perform de_exam_v8.validate_pedagogy_doc(r.content);
   perform public.de_exam_v8_catalog_manage('publish',jsonb_build_object('id',rid));
   update de_exam_v8.pedagogy_workflow set state='published',version=version+1,updated_by=u,updated_at=now() where revision=rid;
  end if;
  return to_jsonb(rid);
 end if;
 raise exception 'invalid_pedagogy_action';
end $$;
revoke all on function public.de_exam_v8_pedagogy(text,jsonb) from public,anon;
grant execute on function public.de_exam_v8_pedagogy(text,jsonb) to authenticated;

-- Scope Voice Studio operations to editable drafts for delegated editors.
create or replace function public.de_exam_v8_pedagogy_hearing_scope(p_links jsonb,p_asset uuid default null)
returns boolean language plpgsql security definer set search_path='' as $$
declare link jsonb; r de_exam_v8.revisions; privileged boolean;
begin
 if auth.uid() is null then raise exception 'authentication_required' using errcode='42501'; end if;
 privileged:=de_exam_v8.pedagogy_owner() or public.admin_has_permission('courses');
 if not privileged and not de_exam_v8.pedagogy_editor() then raise exception 'pedagogy_required' using errcode='42501'; end if;
 if jsonb_typeof(p_links) is distinct from 'array' then raise exception 'invalid_links'; end if;
 for link in select value from jsonb_array_elements(p_links) loop
  select * into strict r from de_exam_v8.revisions where id=(link->>'revision')::uuid and content->>'skill'='hoeren';
  if not privileged and (r.published or r.archived or r.revision<>(select max(revision) from de_exam_v8.revisions where model=r.model)) then
   raise exception 'editable_draft_required' using errcode='42501'; end if;
  if not exists(select 1 from jsonb_array_elements(r.content->'parts') with ordinality x(value,n)
   where x.n-1=(link->>'part')::integer and jsonb_typeof(x.value->'audio_script')='object') then raise exception 'hearing_script_missing'; end if;
 end loop;
 if not privileged and p_asset is not null then
  -- An approved recording may also be shared with a published subject.
  -- Permit listening only when it is linked to a current editable draft.
  if jsonb_array_length(p_links)=0 and exists(
   select 1 from de_exam_v8.hearing_assets a join de_exam_v8.hearing_asset_links l on l.asset=a.id
   join de_exam_v8.revisions v on v.id=l.revision where a.id=p_asset and a.state='approved'
   and not v.published and not v.archived and v.revision=(select max(revision) from de_exam_v8.revisions where model=v.model)
  ) then return true; end if;
  if exists(select 1 from jsonb_array_elements(p_links) l where not exists(select 1 from de_exam_v8.hearing_production_queue q where q.asset=p_asset and q.revision=(l->>'revision')::uuid and q.part=(l->>'part')::integer))
  or not exists(select 1 from de_exam_v8.hearing_production_queue where asset=p_asset)
  or exists(select 1 from de_exam_v8.hearing_production_queue q join de_exam_v8.revisions v on v.id=q.revision where q.asset=p_asset and (v.published or v.archived))
  or exists(select 1 from de_exam_v8.hearing_asset_links l join de_exam_v8.revisions v on v.id=l.revision where l.asset=p_asset and v.published)
  then raise exception 'editable_asset_required' using errcode='42501'; end if;
 end if;
 return true;
end $$;
revoke all on function public.de_exam_v8_pedagogy_hearing_scope(jsonb,uuid) from public,anon;
grant execute on function public.de_exam_v8_pedagogy_hearing_scope(jsonb,uuid) to authenticated;

create or replace function public.de_exam_v8_pedagogy_hearing_script(p_revision uuid,p_part integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare r de_exam_v8.revisions; p jsonb;
begin
 perform public.de_exam_v8_pedagogy_hearing_scope(jsonb_build_array(jsonb_build_object('revision',p_revision,'part',p_part)));
 select * into strict r from de_exam_v8.revisions where id=p_revision;
 select value into strict p from jsonb_array_elements(r.content->'parts') with ordinality x(value,n) where n=p_part+1;
 return jsonb_build_object('level',r.level,'script',p->'audio_script');
end $$;
revoke all on function public.de_exam_v8_pedagogy_hearing_script(uuid,integer) from public,anon;
grant execute on function public.de_exam_v8_pedagogy_hearing_script(uuid,integer) to authenticated;

create or replace function public.de_exam_v8_pedagogy_hearing_missing() returns jsonb
language plpgsql security definer set search_path='' as $$
declare privileged boolean; result jsonb;
begin
 if auth.uid() is null or not (de_exam_v8.pedagogy_editor() or public.admin_has_permission('courses')) then
  raise exception 'pedagogy_required' using errcode='42501'; end if;
 privileged:=de_exam_v8.pedagogy_owner() or public.admin_has_permission('courses');
 select coalesce(jsonb_agg(jsonb_build_object('revision',r.id,'title',r.content->>'title','level',r.level,'part',x.n-1,'script',x.value->'audio_script') order by r.model,x.n),'[]')
 into result from de_exam_v8.revisions r cross join lateral jsonb_array_elements(r.content->'parts') with ordinality x(value,n)
 where r.content->>'skill'='hoeren' and jsonb_typeof(x.value->'audio_script')='object'
 and (privileged or (not r.published and not r.archived and r.revision=(select max(revision) from de_exam_v8.revisions where model=r.model)))
 and not exists(select 1 from de_exam_v8.hearing_asset_links l join de_exam_v8.hearing_assets a on a.id=l.asset and a.state='approved' where l.revision=r.id and l.part=x.n-1)
 and not exists(select 1 from de_exam_v8.hearing_production_queue q where q.revision=r.id and q.part=x.n-1 and q.state in ('generating','review','approved'));
 return result;
end $$;
revoke all on function public.de_exam_v8_pedagogy_hearing_missing() from public,anon;
grant execute on function public.de_exam_v8_pedagogy_hearing_missing() to authenticated;

-- Only expose assets connected to editable drafts; Cloudinary object keys stay server-side.
create or replace function public.de_exam_v8_pedagogy_hearing_library() returns jsonb
language plpgsql security definer set search_path='' as $$
declare privileged boolean; result jsonb;
begin
 if auth.uid() is null or not (de_exam_v8.pedagogy_editor() or public.admin_has_permission('courses')) then
  raise exception 'pedagogy_required' using errcode='42501'; end if;
 privileged:=de_exam_v8.pedagogy_owner() or public.admin_has_permission('courses');
 select coalesce(jsonb_agg(jsonb_build_object('id',a.id,'fingerprint',a.fingerprint,'generation',a.generation,
  'model',a.model,'level',a.level,'byte_size',a.byte_size,'state',a.state,'links',
  (select coalesce(jsonb_agg(jsonb_build_object('revision',l.revision,'part',l.part)),'[]')
   from (select revision,part from de_exam_v8.hearing_asset_links where asset=a.id
    union select revision,part from de_exam_v8.hearing_production_queue where asset=a.id) l
   join de_exam_v8.revisions r on r.id=l.revision
   where privileged or (not r.published and not r.archived and r.revision=(select max(v.revision) from de_exam_v8.revisions v where v.model=r.model))))
  order by a.created_at desc),'[]') into result
 from de_exam_v8.hearing_assets a
 where privileged or (a.state='approved' and exists(
   select 1 from de_exam_v8.hearing_asset_links l join de_exam_v8.revisions r on r.id=l.revision
   where l.asset=a.id and not r.published and not r.archived
    and r.revision=(select max(v.revision) from de_exam_v8.revisions v where v.model=r.model)))
 or (exists(select 1 from de_exam_v8.hearing_production_queue q join de_exam_v8.revisions r on r.id=q.revision
   where q.asset=a.id and not r.published and not r.archived and r.revision=(select max(v.revision) from de_exam_v8.revisions v where v.model=r.model))
  and not exists(select 1 from de_exam_v8.hearing_asset_links l join de_exam_v8.revisions r on r.id=l.revision where l.asset=a.id and r.published)
  and not exists(select 1 from de_exam_v8.hearing_production_queue q join de_exam_v8.revisions r on r.id=q.revision where q.asset=a.id and (r.published or r.archived)));
 return result;
end $$;
revoke all on function public.de_exam_v8_pedagogy_hearing_library() from public,anon;
grant execute on function public.de_exam_v8_pedagogy_hearing_library() to authenticated;

-- Invalidate a submission if a legacy editor changes its contents.
create or replace function de_exam_v8.invalidate_pedagogy_submission() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.content is distinct from old.content or new.providers is distinct from old.providers
 or new.level is distinct from old.level or new.free_access is distinct from old.free_access then
  update de_exam_v8.pedagogy_workflow set state='draft',version=version+1,updated_at=now(),review_note=null
  where revision=new.id;
 end if;
 return new;
end $$;
revoke all on function de_exam_v8.invalidate_pedagogy_submission() from public,anon,authenticated;
create trigger exam_v8_pedagogy_invalidate after update of content,providers,level,free_access on de_exam_v8.revisions
for each row execute function de_exam_v8.invalidate_pedagogy_submission();

commit;
