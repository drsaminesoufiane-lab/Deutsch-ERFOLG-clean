-- PROPOSAL ONLY. Review and apply after explicit approval, after the V8 hearing library migrations.
begin;
create table de_exam_v8.hearing_sync_bindings (
 revision uuid not null references de_exam_v8.revisions(id) on delete cascade,
 part integer not null check(part>=0),
 asset uuid not null references de_exam_v8.hearing_assets(id),
 script jsonb not null,
 primary key(revision,part)
);
create table de_exam_v8.hearing_auto_intents (
 revision uuid primary key references de_exam_v8.revisions(id) on delete cascade,
 content_snapshot jsonb not null,
 authorized_by uuid not null,
 authorized_at timestamptz not null default now()
);
alter table de_exam_v8.hearing_sync_bindings enable row level security;
alter table de_exam_v8.hearing_auto_intents enable row level security;
revoke all on de_exam_v8.hearing_sync_bindings,de_exam_v8.hearing_auto_intents from public,anon,authenticated;
grant all on de_exam_v8.hearing_sync_bindings,de_exam_v8.hearing_auto_intents to service_role;

-- The existing publication workflow remains authoritative. An administrator must explicitly
-- authorize this exact draft before the producer may publish it.
create function de_exam_v8.hearing_content_ready(p_content jsonb) returns boolean
language plpgsql immutable set search_path='' as $$
declare p jsonb; q jsonb; l text; script_text text;
begin
 if p_content->>'skill' is distinct from 'hoeren'
 or nullif(btrim(p_content->>'title'),'') is null
 or not coalesce((p_content->>'minutes')::numeric between 1 and 1440,false)
 or not coalesce((p_content->>'pass')::numeric between 0 and 100,false)
 or jsonb_typeof(p_content->'parts') is distinct from 'array' then return false; end if;
 if jsonb_array_length(p_content->'parts')=0 then return false; end if;
 for p in select value from jsonb_array_elements(p_content->'parts') loop
  if nullif(btrim(p->>'title'),'') is null or nullif(btrim(p->>'instruction'),'') is null
   or jsonb_typeof(p->'audio_script'->'turns') is distinct from 'array'
   or jsonb_typeof(p->'audio_script'->'speakers') is distinct from 'array'
   or jsonb_typeof(p->'questions') is distinct from 'array'
   or nullif(btrim(p->>'audio_transcript'),'') is null then return false; end if;
  if jsonb_array_length(p->'audio_script'->'turns')=0 or jsonb_array_length(p->'audio_script'->'speakers')=0
   or jsonb_array_length(p->'questions')=0 then return false; end if;
  if exists(select 1 from jsonb_array_elements(p->'audio_script'->'turns') t
   where nullif(btrim(t->>'text'),'') is null or nullif(t->>'speaker','') is null
   or not exists(select 1 from jsonb_array_elements(p->'audio_script'->'speakers') s
      where s->>'speaker'=t->>'speaker' and nullif(s->>'voice','') is not null)) then return false; end if;
  select string_agg(t->>'text',' ') into script_text from jsonb_array_elements(p->'audio_script'->'turns') t;
  foreach l in array array['fr','en','ar'] loop
   if nullif(btrim(p->'audio_translations'->>l),'') is null
    or nullif(btrim(p->'translations'->l->>'instruction'),'') is null then return false; end if;
  end loop;
  for q in select value from jsonb_array_elements(p->'questions') loop
   if nullif(btrim(q->>'id'),'') is null or nullif(btrim(q->>'prompt'),'') is null
    or nullif(btrim(q->>'why'),'') is null or nullif(q->>'evidence','') is null
    or strpos(script_text,q->>'evidence')=0 or jsonb_typeof(q->'options') is distinct from 'array'
    or jsonb_typeof(q->'answer') is distinct from 'number' then return false; end if;
   if jsonb_array_length(q->'options')<2 or (q->>'answer')::numeric<>trunc((q->>'answer')::numeric)
    or (q->>'answer')::integer not between 0 and jsonb_array_length(q->'options')-1
    or exists(select 1 from jsonb_array_elements(q->'options') o where jsonb_typeof(o) is distinct from 'string' or nullif(btrim(o#>>'{}'),'') is null) then return false; end if;
   foreach l in array array['fr','en','ar'] loop
    if nullif(btrim(q->'translations'->l->>'prompt'),'') is null or nullif(btrim(q->'translations'->l->>'why'),'') is null
     or jsonb_typeof(q->'translations'->l->'options') is distinct from 'array' then return false; end if;
    if jsonb_array_length(q->'translations'->l->'options')<>jsonb_array_length(q->'options')
     or exists(select 1 from jsonb_array_elements(q->'translations'->l->'options') o where jsonb_typeof(o) is distinct from 'string' or nullif(btrim(o#>>'{}'),'') is null) then return false; end if;
   end loop;
  end loop;
 end loop;
 return true;
exception when others then return false;
end $$;

create function de_exam_v8.hearing_ready(p_revision uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select coalesce((select de_exam_v8.hearing_content_ready(r.content)
 and not exists(select 1 from jsonb_array_elements(r.content->'parts') with ordinality p(doc,n)
  where not exists(select 1 from de_exam_v8.hearing_sync_bindings b
   join de_exam_v8.hearing_assets a on a.id=b.asset and a.state='approved'
   join de_exam_v8.hearing_asset_links l on l.revision=b.revision and l.part=b.part and l.asset=b.asset
   where b.revision=r.id and b.part=p.n-1 and b.script=p.doc->'audio_script'
    and a.audio_checksum is not null and a.cloudinary_version is not null and a.byte_size>=1024))
 from de_exam_v8.revisions r where r.id=p_revision),false)
$$;

-- Called only from the two privileged workflows below. Recheck the snapshot and
-- serialize with the existing editor's model lock before changing publication.
create function de_exam_v8.publish_ready_hearing(p_revision uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare r de_exam_v8.revisions;
begin
 select * into strict r from de_exam_v8.revisions where id=p_revision;
 perform pg_advisory_xact_lock(hashtextextended('de-exam-v8-publish:'||r.model,0));
 select * into strict r from de_exam_v8.revisions where id=p_revision for update;
 if r.published or r.archived or not de_exam_v8.hearing_ready(r.id)
  or not exists(select 1 from de_exam_v8.hearing_auto_intents i where i.revision=r.id and i.content_snapshot=r.content)
  or r.revision<>(select max(z.revision) from de_exam_v8.revisions z where z.model=r.model) then return false; end if;
 if auth.role()='service_role' then
  if not exists(select 1 from de_exam_v8.hearing_auto_intents i join public.admin_access a on a.user_id=i.authorized_by
    join public.profiles p on p.id=a.user_id where i.revision=r.id and a.is_owner and p.role='admin') then return false; end if;
  perform set_config('de_exam_v8.hearing_publish_revision',r.id::text,true);
 end if;
 update de_exam_v8.revisions set published=false where model=r.model and published and id<>r.id;
 update de_exam_v8.revisions set published=true where id=r.id;
 delete from de_exam_v8.hearing_auto_intents where revision=r.id;
 return true;
end $$;

create function public.de_exam_v8_hearing_auto_authorize(p_revision uuid,p_enable boolean) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); access_doc jsonb; r de_exam_v8.revisions;
begin
 if u is null then raise exception 'authentication_required' using errcode='42501'; end if;
 access_doc:=public.admin_my_access();
 if not exists(select 1 from public.profiles where id=u and role='admin') or access_doc is null
  or not coalesce((access_doc->>'owner')::boolean,false) then
  raise exception 'admin_required' using errcode='42501'; end if;
 select * into strict r from de_exam_v8.revisions where id=p_revision;
 perform pg_advisory_xact_lock(hashtextextended('de-exam-v8-publish:'||r.model,0));
 select * into strict r from de_exam_v8.revisions where id=p_revision for update;
 if r.content->>'skill' is distinct from 'hoeren' or r.archived then raise exception 'invalid_revision'; end if;
 if p_enable then
  if not de_exam_v8.hearing_content_ready(r.content) then raise exception 'incomplete_content'; end if;
  -- Reuse already reviewed recordings for a new revision only when the complete
  -- script and level match. No producer request or audio generation is needed.
  insert into de_exam_v8.hearing_asset_links(revision,part,asset)
  select r.id,(p.n-1)::integer,b.asset
  from jsonb_array_elements(r.content->'parts') with ordinality p(doc,n)
  cross join lateral (
   select b0.asset from de_exam_v8.hearing_sync_bindings b0
   join de_exam_v8.hearing_assets a on a.id=b0.asset and a.state='approved' and a.level=r.level
   where b0.script=p.doc->'audio_script' order by b0.asset limit 1
  ) b
  on conflict(revision,part) do nothing;
  insert into de_exam_v8.hearing_auto_intents(revision,content_snapshot,authorized_by) values(r.id,r.content,u)
  on conflict(revision) do update set content_snapshot=excluded.content_snapshot,authorized_by=excluded.authorized_by,authorized_at=now();
 else delete from de_exam_v8.hearing_auto_intents where revision=r.id; end if;
 return jsonb_build_object('authorized',p_enable,'published',case when p_enable then de_exam_v8.publish_ready_hearing(r.id) else false end);
end $$;

create function public.de_exam_v8_hearing_sync_targets(p_links jsonb,p_level text,p_fingerprint text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare l jsonb; r de_exam_v8.revisions; p jsonb; result jsonb:='[]'; matches integer;
begin
 if jsonb_typeof(p_links) is distinct from 'array' or jsonb_array_length(p_links) not between 1 and 20 then raise exception 'invalid_links'; end if;
 for l in select value from jsonb_array_elements(p_links) loop
  if l->>'provider' not in ('goethe','oesd','telc') or (l->>'part')::integer not between 1 and 20 then raise exception 'invalid_link'; end if;
  select count(*) into matches from (
   select distinct on (model) id,model,providers,level,content,archived
   from de_exam_v8.revisions where level=p_level and content->>'skill'='hoeren'
   and content->>'exam_group_id'=l->>'package' order by model,revision desc
  ) v where l->>'provider'=any(v.providers) and not v.archived;
  if matches<>1 then raise exception 'ambiguous_or_missing_target'; end if;
  select v.* into strict r from (
   select distinct on (model) * from de_exam_v8.revisions where level=p_level and content->>'skill'='hoeren'
    and content->>'exam_group_id'=l->>'package' order by model,revision desc
  ) v where l->>'provider'=any(v.providers) and not v.archived;
  select value into strict p from jsonb_array_elements(r.content->'parts') with ordinality x(value,n) where n=(l->>'part')::integer;
  if jsonb_typeof(p->'audio_script') is distinct from 'object' then raise exception 'missing_script'; end if;
  result:=result||jsonb_build_array(jsonb_build_object('revision',r.id,'part',(l->>'part')::integer-1,'script',p->'audio_script',
    'bound',exists(select 1 from de_exam_v8.hearing_sync_bindings b join de_exam_v8.hearing_assets a on a.id=b.asset and a.state in ('review','approved')
      join de_exam_v8.hearing_asset_links al on al.revision=b.revision and al.part=b.part and al.asset=b.asset
      where b.revision=r.id and b.part=(l->>'part')::integer-1 and b.script=p->'audio_script' and a.fingerprint=p_fingerprint)));
 end loop;
 if (select count(distinct (x->>'revision',x->>'part')) from jsonb_array_elements(result) x)<>jsonb_array_length(result) then raise exception 'duplicate_targets'; end if;
 return result;
end $$;

create function public.de_exam_v8_hearing_sync_commit(p_receipt jsonb,p_targets jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare a de_exam_v8.hearing_assets; r de_exam_v8.revisions; t jsonb; p jsonb; ref jsonb:=p_receipt->'reference';
 fp text:=p_receipt->>'fingerprint'; rev uuid; part_no integer; published_ids jsonb:='[]'; candidate uuid;
begin
 if fp !~ '^[a-f0-9]{64}$' or ref->>'sha256' !~ '^[a-f0-9]{64}$'
  or ref->>'public_id' is distinct from 'deutsch-erfolg/hoeren/'||fp
  or p_receipt->'quality'->>'state' is distinct from 'automated-approved'
  or jsonb_typeof(p_targets) is distinct from 'array' or jsonb_array_length(p_targets) not between 1 and 20 then raise exception 'invalid_receipt'; end if;
 perform pg_advisory_xact_lock(hashtextextended('hearing-sync:'||fp,0));
 select * into a from de_exam_v8.hearing_assets where object_key=ref->>'public_id' order by generation desc limit 1 for update;
 if found then
  if a.state not in ('review','approved') or a.audio_checksum is distinct from ref->>'sha256' or a.cloudinary_version is distinct from (ref->>'version')::bigint
   or a.fingerprint is distinct from fp then raise exception 'asset_conflict'; end if;
 else
  insert into de_exam_v8.hearing_assets(fingerprint,generation,object_key,cloudinary_version,cloudinary_asset_id,model,level,voice_config,content_hash,audio_checksum,byte_size,duration_ms,state,generated_at,reviewed_at,review_note)
  values(fp,1,ref->>'public_id',(ref->>'version')::bigint,ref->>'asset_id',p_receipt->'generation'->>'model',
   p_receipt->'generation'->>'level',p_receipt->'generation'->'voices',fp,ref->>'sha256',(ref->>'bytes')::bigint,
   round((p_receipt->'quality'->'metrics'->>'seconds')::numeric*1000)::integer,'review',now(),null,'Automated checks passed; listening review required')
  returning * into a;
 end if;
 for t in select to_jsonb(m.model) from (select distinct r0.model from de_exam_v8.revisions r0
  join (select (x->>'revision')::uuid id from jsonb_array_elements(p_targets) x) ids on ids.id=r0.id order by r0.model) m loop
  perform pg_advisory_xact_lock(hashtextextended('de-exam-v8-publish:'||(t#>>'{}'),0));
 end loop;
 for t in select value from jsonb_array_elements(p_targets) order by value->>'revision',value->>'part' loop
  rev:=(t->>'revision')::uuid; part_no:=(t->>'part')::integer;
  select * into strict r from de_exam_v8.revisions where id=rev for update;
  if r.archived or r.level is distinct from p_receipt->'generation'->>'level' or r.content->>'skill' is distinct from 'hoeren' then raise exception 'invalid_target'; end if;
  p:=r.content->'parts'->part_no->'audio_script';
  if p is null or p is distinct from t->'script' then raise exception 'script_changed'; end if;
  if r.published and exists(select 1 from de_exam_v8.hearing_sync_bindings b
     where b.revision=rev and b.part=part_no and b.asset<>a.id) then raise exception 'published_binding_immutable'; end if;
  -- Bindings are only created after the server compared the actual script and verified the download.
  insert into de_exam_v8.hearing_asset_links(revision,part,asset) values(rev,part_no,a.id)
   on conflict(revision,part) do update set asset=excluded.asset,created_at=now();
  insert into de_exam_v8.hearing_sync_bindings(revision,part,asset,script) values(rev,part_no,a.id,p)
   on conflict(revision,part) do update set asset=excluded.asset,script=excluded.script;
 end loop;
 for candidate in select distinct (x->>'revision')::uuid from jsonb_array_elements(p_targets) x order by 1 loop
  select * into strict r from de_exam_v8.revisions where id=candidate;
  if de_exam_v8.publish_ready_hearing(r.id) then
   published_ids:=published_ids||jsonb_build_array(r.id);
  end if;
 end loop;
 return jsonb_build_object('asset',a.id,'published',published_ids);
end $$;

-- Reuse only an exact script already reviewed for this asset. The first binding
-- is established by a human review of the asset and its explicit revision links.
create function de_exam_v8.bind_reviewed_hearing() returns trigger
language plpgsql security definer set search_path='' as $$
declare link record; script jsonb;
begin
 if new.state<>'approved' or old.state is not distinct from new.state then return new; end if;
 if new.reviewed_by is not null then
  for link in select l.revision,l.part from de_exam_v8.hearing_asset_links l where l.asset=new.id loop
   select r.content->'parts'->link.part->'audio_script' into script
    from de_exam_v8.revisions r where r.id=link.revision and r.level=new.level
     and r.content->>'skill'='hoeren' and not r.archived;
   if jsonb_typeof(script)='object' then
    insert into de_exam_v8.hearing_sync_bindings(revision,part,asset,script)
     values(link.revision,link.part,new.id,script)
     on conflict(revision,part) do update set asset=excluded.asset,script=excluded.script
     where not exists(select 1 from de_exam_v8.revisions r where r.id=excluded.revision and r.published);
   end if;
  end loop;
 end if;
 return new;
end $$;
-- PostgreSQL runs same-event triggers in name order, so binding precedes publication.
create trigger hearing_bind_review before update of state on de_exam_v8.hearing_assets
 for each row execute function de_exam_v8.bind_reviewed_hearing();
revoke all on function de_exam_v8.bind_reviewed_hearing() from public,anon,authenticated;

-- Human review via the existing asset-review workflow can complete an authorized draft.
create function de_exam_v8.publish_reviewed_hearing() returns trigger
language plpgsql security definer set search_path='' as $$
declare candidate uuid;
begin
 if new.state='approved' and old.state is distinct from new.state then
  for candidate in select distinct b.revision from de_exam_v8.hearing_sync_bindings b
   where b.asset=new.id order by b.revision loop
   perform de_exam_v8.publish_ready_hearing(candidate);
  end loop;
 end if;
 return new;
end $$;
create trigger hearing_review_publication after update of state on de_exam_v8.hearing_assets
 for each row execute function de_exam_v8.publish_reviewed_hearing();
revoke all on function de_exam_v8.publish_reviewed_hearing() from public,anon,authenticated;

-- Preserve the collaborator workspace's owner-only publication guard when installed.
-- Install this migration after the pedagogical workspace migration if that workspace is used.
do $compat$
begin
 if to_regprocedure('de_exam_v8.guard_owner_publication()') is not null then
  execute 'create table de_exam_v8.hearing_guard_backup(definition text not null)';
  execute 'alter table de_exam_v8.hearing_guard_backup enable row level security';
  execute 'revoke all on de_exam_v8.hearing_guard_backup from public,anon,authenticated';
  execute 'insert into de_exam_v8.hearing_guard_backup select pg_get_functiondef(''de_exam_v8.guard_owner_publication()''::regprocedure)';
  execute $fn$
   create or replace function de_exam_v8.guard_owner_publication() returns trigger
   language plpgsql security definer set search_path='' as $body$
   declare approved boolean:=false; target uuid;
   begin
    if (tg_op='INSERT' and new.published) or (tg_op='UPDATE' and (old.published or new.published))
      or (tg_op='DELETE' and old.published) then
     if not de_exam_v8.pedagogy_owner() then
      if auth.role()='service_role' and tg_op='UPDATE' then
       target:=nullif(current_setting('de_exam_v8.hearing_publish_revision',true),'')::uuid;
       select exists(select 1 from de_exam_v8.revisions r
        join de_exam_v8.hearing_auto_intents i on i.revision=r.id
        join public.admin_access a on a.user_id=i.authorized_by and a.is_owner
        join public.profiles p on p.id=a.user_id and p.role='admin'
        where r.id=target and r.model=new.model and i.content_snapshot=r.content
         and (new.id=target or (old.published and not new.published))) into approved;
      end if;
      if not approved then raise exception 'owner_publication_required' using errcode='42501'; end if;
     end if;
    end if;
    if tg_op='DELETE' then return old; end if;
    return new;
   end $body$
  $fn$;
 end if;
end $compat$;

-- Prevent alternate editor endpoints from publishing unverified audio.
create function de_exam_v8.hearing_publish_guard() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.published and new.content->>'skill'='hoeren' then
  if tg_op='INSERT' then raise exception 'hearing_not_ready'; end if;
  if new.content is distinct from old.content or not de_exam_v8.hearing_ready(new.id) then
   raise exception 'hearing_not_ready'; end if;
 end if;
 return new;
end $$;
create trigger hearing_verified_publication before insert or update of published,content on de_exam_v8.revisions
 for each row execute function de_exam_v8.hearing_publish_guard();

-- Preserve the production student-catalog repair on fresh installations too.
-- Existing installations may already contain the corrected definition.
do $catalog_repair$
declare d text;
 old_sql constant text := 'select coalesce(max(points),-1) into previous_best from de_exam_v8.rewards where student=u and model=r.model;';
 new_sql constant text := 'select coalesce(max(score),-1) into previous_best from de_exam_v8.rewards where student=u and model=r.model;';
begin
 select pg_get_functiondef('public.de_exam_v8(text,jsonb)'::regprocedure) into d;
 if strpos(d,new_sql)>0 and strpos(d,old_sql)=0 then return; end if;
 if (length(d)-length(replace(d,old_sql,'')))/length(old_sql)<>1 then
  raise exception 'exam_catalog_repair_definition_changed';
 end if;
 execute replace(d,old_sql,new_sql);
end $catalog_repair$;

-- Enforce the same gate for older clients calling the original RPCs directly.
-- Keep the existing implementation private and delegate all other actions to it.
alter function public.de_exam_v8(text,jsonb) rename to de_exam_v8_before_hearing_gate;
alter function public.de_exam_v8_skill_catalog(text,text,text) rename to de_exam_v8_skill_catalog_before_hearing_gate;
alter function public.de_exam_v8_hearing_asset_for_student(text,text,integer,uuid) rename to de_exam_v8_hearing_asset_before_gate;
revoke all on function public.de_exam_v8_before_hearing_gate(text,jsonb),
 public.de_exam_v8_skill_catalog_before_hearing_gate(text,text,text),
 public.de_exam_v8_hearing_asset_before_gate(text,text,integer,uuid) from public,anon,authenticated;
create function public.de_exam_v8(action text,arg jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare result jsonb; rev uuid;
begin
 if action in ('read','answer','finish') and auth.uid() is not null then
  select a.revision into rev from de_exam_v8.attempts a
   where a.id=nullif(arg->>'attempt','')::uuid and a.student=auth.uid();
  if exists(select 1 from de_exam_v8.revisions r where r.id=rev and r.content->>'skill'='hoeren')
   and not de_exam_v8.hearing_ready(rev) then raise exception 'hearing_not_ready' using errcode='42501'; end if;
 end if;
 result:=public.de_exam_v8_before_hearing_gate(action,arg);
 if action='catalog' then
  select coalesce(jsonb_agg(x),'[]'::jsonb) into result from jsonb_array_elements(result) x
   join de_exam_v8.revisions r on r.id=(x->>'id')::uuid
   where coalesce(r.content->>'skill','lesen')<>'hoeren' or de_exam_v8.hearing_ready(r.id);
 end if;
 return result;
end $$;
create function public.de_exam_v8_skill_catalog(p_provider text,p_level text,p_skill text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 result:=public.de_exam_v8_skill_catalog_before_hearing_gate(p_provider,p_level,p_skill);
 if p_skill='hoeren' then
  select coalesce(jsonb_agg(x),'[]'::jsonb) into result from jsonb_array_elements(result) x
   where de_exam_v8.hearing_ready((x->>'id')::uuid);
 end if;
 return result;
end $$;
create function public.de_exam_v8_hearing_asset_for_student(p_revision text,p_provider text,p_part integer,p_attempt uuid default null) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 if not de_exam_v8.hearing_ready(p_revision::uuid) then raise exception 'hearing_not_ready' using errcode='42501'; end if;
 return public.de_exam_v8_hearing_asset_before_gate(p_revision,p_provider,p_part,p_attempt);
end $$;
revoke all on function public.de_exam_v8(text,jsonb),public.de_exam_v8_skill_catalog(text,text,text),
 public.de_exam_v8_hearing_asset_for_student(text,text,integer,uuid) from public,anon;
grant execute on function public.de_exam_v8(text,jsonb),public.de_exam_v8_skill_catalog(text,text,text),
 public.de_exam_v8_hearing_asset_for_student(text,text,integer,uuid) to authenticated;

create function de_exam_v8.reuse_reviewed_hearing() returns trigger
language plpgsql security definer set search_path='' as $$
declare v_script jsonb;
begin
 select r.content->'parts'->new.part->'audio_script' into v_script from de_exam_v8.revisions r
  where r.id=new.revision and r.content->>'skill'='hoeren' and not r.archived;
 if jsonb_typeof(v_script)='object' and exists(
  select 1 from de_exam_v8.hearing_sync_bindings b join de_exam_v8.hearing_assets a on a.id=b.asset
   where b.asset=new.asset and b.script=v_script and a.state='approved'
 ) then
  insert into de_exam_v8.hearing_sync_bindings(revision,part,asset,script) values(new.revision,new.part,new.asset,v_script)
   on conflict(revision,part) do nothing;
  perform de_exam_v8.publish_ready_hearing(new.revision);
 end if;
 return new;
end $$;
create trigger hearing_reuse_review after insert or update of asset on de_exam_v8.hearing_asset_links
 for each row execute function de_exam_v8.reuse_reviewed_hearing();
revoke all on function de_exam_v8.reuse_reviewed_hearing() from public,anon,authenticated;

-- Existing published items without a verified binding are withheld until synchronized.
create function public.de_exam_v8_available_catalog(p_provider text,p_level text,p_skill text default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare rows jsonb; result jsonb;
begin
 if p_skill is null then rows:=public.de_exam_v8('catalog',jsonb_build_object('provider',p_provider,'level',p_level));
 else rows:=public.de_exam_v8_skill_catalog(p_provider,p_level,p_skill); end if;
 select coalesce(jsonb_agg(x||jsonb_build_object('skill',coalesce(r.content->>'skill','lesen'))),'[]'::jsonb) into result from jsonb_array_elements(rows) x
 join de_exam_v8.revisions r on r.id=(x->>'id')::uuid
 where r.published and (coalesce(r.content->>'skill','lesen')<>'hoeren' or de_exam_v8.hearing_ready(r.id));
 return result;
end $$;
create function de_exam_v8.hearing_attempt_guard() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if exists(select 1 from de_exam_v8.revisions r where r.id=new.revision and r.content->>'skill'='hoeren')
 and not de_exam_v8.hearing_ready(new.revision) then raise exception 'hearing_not_ready' using errcode='42501'; end if;
 return new;
end $$;
create trigger hearing_attempt_ready before insert on de_exam_v8.attempts for each row execute function de_exam_v8.hearing_attempt_guard();

revoke all on function de_exam_v8.hearing_content_ready(jsonb),de_exam_v8.hearing_ready(uuid),de_exam_v8.publish_ready_hearing(uuid),de_exam_v8.hearing_publish_guard(),de_exam_v8.hearing_attempt_guard() from public,anon,authenticated;
revoke all on function public.de_exam_v8_hearing_auto_authorize(uuid,boolean),public.de_exam_v8_hearing_sync_targets(jsonb,text,text),
 public.de_exam_v8_hearing_sync_commit(jsonb,jsonb),public.de_exam_v8_available_catalog(text,text,text) from public,anon,authenticated;
grant execute on function public.de_exam_v8_hearing_auto_authorize(uuid,boolean),public.de_exam_v8_available_catalog(text,text,text) to authenticated;
grant execute on function public.de_exam_v8_hearing_sync_targets(jsonb,text,text),public.de_exam_v8_hearing_sync_commit(jsonb,jsonb) to service_role;
commit;
