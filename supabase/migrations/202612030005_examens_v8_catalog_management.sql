-- Examens V8 catalogue numbering, publication state, and attempt-safe removal.
-- Apply after migrations 001, 002, and 004 (003 is the separate results view).
-- Prepared for manual review only. Transactional; never applied by this task.
begin;
do $preflight$
declare f regprocedure; p record;
begin
 if to_regclass('de_exam_v8.revisions') is null or to_regclass('de_exam_v8.attempts') is null then raise exception 'exam_v8_catalog_preflight: V8 tables missing'; end if;
 f:=to_regprocedure('public.admin_my_access()');
 if f is null or pg_get_function_result(f)<>'jsonb' then raise exception 'exam_v8_catalog_preflight: admin_my_access() signature mismatch'; end if;
 select prosecdef,provolatile,proconfig into p from pg_proc where oid=f;
 if not p.prosecdef or p.provolatile<>'s' or coalesce(array_to_string(p.proconfig,','),'') not like '%search_path=%' then raise exception 'exam_v8_catalog_preflight: admin access security contract mismatch'; end if;
 if to_regprocedure('public.de_exam_v8_editor(text,jsonb)') is null or to_regprocedure('public.de_exam_v8(text,jsonb)') is null then raise exception 'exam_v8_catalog_preflight: V8 RPCs missing'; end if;
 if position('revision_id' in pg_get_functiondef(to_regprocedure('public.de_exam_v8_editor(text,jsonb)'))) = 0 then raise exception 'exam_v8_catalog_preflight: apply and verify migration 004 before catalog management'; end if;
end $preflight$;

alter table de_exam_v8.revisions add column if not exists archived boolean not null default false;

create or replace function de_exam_v8.validate_catalog_number()
returns trigger language plpgsql set search_path='' as $number_guard$
declare n integer; p text; s text; remainder text; conflict_model text;
begin
 n:=coalesce(nullif(new.content->>'catalog_number','')::integer,
   nullif((regexp_match(coalesce(new.content->>'title',''),'(?i)modelltest[[:space:]]*(nr\.?[[:space:]]*)?0*([0-9]+)'))[2],'')::integer);
 if n is null or n not between 1 and 999 then raise exception 'exam_v8_catalog_number_required'; end if;
 if coalesce(cardinality(new.providers),0)<>1 then raise exception 'one_certification_per_modelltest_required'; end if;
 p:=new.providers[1]; s:=coalesce(nullif(new.content->>'skill',''),'lesen');
 if p not in ('goethe','telc','oesd') or s not in ('lesen','hoeren','schreiben','sprechen','sprachbausteine') then raise exception 'invalid_exam_catalog_key'; end if;
 if new.level not in ('b1','b2') then raise exception 'invalid_exam_level'; end if;
 perform pg_advisory_xact_lock(hashtextextended('de-exam-v8-number:'||p||':'||new.level||':'||n,0));
 select r.model into conflict_model
 from de_exam_v8.revisions r cross join lateral unnest(r.providers) rp(provider)
 where r.model<>new.model and rp.provider=p and r.level=new.level
   and coalesce(nullif(r.content->>'catalog_number','')::integer,
     nullif((regexp_match(coalesce(r.content->>'title',''),'(?i)modelltest[[:space:]]*(nr\.?[[:space:]]*)?0*([0-9]+)'))[2],'')::integer)=n limit 1;
 if conflict_model is not null then raise exception 'exam_v8_catalog_number_conflict:%',conflict_model; end if;
 remainder:=regexp_replace(coalesce(new.content->>'title',''),
   '^[[:space:]]*Modelltest[[:space:]]*(Nr\.?[[:space:]]*)?0*[0-9]+([[:space:]]*[-–—:·][[:space:]]*|[[:space:]]*)','', 'i');
 new.content:=jsonb_set(new.content,'{catalog_number}',to_jsonb(n),true);
 new.content:=jsonb_set(new.content,'{title}',to_jsonb('Modelltest '||lpad(n::text,2,'0')||case when btrim(remainder)='' then '' else ' · '||btrim(remainder) end),true);
 return new;
end $number_guard$;

drop trigger if exists exam_v8_catalog_number_guard on de_exam_v8.revisions;
create trigger exam_v8_catalog_number_guard before insert or update of content,providers,level
on de_exam_v8.revisions for each row execute function de_exam_v8.validate_catalog_number();

-- Keep the seeded Goethe B1 Modelltest 01/02 scoped to Goethe instead of exposing the same revision under ÖSD.
-- Attempts keep their original revision/provider references; only future catalog availability is narrowed.
create table if not exists de_exam_v8.catalog_provider_snapshots(
 revision uuid primary key references de_exam_v8.revisions(id) on delete cascade, providers text[] not null, saved_at timestamptz not null default now()
);
alter table de_exam_v8.catalog_provider_snapshots enable row level security;
revoke all on de_exam_v8.catalog_provider_snapshots from public,anon,authenticated;
insert into de_exam_v8.catalog_provider_snapshots(revision,providers)
select r.id,r.providers from de_exam_v8.revisions r
where r.level='b1' and 'goethe'=any(r.providers)
 and coalesce(nullif(r.content->>'catalog_number','')::integer,
   nullif((regexp_match(coalesce(r.content->>'title',''),'(?i)modelltest[[:space:]]*(nr\.?[[:space:]]*)?0*([0-9]+)'))[2],'')::integer) in (1,2)
 and cardinality(r.providers)>1
on conflict(revision) do nothing;
update de_exam_v8.revisions r set providers=array['goethe']::text[]
where r.level='b1' and 'goethe'=any(r.providers)
 and coalesce(nullif(r.content->>'catalog_number','')::integer,
   nullif((regexp_match(coalesce(r.content->>'title',''),'(?i)modelltest[[:space:]]*(nr\.?[[:space:]]*)?0*([0-9]+)'))[2],'')::integer) in (1,2)
 and cardinality(r.providers)>1;

create or replace function public.de_exam_v8_catalog_manage(action text,arg jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $catalog_manage$
declare access_doc jsonb; is_owner boolean; can_courses boolean; rev de_exam_v8.revisions; key text; attempt_count bigint; n integer; new_id uuid;
begin
 if auth.uid() is null then raise exception 'authentication_required' using errcode='42501'; end if;
 access_doc:=public.admin_my_access();
 if access_doc is null then raise exception 'admin_required' using errcode='42501'; end if;
 is_owner:=coalesce((access_doc->>'owner')::boolean,false);
 can_courses:=coalesce(access_doc->'permissions','[]'::jsonb) ? 'courses';
 if not is_owner and not can_courses then raise exception 'courses_permission_required' using errcode='42501'; end if;
 if action in ('delete','archive') then
  key:=nullif(arg->>'model',''); if key is null then raise exception 'model_required'; end if;
  perform pg_advisory_xact_lock(hashtextextended('de-exam-v8-publish:'||key,0));
  select count(*) into attempt_count from de_exam_v8.attempts a join de_exam_v8.revisions r on r.id=a.revision where r.model=key;
  if action='delete' and attempt_count>0 then return jsonb_build_object('archive_required',true,'attempts',attempt_count); end if;
  if action='archive' then update de_exam_v8.revisions set published=false,archived=true where model=key; return jsonb_build_object('archived',true,'attempts',attempt_count); end if;
  delete from de_exam_v8.revisions where model=key;
  return jsonb_build_object('deleted',true);
 end if;
 select * into strict rev from de_exam_v8.revisions where id=(arg->>'id')::uuid;
 key:=rev.model;
 perform pg_advisory_xact_lock(hashtextextended('de-exam-v8-publish:'||key,0));
 if action='unpublish' then
  update de_exam_v8.revisions set published=false where model=key;
  return jsonb_build_object('published',false);
 elsif action='publish' then
  if rev.revision<>(select max(x.revision) from de_exam_v8.revisions x where x.model=key) then raise exception 'revision_not_latest'; end if;
  if rev.archived then raise exception 'archived_modelltest_must_be_edited_first'; end if;
  update de_exam_v8.revisions set published=false where model=key and published;
  update de_exam_v8.revisions set published=true,archived=false where id=rev.id;
  return jsonb_build_object('published',true,'id',rev.id);
 elsif action='renumber' then
  n:=(arg->>'catalog_number')::integer;
  if n is null or n not between 1 and 999 then raise exception 'invalid_catalog_number'; end if;
  select * into strict rev from de_exam_v8.revisions where model=key order by revision desc limit 1 for update;
  if exists(select 1 from de_exam_v8.attempts a where a.revision=rev.id) then
   select coalesce(max(revision),0)+1 into attempt_count from de_exam_v8.revisions where model=key;
   insert into de_exam_v8.revisions(model,revision,providers,level,free_access,content)
    values(rev.model,attempt_count::integer,rev.providers,rev.level,rev.free_access,
      jsonb_set(rev.content,'{catalog_number}',to_jsonb(n),true)) returning id into new_id;
   return jsonb_build_object('id',new_id,'draft_created',true);
  end if;
  update de_exam_v8.revisions set content=jsonb_set(rev.content,'{catalog_number}',to_jsonb(n),true) where id=rev.id;
  return jsonb_build_object('id',rev.id,'draft_created',false);
 end if;
 raise exception 'invalid_catalog_action';
end $catalog_manage$;

revoke all on function public.de_exam_v8_catalog_manage(text,jsonb) from public,anon;
grant execute on function public.de_exam_v8_catalog_manage(text,jsonb) to authenticated;

do $postflight$
begin
 if has_function_privilege('anon','public.de_exam_v8_catalog_manage(text,jsonb)','EXECUTE') or not has_function_privilege('authenticated','public.de_exam_v8_catalog_manage(text,jsonb)','EXECUTE') then raise exception 'exam_v8_catalog_postflight: RPC grants invalid'; end if;
 if not exists(select 1 from pg_trigger where tgrelid='de_exam_v8.revisions'::regclass and tgname='exam_v8_catalog_number_guard' and not tgisinternal) then raise exception 'exam_v8_catalog_postflight: number guard missing'; end if;
end $postflight$;
commit;

-- Non-destructive rollback: revoke/drop the new RPC and trigger/function. Keep archived state and
-- canonical catalog_number/title metadata so a rollback cannot erase catalog or historical state.
-- First DROP TRIGGER exam_v8_catalog_number_guard ON de_exam_v8.revisions, then restore provider scopes:
-- UPDATE de_exam_v8.revisions r SET providers=s.providers FROM de_exam_v8.catalog_provider_snapshots s WHERE s.revision=r.id;
-- REVOKE ALL ON FUNCTION public.de_exam_v8_catalog_manage(text,jsonb) FROM authenticated;
-- DROP FUNCTION public.de_exam_v8_catalog_manage(text,jsonb);
-- DROP TRIGGER exam_v8_catalog_number_guard ON de_exam_v8.revisions;
-- DROP FUNCTION de_exam_v8.validate_catalog_number();
