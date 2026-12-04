-- Compact DE Examens V8 revisions without deleting any revision referenced by an attempt.
-- Apply manually only after reviewing the preflight and taking the normal database backup.
begin;

do $preflight$
declare
  revision_oid oid := to_regclass('de_exam_v8.revisions');
  attempts_oid oid := to_regclass('de_exam_v8.attempts');
  rewards_oid oid := to_regclass('de_exam_v8.rewards');
  revision_id_att smallint;
  attempt_revision_att smallint;
  attempt_id_att smallint;
  reward_attempt_att smallint;
  editor_oid oid := to_regprocedure('public.de_exam_v8_editor(text,jsonb)');
begin
  if revision_oid is null or attempts_oid is null or rewards_oid is null then
    raise exception 'exam_v8_compaction_preflight: V8 revisions, attempts or rewards table is missing';
  end if;
  if to_regclass('de_exam_v8.rollback_artifacts') is null then
    raise exception 'exam_v8_compaction_preflight: rollback_artifacts is missing';
  end if;
  if editor_oid is null or pg_get_function_result(editor_oid)<>'jsonb' then
    raise exception 'exam_v8_compaction_preflight: editor RPC signature mismatch';
  end if;
  if not exists(select 1 from pg_proc where oid=editor_oid and prosecdef and coalesce(array_to_string(proconfig,','),'') like '%search_path=%') then
    raise exception 'exam_v8_compaction_preflight: editor RPC security contract mismatch';
  end if;
  if not has_function_privilege('authenticated',editor_oid,'EXECUTE')
     or has_function_privilege('anon',editor_oid,'EXECUTE') then
    raise exception 'exam_v8_compaction_preflight: editor RPC execute grants mismatch';
  end if;
  if not (select relrowsecurity from pg_class where oid=revision_oid)
     or not (select relrowsecurity from pg_class where oid=attempts_oid)
     or not (select relrowsecurity from pg_class where oid=rewards_oid) then
    raise exception 'exam_v8_compaction_preflight: expected V8 row level security is disabled';
  end if;
  select attnum into revision_id_att from pg_attribute where attrelid=revision_oid and attname='id' and not attisdropped;
  select attnum into attempt_revision_att from pg_attribute where attrelid=attempts_oid and attname='revision' and not attisdropped;
  select attnum into attempt_id_att from pg_attribute where attrelid=attempts_oid and attname='id' and not attisdropped;
  select attnum into reward_attempt_att from pg_attribute where attrelid=rewards_oid and attname='attempt' and not attisdropped;
  if not exists(select 1 from pg_constraint where contype='f' and conrelid=attempts_oid and confrelid=revision_oid and conkey=array[attempt_revision_att]::smallint[] and confkey=array[revision_id_att]::smallint[]) then
    raise exception 'exam_v8_compaction_preflight: attempts.revision foreign key does not protect revisions';
  end if;
  if not exists(select 1 from pg_constraint where contype='f' and conrelid=rewards_oid and confrelid=attempts_oid and conkey=array[reward_attempt_att]::smallint[] and confkey=array[attempt_id_att]::smallint[]) then
    raise exception 'exam_v8_compaction_preflight: rewards.attempt foreign key does not protect rewards';
  end if;
  if exists(select 1 from pg_constraint c where c.contype='f' and c.confrelid=revision_oid and not (c.conrelid=attempts_oid and c.conkey=array[attempt_revision_att]::smallint[] and c.confkey=array[revision_id_att]::smallint[])) then
    raise exception 'exam_v8_compaction_preflight: unexpected direct foreign key to revisions; inspect before compacting';
  end if;
  if not exists(select 1 from pg_index i where i.indrelid=revision_oid and i.indisunique and pg_get_indexdef(i.indexrelid) ilike '%unique%model%' and pg_get_indexdef(i.indexrelid) ilike '%where%published%') then
    raise exception 'exam_v8_compaction_preflight: one-published-revision-per-model index is missing';
  end if;
  if exists(select 1 from pg_trigger t where t.tgrelid=attempts_oid and t.tgname='exam_v8_attempt_revision_lock' and not t.tgisinternal and t.tgfoid is distinct from to_regprocedure('de_exam_v8.lock_revision_for_attempt()')) then
    raise exception 'exam_v8_compaction_preflight: trigger name is already used by a different function';
  end if;
end $preflight$;

-- Keep a recoverable copy of the exact pre-migration editor function and ACL metadata.
insert into de_exam_v8.rollback_artifacts(object_key,definition,owner_oid,acl)
select 'de_exam_v8_editor(text,jsonb)',pg_get_functiondef(p.oid),p.proowner,p.proacl
from pg_proc p where p.oid='public.de_exam_v8_editor(text,jsonb)'::regprocedure
on conflict(object_key) do nothing;
do $snapshot_check$
begin
  if not exists(select 1 from de_exam_v8.rollback_artifacts where object_key='de_exam_v8_editor(text,jsonb)') then
    raise exception 'exam_v8_compaction_preflight: editor function snapshot failed';
  end if;
end $snapshot_check$;

-- Serialize new attempts against in-place edits of their active revision. This closes
-- the race in which an attempt could start while the editor was checking references.
create or replace function de_exam_v8.lock_revision_for_attempt()
returns trigger language plpgsql security definer set search_path='' as $trigger$
declare model_key text; is_published boolean;
begin
  select r.model into model_key from de_exam_v8.revisions r where r.id=new.revision;
  if model_key is null then raise exception 'revision_not_found' using errcode='P0002'; end if;
  perform pg_advisory_xact_lock(hashtextextended('de-exam-v8-publish:'||model_key,0));
  select r.published into is_published from de_exam_v8.revisions r where r.id=new.revision for update;
  if not coalesce(is_published,false) then raise exception 'revision_not_published' using errcode='42501'; end if;
  return new;
end $trigger$;
revoke all on function de_exam_v8.lock_revision_for_attempt() from public,anon,authenticated;
drop trigger if exists exam_v8_attempt_revision_lock on de_exam_v8.attempts;
create trigger exam_v8_attempt_revision_lock before insert on de_exam_v8.attempts
for each row execute function de_exam_v8.lock_revision_for_attempt();

create or replace function public.de_exam_v8_editor(action text,arg jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 access_doc jsonb; is_owner boolean; can_courses boolean; doc jsonb:=arg->'content'; p jsonb; q jsonb; ids text[]:='{}'; rev de_exam_v8.revisions;
 key text:=arg->>'model'; certs text[]; n integer; row_data jsonb; requested_id uuid; has_attempts boolean;
begin
 if auth.uid() is null then raise exception 'authentication_required' using errcode='42501'; end if;
 access_doc:=public.admin_my_access();
 if access_doc is null then raise exception 'admin_required' using errcode='42501'; end if;
 is_owner:=coalesce((access_doc->>'owner')::boolean,false);
 can_courses:=coalesce(access_doc->'permissions','[]'::jsonb) ? 'courses';
 if action in ('configure','configure_tiers') then
  if not is_owner then raise exception 'owner_required' using errcode='42501'; end if;
 elsif not is_owner and not can_courses then raise exception 'courses_permission_required' using errcode='42501';
 end if;
 if action='settings' then
  return jsonb_build_object('enabled',(select enabled from de_exam_v8.reward_settings where singleton),'xp_enabled',(select xp_enabled from de_exam_v8.reward_settings where singleton),'coins_enabled',(select coins_enabled from de_exam_v8.reward_settings where singleton),'tiers',(select coalesce(jsonb_agg(to_jsonb(t) order by score_from),'[]') from de_exam_v8.reward_tiers t));
 end if;
 if action='configure' then
  if jsonb_typeof(arg->'enabled')<>'boolean' or jsonb_typeof(arg->'xp_enabled')<>'boolean' or jsonb_typeof(arg->'coins_enabled')<>'boolean' then raise exception 'invalid_reward_toggles'; end if;
  if (arg->>'enabled')::boolean and not ((arg->>'xp_enabled')::boolean or (arg->>'coins_enabled')::boolean) then raise exception 'at_least_one_reward_type_required'; end if;
  update de_exam_v8.reward_settings set enabled=(arg->>'enabled')::boolean,xp_enabled=(arg->>'xp_enabled')::boolean,coins_enabled=(arg->>'coins_enabled')::boolean where singleton;
  return jsonb_build_object('saved',true);
 end if;
 if action='configure_tiers' then
  if jsonb_typeof(arg->'tiers')<>'array' or jsonb_array_length(arg->'tiers')<>6 then raise exception 'six_reward_tiers_required'; end if;
  if exists(select 1 from jsonb_array_elements(arg->'tiers') x where jsonb_typeof(x->'score_from')<>'number' or trunc((x->>'score_from')::numeric)<>(x->>'score_from')::numeric or jsonb_typeof(x->'xp')<>'number' or jsonb_typeof(x->'coins')<>'number' or (x->>'xp')::numeric not between 0 and 100000 or (x->>'coins')::numeric not between 0 and 100000 or trunc((x->>'xp')::numeric)<>(x->>'xp')::numeric or trunc((x->>'coins')::numeric)<>(x->>'coins')::numeric) then raise exception 'invalid_reward_tier_amount'; end if;
  if exists(select 1 from jsonb_array_elements(arg->'tiers') x group by (x->>'score_from')::integer having count(*)<>1) or (select array_agg((x->>'score_from')::integer order by (x->>'score_from')::integer) from jsonb_array_elements(arg->'tiers') x)<>array[0,60,70,80,90,100] then raise exception 'invalid_reward_tier_scores'; end if;
  if exists(select 1 from jsonb_array_elements(arg->'tiers') x where (x->>'xp')::integer>(select (y->>'xp')::integer from jsonb_array_elements(arg->'tiers') y where (y->>'score_from')::integer=(select min((z->>'score_from')::integer) from jsonb_array_elements(arg->'tiers') z where (z->>'score_from')::integer>(x->>'score_from')::integer)) or (x->>'coins')::integer>(select (y->>'coins')::integer from jsonb_array_elements(arg->'tiers') y where (y->>'score_from')::integer=(select min((z->>'score_from')::integer) from jsonb_array_elements(arg->'tiers') z where (z->>'score_from')::integer>(x->>'score_from')::integer))) then raise exception 'reward_tiers_must_be_monotonic'; end if;
  if exists(select 1 from jsonb_array_elements(arg->'tiers') x where (x->>'score_from')::integer=0 and ((x->>'xp')::integer<>0 or (x->>'coins')::integer<>0)) then raise exception 'zero_score_tier_must_be_zero'; end if;
  insert into de_exam_v8.reward_tiers(score_from,xp,coins) select (x->>'score_from')::integer,(x->>'xp')::integer,(x->>'coins')::integer from jsonb_array_elements(arg->'tiers') x on conflict(score_from) do update set xp=excluded.xp,coins=excluded.coins;
  return jsonb_build_object('saved',true);
 end if;
 if action='rewards' then
  select coalesce(jsonb_agg(to_jsonb(x) order by x.awarded desc),'[]') into row_data from (select w.student,w.model,w.score,w.xp,w.coins,w.awarded,t.provider,r.level,r.content->>'title' title from de_exam_v8.rewards w join de_exam_v8.attempts t on t.id=w.attempt join de_exam_v8.revisions r on r.id=t.revision order by w.awarded desc limit 500) x;
  return jsonb_build_object('rows',row_data,'totals',(select jsonb_build_object('xp',coalesce(sum(xp),0),'coins',coalesce(sum(coins),0),'attempts',count(*)) from de_exam_v8.rewards));
 end if;
 if action='list' then return coalesce((select jsonb_agg(to_jsonb(v) order by model,revision desc) from de_exam_v8.revisions v),'[]'); end if;
 if action in ('publish','withdraw') then
  select model into key from de_exam_v8.revisions where id=(arg->>'id')::uuid;
  if not found then raise exception 'revision_not_found'; end if;
  perform pg_advisory_xact_lock(hashtextextended('de-exam-v8-publish:'||key,0));
  select * into strict rev from de_exam_v8.revisions where id=(arg->>'id')::uuid for update;
  if rev.revision<>(select max(x.revision) from de_exam_v8.revisions x where x.model=rev.model) then raise exception 'revision_not_latest'; end if;
  if action='publish' then update de_exam_v8.revisions set published=false where model=rev.model and published and id<>rev.id; end if;
  update de_exam_v8.revisions set published=action='publish' where id=rev.id returning * into rev;
  if action='publish' then
   delete from de_exam_v8.revisions old where old.model=rev.model and old.id<>rev.id and not old.published and not exists(select 1 from de_exam_v8.attempts a where a.revision=old.id);
  end if;
  return to_jsonb(rev.id);
 end if;
 if action<>'save' or key is null or key !~ '^[a-z0-9][-a-z0-9]{0,99}$' then raise exception 'invalid_model'; end if;
 perform pg_advisory_xact_lock(hashtextextended('de-exam-v8-publish:'||key,0));
 if jsonb_typeof(arg->'providers')<>'array' or jsonb_typeof(arg->'free_access')<>'boolean' then raise exception 'invalid_revision_settings'; end if;
 select array_agg(distinct value order by value) into certs from jsonb_array_elements_text(arg->'providers');
 if certs is null or cardinality(certs)=0 or not (certs <@ array['goethe','telc','oesd']::text[]) or arg->>'level' not in ('b1','b2') or nullif(btrim(doc->>'title'),'') is null or
  not coalesce((doc->>'minutes')::int between 1 and 1440 and (doc->>'pass')::numeric between 0 and 100 and jsonb_typeof(doc->'parts')='array' and jsonb_array_length(doc->'parts')>0,false) then raise exception 'invalid_settings'; end if;
 for p in select value from jsonb_array_elements(doc->'parts') loop
  if not coalesce(jsonb_typeof(p->'texts')='array' and jsonb_array_length(p->'texts')>0 and jsonb_typeof(p->'questions')='array' and jsonb_array_length(p->'questions')>0,false) or nullif(btrim(p->>'instruction'),'') is null or nullif(btrim(p->>'title'),'') is null then raise exception 'invalid_part'; end if;
  if exists(select 1 from jsonb_array_elements(p->'texts') t where jsonb_typeof(t->'body') is distinct from 'string' or nullif(btrim(t->>'body'),'') is null) then raise exception 'invalid_text'; end if;
  for q in select value from jsonb_array_elements(p->'questions') loop
   if nullif(btrim(q->>'id'),'') is null or q->>'id'=any(ids) or nullif(btrim(q->>'why'),'') is null or nullif(btrim(q->>'prompt'),'') is null then raise exception 'invalid_duplicate_or_incomplete_question'; end if;
   ids:=array_append(ids,q->>'id');
   if not coalesce(jsonb_typeof(q->'options')='array' and jsonb_array_length(q->'options')>=2 and jsonb_typeof(q->'answer')='number' and trunc((q->>'answer')::numeric)=(q->>'answer')::numeric and (q->>'answer')::int between 0 and jsonb_array_length(q->'options')-1,false) or coalesce((q->>'weight')::numeric,1)<=0 or exists(select 1 from jsonb_array_elements(q->'options') o where jsonb_typeof(o)<>'string' or o='""'::jsonb) then raise exception 'invalid_answers'; end if;
   if q?'evidence' and not exists(select 1 from jsonb_array_elements(p->'texts') t where strpos(t->>'body',q->>'evidence')>0) then raise exception 'evidence_not_found'; end if;
  end loop;
 end loop;
 requested_id:=nullif(arg->>'revision_id','')::uuid;
 if requested_id is not null then
  select * into rev from de_exam_v8.revisions where id=requested_id and model=key for update;
  if not found then raise exception 'revision_not_found_for_model'; end if;
  if rev.revision<>(select max(x.revision) from de_exam_v8.revisions x where x.model=key) then raise exception 'revision_not_latest'; end if;
  if rev.content=doc and rev.providers=certs and rev.level=arg->>'level' and rev.free_access=(arg->>'free_access')::boolean then return to_jsonb(rev.id); end if;
  select exists(select 1 from de_exam_v8.attempts a where a.revision=rev.id) into has_attempts;
  if not has_attempts then
   update de_exam_v8.revisions set providers=certs,level=arg->>'level',free_access=(arg->>'free_access')::boolean,content=doc,published=false where id=rev.id returning * into rev;
  else
   if exists(select 1 from de_exam_v8.revisions x where x.id<>rev.id and x.content=doc and x.providers=certs and x.level=arg->>'level') then raise exception 'duplicate_revision'; end if;
   select coalesce(max(revision),0)+1 into n from de_exam_v8.revisions where model=key;
   insert into de_exam_v8.revisions(model,revision,providers,level,free_access,content) values(key,n,certs,arg->>'level',(arg->>'free_access')::boolean,doc) returning * into rev;
  end if;
 else
  if exists(select 1 from de_exam_v8.revisions where model=key) then raise exception 'revision_id_required_for_existing_model'; end if;
  if exists(select 1 from de_exam_v8.revisions where content=doc and providers=certs and level=arg->>'level') then raise exception 'duplicate_revision'; end if;
  insert into de_exam_v8.revisions(model,revision,providers,level,free_access,content) values(key,1,certs,arg->>'level',(arg->>'free_access')::boolean,doc) returning * into rev;
 end if;
 delete from de_exam_v8.revisions old where old.model=key and old.id<>rev.id and not old.published and not exists(select 1 from de_exam_v8.attempts a where a.revision=old.id);
 return to_jsonb(rev.id);
end $$;
revoke all on function public.de_exam_v8_editor(text,jsonb) from public,anon;
grant execute on function public.de_exam_v8_editor(text,jsonb) to authenticated;
do $editor_security_check$
begin
 if not exists(select 1 from pg_proc p join de_exam_v8.rollback_artifacts old on old.object_key='de_exam_v8_editor(text,jsonb)' where p.oid='public.de_exam_v8_editor(text,jsonb)'::regprocedure and p.prosecdef and coalesce(array_to_string(p.proconfig,','),'') like '%search_path=%' and p.proowner=old.owner_oid and p.proacl is not distinct from old.acl) then
  raise exception 'exam_v8_compaction_postflight: editor RPC security, owner or grants changed';
 end if;
 if has_function_privilege('anon','public.de_exam_v8_editor(text,jsonb)','EXECUTE') or not has_function_privilege('authenticated','public.de_exam_v8_editor(text,jsonb)','EXECUTE') then
  raise exception 'exam_v8_compaction_postflight: editor RPC execute grants invalid';
 end if;
end $editor_security_check$;

-- Keep the latest revision, any currently published revision and every revision used by an attempt.
-- Rewards and all reported results remain attached to their original attempts and revisions.
delete from de_exam_v8.revisions old
where old.revision < (select max(newer.revision) from de_exam_v8.revisions newer where newer.model=old.model)
  and not old.published
  and not exists(select 1 from de_exam_v8.attempts a where a.revision=old.id);

commit;
