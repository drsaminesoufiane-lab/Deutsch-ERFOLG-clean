-- DE Examens V8 administration and reward settings.
-- Requires 202612030001_examens_v8.sql. Apply only after preflight and explicit authorization.
begin;
do $preflight$
declare f regprocedure; p record;
begin
 if to_regclass('de_exam_v8.revisions') is null or to_regclass('de_exam_v8.reward_settings') is null or to_regclass('de_exam_v8.reward_tiers') is null or to_regclass('de_exam_v8.rewards') is null then
  raise exception 'exam_v8_editor_preflight: migration 001 objects are missing';
 end if;
 f:=to_regprocedure('public.admin_my_access()');
 if f is null or pg_get_function_result(f)<>'jsonb' then raise exception 'exam_v8_editor_preflight: admin_my_access() signature mismatch'; end if;
 select prosecdef,provolatile,proconfig into p from pg_proc where oid=f;
 if not p.prosecdef or p.provolatile<>'s' or coalesce(array_to_string(p.proconfig,','),'') not like '%search_path=%' then raise exception 'exam_v8_editor_preflight: admin_my_access() security contract mismatch'; end if;
end $preflight$;

create or replace function public.de_exam_v8_editor(action text,arg jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 access_doc jsonb; is_owner boolean; can_courses boolean; doc jsonb:=arg->'content'; p jsonb; q jsonb; ids text[]:='{}'; rev de_exam_v8.revisions;
 key text:=arg->>'model'; certs text[]; n integer; row_data jsonb; tier_data jsonb; amount_xp integer; amount_coin integer;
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
  select * into strict rev from de_exam_v8.revisions where id=(arg->>'id')::uuid;
  perform pg_advisory_xact_lock(hashtextextended('de-exam-v8-publish:'||rev.model,0));
  if action='publish' then update de_exam_v8.revisions set published=false where model=rev.model and published; end if;
  update de_exam_v8.revisions set published=action='publish' where id=rev.id;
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
 if exists(select 1 from de_exam_v8.revisions where content=doc and providers=certs and level=arg->>'level') then raise exception 'duplicate_revision'; end if;
 select coalesce(max(revision),0)+1 into n from de_exam_v8.revisions where model=key;
 insert into de_exam_v8.revisions(model,revision,providers,level,free_access,content) values(key,n,certs,arg->>'level',(arg->>'free_access')::boolean,doc) returning * into rev;
 return to_jsonb(rev.id);
end $$;
revoke all on function public.de_exam_v8_editor(text,jsonb) from public,anon;
grant execute on function public.de_exam_v8_editor(text,jsonb) to authenticated;
commit;
