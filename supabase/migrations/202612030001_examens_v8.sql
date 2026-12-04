-- DE Examens V8. Production installation requires reviewed read-only preflight and explicit user authorization.
begin;
do $preflight$
declare f regprocedure; p record; d text; dependency text;
begin
 f:=to_regprocedure('public.de_exam_v51_full()');
 if f is null or pg_get_function_result(f)<>'boolean' then raise exception 'exam_v8_preflight: de_exam_v51_full() must exist and return boolean'; end if;
 select prosecdef,provolatile,proconfig into p from pg_proc where oid=f;
 if not p.prosecdef or p.provolatile<>'s' or coalesce(array_to_string(p.proconfig,','),'') not like '%search_path=%' then raise exception 'exam_v8_preflight: de_exam_v51_full() security contract mismatch'; end if;
 foreach dependency in array array['public.admin_v46_learning_allowed()','public.campus_v4_access()','public.admin_my_access()','public.de_coin_tier_v59(uuid)','public.campus_v4_professional(uuid)','public.campus_contract_active(uuid)','public.de_coin_grant_v59(uuid)','public.de_coin_wallet_v59(uuid)','public.de_coin_history_v59(uuid)','public.de_coin_admin_credit_v59(uuid,uuid[],integer,integer,text)','public.de_coin_admin_settings_v59(uuid,integer,integer,integer,integer)','public.de_xp_series_events_v62(uuid)'] loop
  if to_regprocedure(dependency) is null then raise exception 'exam_v8_preflight: required dependency missing: %',dependency; end if;
 end loop;
 d:=pg_get_functiondef('public.de_exam_v51_full()'::regprocedure);
 if position('public.admin_v46_learning_allowed()' in d)=0 or position('public.campus_v4_access()' in d)=0 or position('effective_pro' in d)=0 or position('professional' in d)=0 or position('role=''admin''' in d)=0 then raise exception 'exam_v8_preflight: de_exam_v51_full() no longer matches the reviewed entitlement contract'; end if;
 if has_function_privilege('anon','public.de_coin_admin_credit_v59(uuid,uuid[],integer,integer,text)','EXECUTE') or has_function_privilege('authenticated','public.de_coin_admin_credit_v59(uuid,uuid[],integer,integer,text)','EXECUTE') then raise exception 'exam_v8_preflight: existing DE coin administrative credit RPC has direct client EXECUTE; review permissions before continuing'; end if;
 if has_function_privilege('anon','public.de_coin_admin_settings_v59(uuid,integer,integer,integer,integer)','EXECUTE') then raise exception 'exam_v8_preflight: DE coin administrative settings RPC is executable by anon; review permissions before continuing'; end if;
 if not exists(select 1 from pg_constraint c where c.conrelid='public.de_coin_lots_v59'::regclass and c.contype='c' and position('kind' in lower(pg_get_constraintdef(c.oid)))>0 and position('adjustment' in lower(pg_get_constraintdef(c.oid)))>0) then raise exception 'exam_v8_preflight: no DE coin kind allow-list check explicitly permits adjustment'; end if;
 if exists(select 1 from pg_constraint c where c.conrelid='public.de_coin_lots_v59'::regclass and c.contype='c' and position('= any' in lower(pg_get_constraintdef(c.oid)))>0 and position('kind' in lower(pg_get_constraintdef(c.oid)))>0 and position('adjustment' in lower(pg_get_constraintdef(c.oid)))=0) then raise exception 'exam_v8_preflight: a DE coin kind allow-list check excludes adjustment'; end if;
 if exists(select 1 from pg_type ty join pg_attribute a on a.atttypid=ty.oid join pg_class c on c.oid=a.attrelid join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname='de_coin_lots_v59' and a.attname='kind' and ty.typtype='e' and not exists(select 1 from pg_enum en where en.enumtypid=ty.oid and en.enumlabel='adjustment')) then raise exception 'exam_v8_preflight: DE coin kind enum does not permit adjustment'; end if;
 if to_regclass('public.profiles') is null or to_regclass('public.campus_students') is null or to_regclass('public.campus_pro_licenses') is null or to_regclass('public.de_coin_lots_v59') is null or to_regclass('public.de_coin_spends_v59') is null or to_regclass('public.de_coin_admin_log_v59') is null or to_regclass('public.de_arena_rewards_v74') is null or to_regclass('public.de_arena_reward_receipts_v844') is null or to_regclass('public.de_speaking_xp_v72') is null then raise exception 'exam_v8_preflight: required profile, Campus, coin or XP table missing'; end if;
 f:=to_regprocedure('public.de_coin_history_v59(uuid)');
 if f is null or pg_get_function_result(f)<>'jsonb' then raise exception 'exam_v8_preflight: DE coin history RPC signature mismatch'; end if;
 select prosecdef,provolatile,proconfig into p from pg_proc where oid=f;
 if not p.prosecdef or p.provolatile<>'s' or coalesce(array_to_string(p.proconfig,','),'') not like '%search_path=%' then raise exception 'exam_v8_preflight: DE coin history security contract mismatch'; end if;
 d:=pg_get_functiondef(f);
 if position('de_coin_lots_v59' in d)=0 or position('de_coin_spends_v59' in d)=0 or position('direction' in d)=0 then raise exception 'exam_v8_preflight: DE coin history definition differs from the reviewed wallet contract'; end if;
 f:=to_regprocedure('public.de_xp_reward_events_v72(uuid)');
 if f is null or pg_get_function_result(f)<>'TABLE(student_id uuid, first_at timestamp with time zone, xp integer)' then raise exception 'exam_v8_preflight: XP stream signature mismatch'; end if;
 select prosecdef,provolatile,proconfig into p from pg_proc where oid=f;
 if not p.prosecdef or p.provolatile<>'s' or coalesce(array_to_string(p.proconfig,','),'') not like '%search_path=%' then raise exception 'exam_v8_preflight: XP stream security contract mismatch'; end if;
 d:=pg_get_functiondef(f);
 if position('de_xp_series_events_v62' in d)=0 or position('de_speaking_xp_v72' in d)=0 or position('de_arena_rewards_v74' in d)=0 or position('de_arena_reward_receipts_v844' in d)=0 or (length(d)-length(replace(d,'UNION ALL','')))/length('UNION ALL') not in (3,4) or ((length(d)-length(replace(d,'de_exam_v8.rewards','')))/length('de_exam_v8.rewards') not in (0,1)) then raise exception 'exam_v8_preflight: XP stream source definition differs from the reviewed four-source contract'; end if;
 if position('INSERT INTO public.de_coin_lots_v59' in pg_get_functiondef('public.de_coin_admin_credit_v59(uuid,uuid[],integer,integer,text)'::regprocedure))=0 or position('adjustment' in pg_get_functiondef('public.de_coin_admin_credit_v59(uuid,uuid[],integer,integer,text)'::regprocedure))=0 then raise exception 'exam_v8_preflight: validated DE coin credit contract mismatch'; end if;
 if not exists(select 1 from information_schema.columns where table_schema='public' and table_name='de_coin_lots_v59' and column_name in ('user_id','kind','amount','remaining','period_key','message','expires_at','actor') group by table_schema,table_name having count(distinct column_name)=8) then raise exception 'exam_v8_preflight: DE coin lot columns differ from the reviewed wallet contract'; end if;
 if not exists(select 1 from pg_index i join pg_class t on t.oid=i.indrelid join pg_namespace n on n.oid=t.relnamespace where n.nspname='public' and t.relname='de_coin_lots_v59' and i.indisunique and i.indnkeyatts=3 and (select array_agg(a.attname order by a.attname) from unnest(i.indkey) with ordinality k(attnum,ord) join pg_attribute a on a.attrelid=t.oid and a.attnum=k.attnum where k.ord<=i.indnkeyatts)=array['kind','period_key','user_id']::name[]) then raise exception 'exam_v8_preflight: DE coin idempotency key (user_id,kind,period_key) is missing'; end if;
 if exists(select 1 from pg_trigger tr where tr.tgrelid='public.de_coin_lots_v59'::regclass and not tr.tgisinternal and tr.tgenabled<>'D') then raise exception 'exam_v8_preflight: review active DE coin lot triggers before installing the educational credit adapter'; end if;
 if to_regnamespace('de_exam_v8') is not null and (to_regprocedure('public.de_exam_v8(text,jsonb)') is null or to_regprocedure('public.de_exam_v8_editor(text,jsonb)') is null) then raise exception 'exam_v8_preflight: partial V8 installation detected; inspect and repair explicitly'; end if;
end $preflight$;

create schema if not exists de_exam_v8;
revoke all on schema de_exam_v8 from public, anon, authenticated;
create table if not exists de_exam_v8.revisions (
  id uuid primary key default gen_random_uuid(), model text not null, revision integer not null,
  providers text[] not null check (cardinality(providers)>0 and providers <@ array['goethe','telc','oesd']),
  level text not null check(level in ('b1','b2')), published boolean not null default false,
  free_access boolean not null default false,
  content jsonb not null, unique(model,revision)
);
alter table de_exam_v8.revisions add column if not exists free_access boolean not null default false;
create unique index if not exists exam_v8_public_revision on de_exam_v8.revisions(model) where published;
create table if not exists de_exam_v8.attempts (
  id uuid primary key default gen_random_uuid(), student uuid not null references auth.users(id),
  revision uuid not null references de_exam_v8.revisions(id), provider text not null,
  mode text not null check(mode in ('practice','exam')), started timestamptz not null default now(),
  deadline timestamptz, finished timestamptz, answers jsonb not null default '{}', points numeric
);
create unique index if not exists exam_v8_current on de_exam_v8.attempts(student,revision,provider,mode) where finished is null;
alter table de_exam_v8.revisions enable row level security;
alter table de_exam_v8.attempts enable row level security;
drop policy if exists own_attempts on de_exam_v8.attempts;
create policy own_attempts on de_exam_v8.attempts for select using(student=auth.uid());
create table if not exists de_exam_v8.rewards (
 attempt uuid primary key references de_exam_v8.attempts(id),
 student uuid not null references auth.users(id), model text not null,
 score numeric not null check(score between 0 and 100),
 xp integer not null default 0 check(xp>=0),
 coins integer not null default 0 check(coins>=0),
 awarded timestamptz not null default now()
);
alter table de_exam_v8.rewards add column if not exists student uuid references auth.users(id);
alter table de_exam_v8.rewards add column if not exists model text;
alter table de_exam_v8.rewards add column if not exists score numeric;
update de_exam_v8.rewards w set student=a.student,model=r.model,score=coalesce(a.points,0) from de_exam_v8.attempts a join de_exam_v8.revisions r on r.id=a.revision where a.id=w.attempt and (w.student is null or w.model is null or w.score is null);
do $reward_shape$
begin
 if exists(select 1 from de_exam_v8.rewards where student is null or model is null or score is null) then raise exception 'exam_v8_preflight: existing reward rows could not be preserved/backfilled'; end if;
end $reward_shape$;
alter table de_exam_v8.rewards alter column student set not null;
alter table de_exam_v8.rewards alter column model set not null;
alter table de_exam_v8.rewards alter column score set not null;
alter table de_exam_v8.rewards enable row level security;
create table if not exists de_exam_v8.reward_settings (
 singleton boolean primary key default true check(singleton),
 enabled boolean not null default false,
 xp_enabled boolean not null default false,
 coins_enabled boolean not null default false,
 xp integer not null default 0 check(xp between 0 and 100000),
 coins integer not null default 0 check(coins between 0 and 100000)
);
alter table de_exam_v8.reward_settings add column if not exists xp_enabled boolean not null default false;
alter table de_exam_v8.reward_settings add column if not exists coins_enabled boolean not null default false;
alter table de_exam_v8.reward_settings enable row level security;
insert into de_exam_v8.reward_settings(singleton,enabled,xp_enabled,coins_enabled,xp,coins) values(true,false,false,false,0,0) on conflict(singleton) do update set enabled=false,xp_enabled=false,coins_enabled=false;
create table if not exists de_exam_v8.reward_tiers (
 score_from integer primary key check(score_from in (0,60,70,80,90,100)),
 xp integer not null check(xp between 0 and 100000),
 coins integer not null check(coins between 0 and 100000)
);
insert into de_exam_v8.reward_tiers(score_from,xp,coins) values (0,0,0),(60,100,10),(70,150,20),(80,200,30),(90,250,40),(100,300,50) on conflict(score_from) do nothing;
alter table de_exam_v8.reward_tiers enable row level security;
revoke all on all tables in schema de_exam_v8 from public,anon,authenticated;

-- Keep the exact prior XP definition and ACL metadata for a non-destructive rollback.
create table if not exists de_exam_v8.rollback_artifacts (
 object_key text primary key, definition text not null, owner_oid oid not null, acl aclitem[], captured_at timestamptz not null default now()
);
alter table de_exam_v8.rollback_artifacts enable row level security;
revoke all on de_exam_v8.rollback_artifacts from public,anon,authenticated;
insert into de_exam_v8.rollback_artifacts(object_key,definition,owner_oid,acl)
select 'de_xp_reward_events_v72(uuid)',pg_get_functiondef(p.oid),p.proowner,p.proacl from pg_proc p
where p.oid='public.de_xp_reward_events_v72(uuid)'::regprocedure
 and position('de_exam_v8.rewards' in pg_get_functiondef(p.oid))=0
on conflict(object_key) do nothing;
insert into de_exam_v8.rollback_artifacts(object_key,definition,owner_oid,acl)
select 'de_coin_history_v59(uuid)',pg_get_functiondef(p.oid),p.proowner,p.proacl from pg_proc p
where p.oid='public.de_coin_history_v59(uuid)'::regprocedure
 and position('message' in pg_get_functiondef(p.oid))=0
on conflict(object_key) do nothing;
do $wallet_backup_check$
begin
 if not exists(select 1 from de_exam_v8.rollback_artifacts where object_key='de_coin_history_v59(uuid)') then raise exception 'exam_v8_preflight: exact original DE coin history definition is unavailable; refusing to replace it'; end if;
end $wallet_backup_check$;

-- Preserve the JSON history contract and append the lot's existing message field.
create or replace function public.de_coin_history_v59(p_user uuid)
returns jsonb language sql stable security definer set search_path=''
as $coin_history$
 select coalesce(jsonb_agg(to_jsonb(h) order by h.created_at desc),'[]'::jsonb)
 from (
  select * from (
   select kind,amount,created_at,expires_at,remaining,message,'credit'::text as direction
   from public.de_coin_lots_v59 where user_id=p_user
   union all
   select kind,amount,created_at,null::timestamptz,null::bigint,null::text as message,state
   from public.de_coin_spends_v59 where user_id=p_user
  ) a order by created_at desc limit 200
 ) h;
$coin_history$;
do $wallet_acl_check$
begin
 if not exists(select 1 from pg_proc p join de_exam_v8.rollback_artifacts old on old.object_key='de_coin_history_v59(uuid)' where p.oid='public.de_coin_history_v59(uuid)'::regprocedure and p.proowner=old.owner_oid and p.proacl is not distinct from old.acl) then raise exception 'exam_v8_preflight: DE coin history function owner or EXECUTE grants changed'; end if;
end $wallet_acl_check$;

do $xp_backup_check$
begin
 if not exists(select 1 from de_exam_v8.rollback_artifacts where object_key='de_xp_reward_events_v72(uuid)') then raise exception 'exam_v8_preflight: exact original XP function definition is unavailable; refusing to replace it'; end if;
end $xp_backup_check$;

-- Explicit CREATE OR REPLACE preserves the four reviewed XP sources and its live owner/ACL.
create or replace function public.de_xp_reward_events_v72(p_user uuid default null::uuid)
returns table(student_id uuid, first_at timestamp with time zone, xp integer)
language sql stable security definer set search_path=''
as $xp$
 select e.student_id,e.first_at,e.xp from public.de_xp_series_events_v62(p_user) e where e.awarded
 union all select s.student_id,s.earned_at,s.xp from public.de_speaking_xp_v72 s where s.xp>0 and (p_user is null or s.student_id=p_user)
 union all select a.student_id,a.earned_at,a.xp from public.de_arena_rewards_v74 a where a.xp>0 and (p_user is null or a.student_id=p_user)
 union all select v.student_id,v.earned_at,v.xp from public.de_arena_reward_receipts_v844 v where v.xp>0 and (p_user is null or v.student_id=p_user)
 union all select w.student,w.awarded,w.xp from de_exam_v8.rewards w where w.xp>0 and (p_user is null or w.student=p_user)
$xp$;
do $xp_acl_check$
begin
 if not exists(select 1 from pg_proc p join de_exam_v8.rollback_artifacts old on old.object_key='de_xp_reward_events_v72(uuid)' where p.oid='public.de_xp_reward_events_v72(uuid)'::regprocedure and p.proowner=old.owner_oid and p.proacl is not distinct from old.acl) then raise exception 'exam_v8_preflight: XP function owner or EXECUTE grants changed'; end if;
end $xp_acl_check$;

create or replace function de_exam_v8.credit_coin(p_user uuid,p_attempt uuid,p_model text,p_amount integer)
returns void language plpgsql security definer set search_path='' as $coin$
declare tier text; msg text;
begin
 if p_user is null or p_attempt is null or p_amount is null or p_amount not between 1 and 100000 then raise exception 'invalid_pedagogical_credit'; end if;
 perform pg_advisory_xact_lock(hashtextextended('de-coin-v59:'||p_user::text,0));
 tier:=public.de_coin_tier_v59(p_user);
 if tier not in ('free','pro','campus') or tier is null then raise exception 'coin_account_not_allowed'; end if;
 msg:='Récompense pédagogique · DE Examens V8 · '||left(coalesce(p_model,''),100);
 insert into public.de_coin_lots_v59(user_id,kind,amount,remaining,period_key,message,expires_at,actor)
 values(p_user,'adjustment',p_amount,p_amount,'exam-v8:'||p_attempt::text,msg,null,null)
 on conflict(user_id,kind,period_key) do nothing;
 if not found then raise exception 'coin_credit_already_recorded'; end if;
end $coin$;
revoke all on function de_exam_v8.credit_coin(uuid,uuid,text,integer) from public,anon,authenticated;

create or replace function public.de_exam_v8(action text, arg jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); r de_exam_v8.revisions; a de_exam_v8.attempts;
 part jsonb; q jsonb; k text; picked integer; earned numeric:=0; possible numeric:=0;
 settings de_exam_v8.reward_settings; full_access boolean; account_role text;
 sections jsonb:='[]'; items jsonb; item jsonb; feedback boolean; tx jsonb;
 previous_best numeric; xp_before bigint; coin_before bigint; target_xp integer:=0; target_coin integer:=0; add_xp integer:=0; add_coin integer:=0; tier de_exam_v8.reward_tiers;
begin
 if u is null then raise exception 'authentication_required' using errcode='42501'; end if;
 -- This boolean is the authoritative existing entitlement check. NULL or errors fail closed.
 full_access:=public.de_exam_v51_full();
 if full_access is null then raise exception 'access_unverifiable' using errcode='42501'; end if;
 select role into account_role from public.profiles where id=u;
 if account_role is null or account_role not in ('student','admin') then raise exception 'student_or_admin_required' using errcode='42501'; end if;
 perform pg_advisory_xact_lock(hashtextextended(u::text,8));
 if action not in ('catalog','history','start','read','answer','finish') then raise exception 'invalid_action'; end if;
 if action in ('catalog','history') then
  perform public.de_exam_v8('read',jsonb_build_object('attempt',t.id)) from de_exam_v8.attempts t join de_exam_v8.revisions rv on rv.id=t.revision where t.student=u and t.finished is null and t.deadline is not null and t.deadline<=clock_timestamp() and (full_access or rv.free_access);
 end if;
 if action='catalog' then
  return coalesce((select jsonb_agg(jsonb_build_object('id',v.id,'model',v.model,'title',v.content->>'title','minutes',v.content->'minutes','parts',jsonb_array_length(v.content->'parts'),'free_access',v.free_access,'locked',not full_access and not v.free_access,
   'best',(select max(t.points) from de_exam_v8.attempts t join de_exam_v8.revisions old on old.id=t.revision where t.student=u and old.model=v.model and t.provider=arg->>'provider' and t.mode='exam' and t.finished is not null),
   'resume',(select jsonb_build_object('id',t.id,'mode',t.mode) from de_exam_v8.attempts t join de_exam_v8.revisions old on old.id=t.revision where t.student=u and old.model=v.model and t.provider=arg->>'provider' and t.finished is null and (full_access or old.free_access) order by (t.mode='exam') desc,t.started desc limit 1),
   'progress',(select max(n) from (select count(*) n from de_exam_v8.attempts t cross join lateral jsonb_object_keys(t.answers) keys join de_exam_v8.revisions old on old.id=t.revision where t.student=u and old.model=v.model and t.provider=arg->>'provider' and t.finished is null group by t.id) counts),
   'count',(select count(*) from jsonb_array_elements(v.content->'parts') p cross join lateral jsonb_array_elements(p->'questions') qs)) order by v.model)
   from de_exam_v8.revisions v where v.published and arg->>'provider'=any(v.providers) and v.level=arg->>'level'),'[]');
 elsif action='history' then
  return coalesce((select jsonb_agg(jsonb_build_object('id',t.id,'provider',t.provider,'mode',t.mode,'level',v.level,'title',v.content->>'title','points',t.points,'finished',t.finished) order by t.finished desc) from de_exam_v8.attempts t join de_exam_v8.revisions v on v.id=t.revision where t.student=u and t.finished is not null),'[]');
 elsif action='start' then
  if arg->>'mode' not in ('practice','exam') or arg->>'provider' not in ('goethe','telc','oesd') then raise exception 'invalid_attempt_settings'; end if;
  select * into strict r from de_exam_v8.revisions where id=(arg->>'revision')::uuid and published and arg->>'provider'=any(providers);
  if not full_access and not r.free_access then raise exception 'subscription_required' using errcode='42501'; end if;
  insert into de_exam_v8.attempts(student,revision,provider,mode,deadline) values(u,r.id,arg->>'provider',arg->>'mode',case when arg->>'mode'='exam' then now()+make_interval(mins=>(r.content->>'minutes')::integer) end)
  on conflict(student,revision,provider,mode) where finished is null do update set student=excluded.student returning * into a;
 else
  select * into strict a from de_exam_v8.attempts where id=(arg->>'attempt')::uuid and student=u for update;
  select * into strict r from de_exam_v8.revisions where id=a.revision;
  if not full_access and not r.free_access then raise exception 'subscription_required' using errcode='42501'; end if;
 end if;
 if (action='start' and a.mode='exam' or a.mode='practice' or a.finished is not null) and exists(select 1 from de_exam_v8.attempts ongoing join de_exam_v8.revisions rv on rv.id=ongoing.revision where ongoing.student=u and ongoing.mode='exam' and ongoing.finished is null and ongoing.deadline>now() and ongoing.id<>a.id and rv.model=r.model) then raise exception 'simulation_active'; end if;
 if a.finished is null and a.deadline is not null and clock_timestamp()>=a.deadline then a.finished:=a.deadline; end if;
 if a.finished is null and action='answer' then
  k:=arg->>'question'; picked:=(arg->>'choice')::integer;
  select qs into strict q from jsonb_array_elements(r.content->'parts') p cross join lateral jsonb_array_elements(p->'questions') qs where qs->>'id'=k;
  if picked is null or picked<0 or picked>=jsonb_array_length(q->'options') then raise exception 'invalid_choice'; end if;
  if a.mode='exam' or not a.answers?k then
   if coalesce((q->>'unique')::boolean,false) and picked<>coalesce((q->>'none')::integer,-1) and exists(select 1 from jsonb_array_elements(r.content->'parts') p cross join lateral jsonb_array_elements(p->'questions') s where p->'questions' @> jsonb_build_array(q) and s->>'id'<>k and a.answers->>(s->>'id')=picked::text) then raise exception 'option_used'; end if;
   a.answers:=a.answers||jsonb_build_object(k,picked); update de_exam_v8.attempts set answers=a.answers where id=a.id;
  end if;
 end if;
 if a.finished is null and action in ('finish','answer','read') and (action='finish' or (a.deadline is not null and clock_timestamp()>=a.deadline)) then a.finished:=coalesce(a.deadline,clock_timestamp()); end if;
 for part in select value from jsonb_array_elements(r.content->'parts') loop
  items:='[]';
  for q in select value from jsonb_array_elements(part->'questions') loop
   k:=q->>'id'; feedback:=a.finished is not null or (a.mode='practice' and a.answers?k);
   possible:=possible+coalesce((q->>'weight')::numeric,1); if a.answers->>k=q->>'answer' then earned:=earned+coalesce((q->>'weight')::numeric,1); end if;
   item:=jsonb_build_object('id',k,'prompt',q->'prompt','options',q->'options','kind',q->'kind');
   if feedback then item:=item||jsonb_build_object('answer',q->'answer','why',q->'why','evidence',q->'evidence','notes',q->'notes','rationales',q->'rationales','translations',q->'translations');
   elsif a.mode='practice' then item:=item||jsonb_build_object('translations',(select jsonb_object_agg(lang,jsonb_build_object('prompt',v->'prompt','options',v->'options')) from jsonb_each(q->'translations') tr(lang,v))); end if;
   items:=items||jsonb_build_array(item);
  end loop;
  sections:=sections||jsonb_build_array(jsonb_build_object('title',part->'title','instruction',part->'instruction','texts',(select jsonb_agg(jsonb_build_object('title',t->'title','body',t->'body','translations',case when a.mode='practice' or a.finished is not null then t->'translations' end) order by n) from jsonb_array_elements(part->'texts') with ordinality tx(t,n)),'translations',case when a.mode='practice' or a.finished is not null then part->'translations' end,'questions',items));
 end loop;
 if a.finished is not null and a.points is null then
  a.points:=round(100*earned/nullif(possible,0),coalesce((r.content->>'precision')::integer,2));
  perform pg_advisory_xact_lock(hashtextextended('de-exam-v8:'||u::text||':'||r.model,0));
  select coalesce(max(points),-1) into previous_best from de_exam_v8.rewards where student=u and model=r.model;
  select coalesce(sum(xp),0),coalesce(sum(coins),0) into xp_before,coin_before from de_exam_v8.rewards where student=u and model=r.model;
  select * into strict settings from de_exam_v8.reward_settings where singleton;
  if account_role='student' and a.mode='exam' and a.points>previous_best and settings.enabled then
   select * into strict tier from de_exam_v8.reward_tiers where score_from=(select max(score_from) from de_exam_v8.reward_tiers where score_from<=floor(a.points));
   if settings.xp_enabled then target_xp:=tier.xp; end if; if settings.coins_enabled then target_coin:=tier.coins; end if;
   add_xp:=greatest(0,target_xp-xp_before); add_coin:=greatest(0,target_coin-coin_before);
  end if;
  if a.mode='exam' then
   insert into de_exam_v8.rewards(attempt,student,model,score,xp,coins) values(a.id,u,r.model,a.points,add_xp,add_coin);
   if add_coin>0 then perform de_exam_v8.credit_coin(u,a.id,r.model,add_coin); end if;
  end if;
  update de_exam_v8.attempts set finished=a.finished,points=a.points where id=a.id;
 end if;
 return jsonb_build_object('id',a.id,'rewards',coalesce((select jsonb_build_object('xp',w.xp,'coins',w.coins) from de_exam_v8.rewards w where w.attempt=a.id),jsonb_build_object('xp',0,'coins',0)),'next',case when a.finished is not null then (select n.id from de_exam_v8.revisions n where n.published and a.provider=any(n.providers) and n.level=r.level and n.model>r.model order by n.model limit 1) end,'revision',r.id,'mode',a.mode,'title',r.content->>'title','parts',sections,'answers',a.answers,'deadline',a.deadline,'now',clock_timestamp(),'started',a.started,'finished',a.finished,'score',a.points,'earned',case when a.finished is not null then earned end,'possible',possible,'pass',r.content->'pass','provider',a.provider,'level',r.level);
end $$;
revoke all on function public.de_exam_v8(text,jsonb) from public,anon;
grant execute on function public.de_exam_v8(text,jsonb) to authenticated;

insert into de_exam_v8.revisions(model,revision,providers,level,published,free_access,content) values ('lesen-original-01',1,array['goethe','oesd'],'b1',true,false,$seed${
  "title": "Modelltest 01",
  "minutes": 65,
  "pass": 60,
  "parts": [
    {
      "title": "Teil 1",
      "minutes": 10,
      "instruction": "Lesen Sie den Text. Sind die Aussagen richtig oder falsch?",
      "texts": [
        {
          "title": "Mein erster Monat im Repair-Café",
          "body": "Seit einem Monat helfe ich jeden zweiten Samstag im Repair-Café unseres Stadtteils. Früher habe ich kaputte Geräte meistens weggeworfen. Meine Nachbarin Julia erzählte mir von der Gruppe. Sie arbeitet dort schon seit zwei Jahren. Beim ersten Besuch brachte ich meine alte Lampe mit. Ein Elektriker zeigte mir, wie ich das Kabel selbst austauschen konnte. Die Reparatur war kostenlos; nur das neue Kabel musste ich bezahlen. Heute helfe ich den Gästen bei der Anmeldung. Wer ein Gerät mitbringt, sollte vorher einen Termin vereinbaren. Kaffee und Kuchen gibt es auch, aber niemand muss etwas kaufen. Nächsten Monat möchte ich lernen, kleine Löcher in Kleidung zu nähen. Ich finde es schön, dass man hier nicht nur Geld spart, sondern auch neue Menschen kennenlernt."
        }
      ],
      "questions": [
        {
          "prompt": "Die Autorin hilft jeden Samstag.",
          "options": [
            "Richtig",
            "Falsch"
          ],
          "answer": 1,
          "why": "Sie hilft jeden zweiten Samstag.",
          "id": "p1q1",
          "kind": "boolean",
          "notes": "Jeden zweiten Samstag bedeutet alle zwei Wochen.",
          "evidence": "Seit einem Monat helfe ich jeden zweiten Samstag im Repair-Café unseres Stadtteils.",
          "translations": {
            "fr": {
              "prompt": "L’autrice aide tous les samedis.",
              "why": "Un samedi sur deux signifie qu’elle saute une semaine entre deux visites.",
              "options": [
                "Vrai",
                "Faux"
              ],
              "notes": "« Jeden zweiten Samstag » signifie toutes les deux semaines."
            },
            "en": {
              "prompt": "The writer helps every Saturday.",
              "why": "Every other Saturday means she skips a week between visits.",
              "options": [
                "True",
                "False"
              ],
              "notes": "“Jeden zweiten Samstag” means every two weeks."
            },
            "ar": {
              "prompt": "تساعد الكاتبة كل سبت.",
              "why": "تعني العبارة أنها تساعد سبتًا وتغيب السبت التالي.",
              "options": [
                "صحيح",
                "خطأ"
              ],
              "notes": "تعني jeden zweiten Samstag مرة كل أسبوعين."
            }
          },
          "rationales": {
            "de": [
              "Jeden zweiten Samstag bedeutet alle zwei Wochen.",
              ""
            ],
            "fr": [
              "Un samedi sur deux signifie qu’elle saute une semaine entre deux visites.",
              ""
            ],
            "en": [
              "Every other Saturday means she skips a week between visits.",
              ""
            ],
            "ar": [
              "تعني العبارة أنها تساعد سبتًا وتغيب السبت التالي.",
              ""
            ]
          }
        },
        {
          "prompt": "Julia kannte das Repair-Café bereits.",
          "options": [
            "Richtig",
            "Falsch"
          ],
          "answer": 0,
          "why": "Julia arbeitet dort seit zwei Jahren.",
          "id": "p1q2",
          "kind": "boolean",
          "notes": "Seit zwei Jahren beschreibt eine Tätigkeit, die bis heute dauert.",
          "evidence": "Sie arbeitet dort schon seit zwei Jahren.",
          "translations": {
            "fr": {
              "prompt": "Julia connaissait déjà le Repair-Café.",
              "why": "Julia y travaille depuis deux ans. Elle connaissait donc déjà le lieu.",
              "options": [
                "Vrai",
                "Faux"
              ],
              "notes": "« Seit » suivi d’une durée et du présent décrit une activité qui continue."
            },
            "en": {
              "prompt": "Julia already knew the repair café.",
              "why": "Julia has worked there for two years, so she already knew it.",
              "options": [
                "True",
                "False"
              ],
              "notes": "“Seit” with a duration and the present tense describes an ongoing activity."
            },
            "ar": {
              "prompt": "كانت يوليا تعرف مقهى الإصلاح من قبل.",
              "why": "تعمل يوليا هناك منذ سنتين، ولذلك كانت تعرف المكان.",
              "options": [
                "صحيح",
                "خطأ"
              ],
              "notes": "تدل seit مع مدة وبفعل مضارع على نشاط مستمر."
            }
          },
          "rationales": {
            "de": [
              "",
              "Seit zwei Jahren beschreibt eine Tätigkeit, die bis heute dauert."
            ],
            "fr": [
              "",
              "Julia y travaille depuis deux ans. Elle connaissait donc déjà le lieu."
            ],
            "en": [
              "",
              "Julia has worked there for two years, so she already knew it."
            ],
            "ar": [
              "",
              "تعمل يوليا هناك منذ سنتين، ولذلك كانت تعرف المكان."
            ]
          }
        },
        {
          "prompt": "Die Autorin musste die Arbeitszeit des Elektrikers bezahlen.",
          "options": [
            "Richtig",
            "Falsch"
          ],
          "answer": 1,
          "why": "Nur das Kabel kostete Geld.",
          "id": "p1q3",
          "kind": "boolean",
          "notes": "Kostenlos bezieht sich hier auf die Arbeit. Das Material kostet extra.",
          "evidence": "Die Reparatur war kostenlos; nur das neue Kabel musste ich bezahlen.",
          "translations": {
            "fr": {
              "prompt": "L’autrice a dû payer le travail de l’électricien.",
              "why": "La réparation était gratuite. La seule dépense était le câble.",
              "options": [
                "Vrai",
                "Faux"
              ],
              "notes": "« Kostenlos » décrit la main-d’œuvre. Le matériel est facturé à part."
            },
            "en": {
              "prompt": "The writer had to pay for the electrician’s time.",
              "why": "The repair was free. The cable was the only expense.",
              "options": [
                "True",
                "False"
              ],
              "notes": "“Kostenlos” refers to the work. The material costs extra."
            },
            "ar": {
              "prompt": "اضطرت الكاتبة إلى دفع أجرة عمل الكهربائي.",
              "why": "كان الإصلاح مجانيًا، واقتصر الدفع على السلك.",
              "options": [
                "صحيح",
                "خطأ"
              ],
              "notes": "تصف kostenlos العمل، أما المواد فلها تكلفة إضافية."
            }
          },
          "rationales": {
            "de": [
              "Kostenlos bezieht sich hier auf die Arbeit. Das Material kostet extra.",
              ""
            ],
            "fr": [
              "La réparation était gratuite. La seule dépense était le câble.",
              ""
            ],
            "en": [
              "The repair was free. The cable was the only expense.",
              ""
            ],
            "ar": [
              "كان الإصلاح مجانيًا، واقتصر الدفع على السلك.",
              ""
            ]
          }
        },
        {
          "prompt": "Heute hilft sie bei der Anmeldung.",
          "options": [
            "Richtig",
            "Falsch"
          ],
          "answer": 0,
          "why": "Das steht ausdrücklich im Text.",
          "id": "p1q4",
          "kind": "boolean",
          "notes": "Bei der Anmeldung helfen heißt: neue Gäste empfangen.",
          "evidence": "Heute helfe ich den Gästen bei der Anmeldung.",
          "translations": {
            "fr": {
              "prompt": "Aujourd’hui, elle aide à l’accueil.",
              "why": "Elle dit aider à enregistrer les visiteurs aujourd’hui.",
              "options": [
                "Vrai",
                "Faux"
              ],
              "notes": "« Bei der Anmeldung helfen » signifie accueillir et inscrire les visiteurs."
            },
            "en": {
              "prompt": "She now helps with registration.",
              "why": "She says she now helps register visitors.",
              "options": [
                "True",
                "False"
              ],
              "notes": "“Bei der Anmeldung helfen” means welcoming and registering visitors."
            },
            "ar": {
              "prompt": "تساعد الآن في التسجيل.",
              "why": "تقول إنها تساعد حاليًا في تسجيل الزوار.",
              "options": [
                "صحيح",
                "خطأ"
              ],
              "notes": "تعني bei der Anmeldung helfen استقبال الزوار وتسجيلهم."
            }
          },
          "rationales": {
            "de": [
              "",
              "Bei der Anmeldung helfen heißt: neue Gäste empfangen."
            ],
            "fr": [
              "",
              "Elle dit aider à enregistrer les visiteurs aujourd’hui."
            ],
            "en": [
              "",
              "She says she now helps register visitors."
            ],
            "ar": [
              "",
              "تقول إنها تساعد حاليًا في تسجيل الزوار."
            ]
          }
        },
        {
          "prompt": "Alle Gäste müssen Kuchen kaufen.",
          "options": [
            "Richtig",
            "Falsch"
          ],
          "answer": 1,
          "why": "Niemand muss etwas kaufen.",
          "id": "p1q5",
          "kind": "boolean",
          "notes": "Niemand muss drückt fehlende Verpflichtung aus.",
          "evidence": "Kaffee und Kuchen gibt es auch, aber niemand muss etwas kaufen.",
          "translations": {
            "fr": {
              "prompt": "Tous les visiteurs doivent acheter du gâteau.",
              "why": "Le gâteau est proposé, mais personne n’est obligé d’en acheter.",
              "options": [
                "Vrai",
                "Faux"
              ],
              "notes": "« Niemand muss » indique une absence d’obligation."
            },
            "en": {
              "prompt": "All visitors have to buy cake.",
              "why": "Cake is available, but nobody is obliged to buy it.",
              "options": [
                "True",
                "False"
              ],
              "notes": "“Niemand muss” means that nobody is obliged to act."
            },
            "ar": {
              "prompt": "على كل الزوار شراء الكعك.",
              "why": "الكعك متوفر لكن شراءه غير إلزامي.",
              "options": [
                "صحيح",
                "خطأ"
              ],
              "notes": "يدل niemand muss على انتفاء الإلزام."
            }
          },
          "rationales": {
            "de": [
              "Niemand muss drückt fehlende Verpflichtung aus.",
              ""
            ],
            "fr": [
              "Le gâteau est proposé, mais personne n’est obligé d’en acheter.",
              ""
            ],
            "en": [
              "Cake is available, but nobody is obliged to buy it.",
              ""
            ],
            "ar": [
              "الكعك متوفر لكن شراءه غير إلزامي.",
              ""
            ]
          }
        },
        {
          "prompt": "Sie möchte demnächst nähen lernen.",
          "options": [
            "Richtig",
            "Falsch"
          ],
          "answer": 0,
          "why": "Nächsten Monat möchte sie kleine Löcher nähen.",
          "id": "p1q6",
          "kind": "boolean",
          "notes": "Möchte lernen bezeichnet einen Wunsch für die Zukunft.",
          "evidence": "Nächsten Monat möchte ich lernen, kleine Löcher in Kleidung zu nähen.",
          "translations": {
            "fr": {
              "prompt": "Elle veut bientôt apprendre à coudre.",
              "why": "Elle prévoit d’apprendre à recoudre des trous le mois prochain.",
              "options": [
                "Vrai",
                "Faux"
              ],
              "notes": "« Möchte lernen » exprime un souhait pour l’avenir."
            },
            "en": {
              "prompt": "She would like to learn to sew soon.",
              "why": "She plans to learn to mend holes next month.",
              "options": [
                "True",
                "False"
              ],
              "notes": "“Möchte lernen” expresses a wish for the future."
            },
            "ar": {
              "prompt": "تود تعلم الخياطة قريبًا.",
              "why": "تنوي تعلم رتق الثقوب الشهر المقبل.",
              "options": [
                "صحيح",
                "خطأ"
              ],
              "notes": "تعبر möchte lernen عن رغبة مستقبلية."
            }
          },
          "rationales": {
            "de": [
              "",
              "Möchte lernen bezeichnet einen Wunsch für die Zukunft."
            ],
            "fr": [
              "",
              "Elle prévoit d’apprendre à recoudre des trous le mois prochain."
            ],
            "en": [
              "",
              "She plans to learn to mend holes next month."
            ],
            "ar": [
              "",
              "تنوي تعلم رتق الثقوب الشهر المقبل."
            ]
          }
        }
      ],
      "translations": {
        "fr": {
          "instruction": "Lisez le texte. Les affirmations sont-elles vraies ou fausses ?",
          "texts": [
            "Depuis un mois, j’aide un samedi sur deux au Repair-Café de notre quartier. Avant, je jetais souvent les appareils en panne. Ma voisine Julia m’a parlé du groupe. Elle y travaille depuis deux ans. À ma première visite, j’ai apporté ma vieille lampe. Un électricien m’a montré comment changer le câble moi-même. La réparation était gratuite, seul le câble neuf était à ma charge. Aujourd’hui, j’aide à accueillir les visiteurs. Pour apporter un appareil, mieux vaut prendre rendez-vous. Il y a aussi du café et des gâteaux, sans obligation d’achat. Le mois prochain, j’aimerais apprendre à recoudre les petits trous dans les vêtements. J’aime y faire des économies et rencontrer de nouvelles personnes."
          ],
          "titles": [
            "Mon premier mois au Repair-Café"
          ]
        },
        "en": {
          "instruction": "Read the text. Are the statements true or false?",
          "texts": [
            "For a month I have been helping every other Saturday at our neighbourhood repair café. I used to throw broken appliances away. My neighbour Julia told me about the group. She has worked there for two years. On my first visit I brought my old lamp. An electrician showed me how to replace the cable myself. The repair was free. I only had to pay for the new cable. Today I help register visitors. Anyone bringing an appliance should make an appointment first. Coffee and cake are available, but nobody has to buy anything. Next month I would like to learn how to mend small holes in clothes. I like saving money and meeting new people here."
          ],
          "titles": [
            "My first month at the repair café"
          ]
        },
        "ar": {
          "instruction": "اقرأ النص. هل العبارات صحيحة أم خاطئة؟",
          "texts": [
            "منذ شهر أساعد يوم سبت من كل أسبوعين في مقهى الإصلاح بحيّنا. كنت أرمي الأجهزة المعطلة غالبًا. أخبرتني جارتي يوليا عن المجموعة، وهي تعمل هناك منذ سنتين. في زيارتي الأولى أحضرت مصباحي القديم. أراني كهربائي كيف أبدّل السلك بنفسي. كان الإصلاح مجانيًا ودفعت ثمن السلك الجديد فقط. أساعد اليوم في تسجيل الزوار. من يحضر جهازًا يُستحسن أن يحجز موعدًا مسبقًا. تتوفر القهوة والكعك ولا يُلزم أحد بالشراء. أود الشهر المقبل تعلم رتق الثقوب الصغيرة في الملابس. يعجبني أنني أوفّر المال وأتعرّف إلى أشخاص جدد."
          ],
          "titles": [
            "شهري الأول في مقهى الإصلاح"
          ]
        }
      }
    },
    {
      "title": "Teil 2",
      "minutes": 20,
      "instruction": "Lesen Sie die zwei Artikel. Wählen Sie a, b oder c.",
      "texts": [
        {
          "title": "A · Die Bibliothek kommt aufs Land",
          "body": "In mehreren kleinen Dörfern gibt es keine Bibliothek. Deshalb fährt seit April ein Bücherbus durch die Region. Jeden Dienstag hält er an drei Orten, jeweils für eine Stunde. Erwachsene zahlen für die Jahreskarte zwölf Euro, Kinder können kostenlos Bücher ausleihen. Wer einen bestimmten Titel sucht, kann ihn online bestellen und beim nächsten Besuch abholen. Im Sommer will die Gemeinde zusätzlich einen zweiten Bus einsetzen, falls genügend Personal gefunden wird."
        },
        {
          "title": "B · Ein Garten für die Nachbarschaft",
          "body": "Auf einem ehemaligen Parkplatz entstehen in diesem Frühjahr Gemüsebeete. Die Stadt stellt die Fläche zur Verfügung, die Bewohner organisieren den Garten selbst. Jede Familie darf ein kleines Beet pflegen. Wer keinen Platz braucht, kann bei gemeinsamen Arbeiten helfen. Jeden ersten Sonntag im Monat gibt es einen offenen Workshop. Die Ernte aus den Gemeinschaftsbeeten wird an eine soziale Einrichtung abgegeben. Das Projekt soll vor allem Menschen aus verschiedenen Generationen zusammenbringen."
        }
      ],
      "questions": [
        {
          "prompt": "A · Wann fährt der Bücherbus?",
          "options": [
            "Montags",
            "Dienstags",
            "Sonntags"
          ],
          "answer": 1,
          "why": "Er fährt jeden Dienstag.",
          "id": "p2q1",
          "kind": "choice",
          "notes": "Jeden Dienstag nennt den Wochentag. Drei Orte sind Haltestellen.",
          "evidence": "Jeden Dienstag hält er an drei Orten, jeweils für eine Stunde.",
          "translations": {
            "fr": {
              "prompt": "A · Quand passe le bibliobus ?",
              "why": "Le passage a lieu chaque mardi. Trois désigne le nombre d’arrêts.",
              "options": [
                "Le lundi",
                "Le mardi",
                "Le dimanche"
              ],
              "notes": "« Jeden Dienstag » donne le jour. « Drei Orte » compte les arrêts."
            },
            "en": {
              "prompt": "A · When does the mobile library run?",
              "why": "It runs every Tuesday. Three refers to the number of stops.",
              "options": [
                "Mondays",
                "Tuesdays",
                "Sundays"
              ],
              "notes": "“Jeden Dienstag” gives the day. “Drei Orte” counts the stops."
            },
            "ar": {
              "prompt": "أ · متى تمر المكتبة المتنقلة؟",
              "why": "تمر كل ثلاثاء. والعدد ثلاثة يشير إلى محطات التوقف.",
              "options": [
                "الاثنين",
                "الثلاثاء",
                "الأحد"
              ],
              "notes": "تحدد jeden Dienstag اليوم بينما تعدّ drei Orte المحطات."
            }
          },
          "rationales": {
            "de": [
              "Montag ist kein Halte­tag. Der Bus kommt erst am Dienstag.",
              "",
              "Sonntag ist der Gartentermin im zweiten Artikel, nicht der Fahrtag."
            ],
            "fr": [
              "Le bus passe le mardi, après le lundi.",
              "",
              "Le dimanche concerne le jardin dans l’autre article."
            ],
            "en": [
              "The bus comes on Tuesday, after Monday.",
              "",
              "Sunday belongs to the garden in the other article."
            ],
            "ar": [
              "تمر الحافلة الثلاثاء بعد الاثنين.",
              "",
              "الأحد يخص الحديقة في المقال الآخر."
            ]
          }
        },
        {
          "prompt": "A · Kinder können Bücher ...",
          "options": [
            "kostenlos ausleihen",
            "nur mit einer Jahreskarte für zwölf Euro ausleihen",
            "nur im Sommer ausleihen"
          ],
          "answer": 0,
          "why": "Kinder leihen kostenlos aus.",
          "id": "p2q2",
          "kind": "choice",
          "notes": "Die Gebühr gilt für Erwachsene. Kostenlos bedeutet ohne Gebühr.",
          "evidence": "Erwachsene zahlen für die Jahreskarte zwölf Euro, Kinder können kostenlos Bücher ausleihen.",
          "translations": {
            "fr": {
              "prompt": "A · Les enfants peuvent emprunter des livres…",
              "why": "Les douze euros concernent les adultes. Les enfants empruntent gratuitement toute l’année.",
              "options": [
                "gratuitement",
                "uniquement avec une carte annuelle à douze euros",
                "uniquement en été"
              ],
              "notes": "La cotisation concerne les adultes. « Kostenlos » équivaut à « ohne Gebühr »."
            },
            "en": {
              "prompt": "A · Children can borrow books…",
              "why": "The twelve euros apply to adults. Children borrow free throughout the year.",
              "options": [
                "for free",
                "only with a twelve-euro annual card",
                "only in summer"
              ],
              "notes": "The fee applies to adults. “Kostenlos” means “ohne Gebühr”, without a fee."
            },
            "ar": {
              "prompt": "أ · يمكن للأطفال استعارة الكتب…",
              "why": "الرسوم للبالغين، أما الأطفال فيستعيرون مجانًا طوال السنة.",
              "options": [
                "مجانًا",
                "ببطاقة سنوية ثمنها اثنا عشر يورو فقط",
                "في الصيف فقط"
              ],
              "notes": "الرسوم للبالغين، وkostenlos مرادف لـ ohne Gebühr أي بلا رسوم."
            }
          },
          "rationales": {
            "de": [
              "",
              "Zwölf Euro zahlen Erwachsene.",
              "Der Sommer betrifft den zweiten Bus, nicht die Ausleihe."
            ],
            "fr": [
              "",
              "Le tarif de douze euros est réservé aux adultes.",
              "L’été concerne le deuxième bus."
            ],
            "en": [
              "",
              "The twelve-euro fee applies to adults.",
              "Summer refers to the second bus."
            ],
            "ar": [
              "",
              "يدفع البالغون رسم الاثني عشر يورو.",
              "الصيف يتعلق بالحافلة الثانية."
            ]
          }
        },
        {
          "prompt": "A · Ein zweiter Bus ist geplant, wenn ...",
          "options": [
            "die Preise steigen",
            "die Dörfer größer werden",
            "genügend Personal da ist"
          ],
          "answer": 2,
          "why": "Das Projekt hängt vom Personal ab.",
          "id": "p2q3",
          "kind": "choice",
          "notes": "Falls leitet eine Bedingung ein: Der zweite Bus ist noch nicht sicher.",
          "evidence": "Im Sommer will die Gemeinde zusätzlich einen zweiten Bus einsetzen, falls genügend Personal gefunden wird.",
          "translations": {
            "fr": {
              "prompt": "A · Un deuxième bus est prévu si…",
              "why": "La condition introduite par « falls » porte sur le personnel disponible.",
              "options": [
                "les prix augmentent",
                "les villages s’agrandissent",
                "le personnel est assez nombreux"
              ],
              "notes": "« Falls » introduit une condition. Le deuxième bus reste un projet."
            },
            "en": {
              "prompt": "A · A second bus is planned if…",
              "why": "The condition introduced by “falls” concerns available staff.",
              "options": [
                "prices rise",
                "the villages grow",
                "there are enough staff"
              ],
              "notes": "“Falls” introduces a condition. The second bus is still a plan."
            },
            "ar": {
              "prompt": "أ · هناك خطة لإضافة حافلة ثانية إذا…",
              "why": "يتعلق الشرط الذي تقدمه falls بتوفر الموظفين.",
              "options": [
                "ارتفعت الأسعار",
                "كبرت القرى",
                "توفر عدد كافٍ من الموظفين"
              ],
              "notes": "تقدم falls شرطًا. لا تزال الحافلة الثانية مشروعًا."
            }
          },
          "rationales": {
            "de": [
              "Der Preis ist keine Bedingung für den zweiten Bus.",
              "Ein Wachstum der Dörfer wird nicht verlangt.",
              ""
            ],
            "fr": [
              "Le prix ne conditionne pas l’ajout du bus.",
              "L’agrandissement des villages ne figure pas dans la condition.",
              ""
            ],
            "en": [
              "The price is not a condition for adding a bus.",
              "Village growth is not a requirement.",
              ""
            ],
            "ar": [
              "إضافة الحافلة غير مشروطة بالسعر.",
              "لا يشترط أن تكبر القرى.",
              ""
            ]
          }
        },
        {
          "prompt": "B · Wer stellt die Fläche bereit?",
          "options": [
            "Eine Familie",
            "Die Stadt",
            "Ein Supermarkt"
          ],
          "answer": 1,
          "why": "Die Stadt stellt die Fläche zur Verfügung.",
          "id": "p2q4",
          "kind": "choice",
          "notes": "Eine Fläche zur Verfügung stellen bedeutet, sie jemandem zur Nutzung zu überlassen.",
          "evidence": "Die Stadt stellt die Fläche zur Verfügung, die Bewohner organisieren den Garten selbst.",
          "translations": {
            "fr": {
              "prompt": "B · Qui fournit le terrain ?",
              "why": "La ville fournit le terrain. Les habitants organisent le jardin.",
              "options": [
                "Une famille",
                "La ville",
                "Un supermarché"
              ],
              "notes": "« Zur Verfügung stellen » signifie mettre à la disposition de quelqu’un."
            },
            "en": {
              "prompt": "B · Who provides the land?",
              "why": "The city supplies the land. The residents organise the garden.",
              "options": [
                "A family",
                "The city",
                "A supermarket"
              ],
              "notes": "“Zur Verfügung stellen” means making something available to someone."
            },
            "ar": {
              "prompt": "ب · من يوفر الأرض؟",
              "why": "توفر المدينة الأرض بينما ينظم السكان الحديقة.",
              "options": [
                "أسرة",
                "المدينة",
                "سوبرماركت"
              ],
              "notes": "تعني zur Verfügung stellen وضع الشيء تحت تصرف شخص."
            }
          },
          "rationales": {
            "de": [
              "Die Familien pflegen die Beete, stellen aber nicht das Gelände bereit.",
              "",
              "Der frühere Parkplatz gehört im Text zu keinem genannten Supermarkt."
            ],
            "fr": [
              "Les familles cultivent les parcelles, la ville fournit le terrain.",
              "",
              "Le texte ne cite aucun supermarché comme fournisseur."
            ],
            "en": [
              "Families tend the plots; the city provides the land.",
              "",
              "The text names no supermarket as the provider."
            ],
            "ar": [
              "تزرع الأسر القطع وتوفر المدينة الأرض.",
              "",
              "لا يذكر النص متجرًا يوفر الأرض."
            ]
          }
        },
        {
          "prompt": "B · Der Workshop findet statt ...",
          "options": [
            "jeden Freitag",
            "jeden Samstag",
            "am ersten Sonntag des Monats"
          ],
          "answer": 2,
          "why": "Der Workshop ist monatlich am ersten Sonntag.",
          "id": "p2q5",
          "kind": "choice",
          "notes": "Jeden ersten Sonntag bedeutet einmal pro Monat, nicht jede Woche.",
          "evidence": "Jeden ersten Sonntag im Monat gibt es einen offenen Workshop.",
          "translations": {
            "fr": {
              "prompt": "B · L’atelier a lieu…",
              "why": "« Jeden ersten Sonntag » désigne le premier dimanche de chaque mois.",
              "options": [
                "chaque vendredi",
                "chaque samedi",
                "le premier dimanche du mois"
              ],
              "notes": "« Jeden ersten Sonntag » désigne une fois par mois."
            },
            "en": {
              "prompt": "B · The workshop takes place…",
              "why": "“Jeden ersten Sonntag” means the first Sunday of each month.",
              "options": [
                "every Friday",
                "every Saturday",
                "on the first Sunday of the month"
              ],
              "notes": "“Jeden ersten Sonntag” means once a month here."
            },
            "ar": {
              "prompt": "ب · تقام الورشة…",
              "why": "تعني العبارة أول يوم أحد من كل شهر.",
              "options": [
                "كل جمعة",
                "كل سبت",
                "أول أحد من الشهر"
              ],
              "notes": "تعني jeden ersten Sonntag هنا مرة في الشهر."
            }
          },
          "rationales": {
            "de": [
              "Freitag kommt im Termin nicht vor.",
              "Samstag verwechselt den Wochentag und übersieht den monatlichen Rhythmus.",
              ""
            ],
            "fr": [
              "Le vendredi ne figure pas dans le calendrier de l’atelier.",
              "Le samedi ne correspond ni au jour ni au rythme mensuel.",
              ""
            ],
            "en": [
              "Friday does not appear in the workshop schedule.",
              "Saturday misses both the day and the monthly pattern.",
              ""
            ],
            "ar": [
              "الجمعة غير مذكورة في موعد الورشة.",
              "السبت لا يطابق اليوم ولا التكرار الشهري.",
              ""
            ]
          }
        },
        {
          "prompt": "B · Was passiert mit der gemeinschaftlichen Ernte?",
          "options": [
            "Sie wird gespendet",
            "Sie wird verkauft",
            "Sie bleibt auf dem Parkplatz"
          ],
          "answer": 0,
          "why": "Sie geht an eine soziale Einrichtung.",
          "id": "p2q6",
          "kind": "choice",
          "notes": "Abgeben an eine soziale Einrichtung entspricht hier spenden.",
          "evidence": "Die Ernte aus den Gemeinschaftsbeeten wird an eine soziale Einrichtung abgegeben.",
          "translations": {
            "fr": {
              "prompt": "B · Que devient la récolte commune ?",
              "why": "Les légumes des parcelles communes sont remis à une institution sociale.",
              "options": [
                "Elle est donnée",
                "Elle est vendue",
                "Elle reste sur le parking"
              ],
              "notes": "« Abgeben » prend ici le sens de faire don à une institution sociale."
            },
            "en": {
              "prompt": "B · What happens to the shared harvest?",
              "why": "Produce from the shared plots goes to a social organisation.",
              "options": [
                "It is donated",
                "It is sold",
                "It stays in the car park"
              ],
              "notes": "“Abgeben” here means donating to a social organisation."
            },
            "ar": {
              "prompt": "ب · ماذا يحدث للمحصول المشترك؟",
              "why": "يُعطى محصول القطع المشتركة لمؤسسة اجتماعية.",
              "options": [
                "يُتبرع به",
                "يُباع",
                "يبقى في موقف السيارات"
              ],
              "notes": "تعني abgeben في هذا السياق التبرع لمؤسسة اجتماعية."
            }
          },
          "rationales": {
            "de": [
              "",
              "An eine soziale Einrichtung abgeben bedeutet hier spenden, nicht verkaufen.",
              "Parkplatz beschreibt die frühere Nutzung des Geländes."
            ],
            "fr": [
              "",
              "Remettre à une association indique un don, sans vente.",
              "Le parking désigne l’ancien usage du terrain."
            ],
            "en": [
              "",
              "Giving it to a social organisation indicates a donation, not a sale.",
              "Car park describes the former use of the site."
            ],
            "ar": [
              "",
              "التسليم إلى مؤسسة اجتماعية تبرع وليس بيعًا.",
              "موقف السيارات هو الاستعمال السابق للمكان."
            ]
          }
        }
      ],
      "translations": {
        "fr": {
          "instruction": "Lisez les deux articles et choisissez a, b ou c.",
          "texts": [
            "Plusieurs petits villages n’ont pas de bibliothèque. Depuis avril, un bibliobus parcourt donc la région. Chaque mardi, il s’arrête dans trois localités, une heure dans chacune. La carte annuelle coûte douze euros aux adultes. Les enfants empruntent gratuitement. On peut commander un titre en ligne et le retirer à la visite suivante. Cet été, la commune souhaite ajouter un deuxième bus si elle trouve assez de personnel.",
            "Ce printemps, des potagers sont aménagés sur un ancien parking. La ville fournit le terrain et les habitants organisent eux-mêmes le jardin. Chaque famille peut cultiver une petite parcelle. Ceux qui n’en ont pas besoin peuvent participer aux travaux communs. Un atelier ouvert à tous a lieu le premier dimanche de chaque mois. La récolte des parcelles communes est remise à une association à vocation sociale. Le projet vise surtout à rapprocher les générations."
          ],
          "titles": [
            "A · La bibliothèque vient à la campagne",
            "B · Un jardin pour le quartier"
          ]
        },
        "en": {
          "instruction": "Read both articles and choose a, b or c.",
          "texts": [
            "Several small villages have no library, so a mobile library has toured the region since April. Every Tuesday it stops in three places for an hour each. Adults pay twelve euros for an annual card. Children borrow books for free. A particular title can be ordered online and collected at the next visit. In summer the council plans to add a second bus if it can find enough staff.",
            "This spring vegetable beds are being laid out on a former car park. The city provides the land and the residents organise the garden themselves. Each family can tend a small plot. Those who do not need one can help with shared tasks. An open workshop is held on the first Sunday of each month. Produce from the shared beds goes to a social organisation. The project mainly aims to bring different generations together."
          ],
          "titles": [
            "A · The library comes to the countryside",
            "B · A garden for the neighbourhood"
          ]
        },
        "ar": {
          "instruction": "اقرأ المقالين واختر a أو b أو c.",
          "texts": [
            "لا توجد مكتبة في عدة قرى صغيرة، لذلك تجوب مكتبة متنقلة المنطقة منذ أبريل. تتوقف كل ثلاثاء في ثلاثة أماكن لمدة ساعة في كل منها. يدفع البالغون اثني عشر يورو للبطاقة السنوية ويستعير الأطفال الكتب مجانًا. يمكن طلب كتاب محدد عبر الإنترنت واستلامه في الزيارة التالية. تود البلدية إضافة حافلة ثانية صيفًا إذا وجدت عددًا كافيًا من الموظفين.",
            "تُنشأ هذا الربيع أحواض خضروات في موقف سيارات سابق. توفر المدينة الأرض وينظم السكان الحديقة بأنفسهم. يمكن لكل أسرة الاعتناء بقطعة صغيرة، ومن لا يحتاج إلى قطعة يمكنه المساعدة في الأعمال المشتركة. تقام ورشة مفتوحة في أول أحد من كل شهر. يُسلَّم محصول الأحواض المشتركة إلى مؤسسة اجتماعية. يهدف المشروع خصوصًا إلى جمع أجيال مختلفة."
          ],
          "titles": [
            "أ · المكتبة تصل إلى الريف",
            "ب · حديقة لأهل الحي"
          ]
        }
      }
    },
    {
      "title": "Teil 3",
      "minutes": 10,
      "instruction": "Welche Anzeige passt? Jede Anzeige darf nur einmal verwendet werden. Wenn keine passt, wählen Sie 0.",
      "texts": [
        {
          "title": "A",
          "body": "Fahrradwerkstatt: Reparaturen am Samstag, auch ohne Termin."
        },
        {
          "title": "B",
          "body": "Abendkurs Fotografie: dienstags ab 19 Uhr, für Anfänger."
        },
        {
          "title": "C",
          "body": "Wohnung gesucht? Vermittlung möblierter Zimmer für Studierende."
        },
        {
          "title": "D",
          "body": "Stadtführung für Familien: Sonntag, 10 Uhr. Kinder kostenlos."
        },
        {
          "title": "E",
          "body": "Hunde zu betreuen? Wir suchen Ehrenamtliche für unser Tierheim."
        },
        {
          "title": "F",
          "body": "Kochen für Gäste: vegetarischer Kochkurs am Freitagabend."
        },
        {
          "title": "G",
          "body": "Schwimmkurs für Erwachsene: Montag und Mittwoch, 18 Uhr."
        },
        {
          "title": "H",
          "body": "Laptop-Hilfe: kostenlose Beratung für Senioren am Donnerstag."
        },
        {
          "title": "I",
          "body": "Klavierunterricht für Fortgeschrittene, Einzelstunden."
        },
        {
          "title": "J",
          "body": "Bergwanderung für erfahrene Wanderer, Mindestalter 18 Jahre."
        }
      ],
      "questions": [
        {
          "prompt": "Lukas möchte sein Fahrrad am Wochenende reparieren lassen.",
          "options": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F",
            "G",
            "H",
            "I",
            "J",
            "0"
          ],
          "answer": 0,
          "why": "Samstags werden Fahrräder repariert.",
          "id": "p3q1",
          "kind": "match",
          "unique": true,
          "none": 10,
          "evidence": "Fahrradwerkstatt: Reparaturen am Samstag, auch ohne Termin.",
          "notes": "Am Wochenende umfasst den Samstag.",
          "translations": {
            "fr": {
              "prompt": "Lukas souhaite faire réparer son vélo le week-end.",
              "why": "L’atelier A répare les vélos le samedi, un jour de week-end.",
              "options": [
                "A",
                "B",
                "C",
                "D",
                "E",
                "F",
                "G",
                "H",
                "I",
                "J",
                "0"
              ],
              "notes": "« Am Wochenende » inclut le samedi."
            },
            "en": {
              "prompt": "Lukas wants his bike repaired at the weekend.",
              "why": "Workshop A repairs bikes on Saturdays, which fits the weekend.",
              "options": [
                "A",
                "B",
                "C",
                "D",
                "E",
                "F",
                "G",
                "H",
                "I",
                "J",
                "0"
              ],
              "notes": "“Am Wochenende” includes Saturday."
            },
            "ar": {
              "prompt": "يريد لوكاس إصلاح دراجته خلال عطلة نهاية الأسبوع.",
              "why": "تصلح الورشة A الدراجات يوم السبت، وهو يناسب العطلة.",
              "options": [
                "A",
                "B",
                "C",
                "D",
                "E",
                "F",
                "G",
                "H",
                "I",
                "J",
                "0"
              ],
              "notes": "تشمل am Wochenende يوم السبت."
            }
          },
          "rationales": {
            "de": [
              "",
              "Abendkurs Fotografie: dienstags ab 19 Uhr, für Anfänger. Am Wochenende umfasst den Samstag.",
              "Wohnung gesucht? Vermittlung möblierter Zimmer für Studierende. Am Wochenende umfasst den Samstag.",
              "Stadtführung für Familien: Sonntag, 10 Uhr. Kinder kostenlos. Am Wochenende umfasst den Samstag.",
              "Hunde zu betreuen? Wir suchen Ehrenamtliche für unser Tierheim. Am Wochenende umfasst den Samstag.",
              "Kochen für Gäste: vegetarischer Kochkurs am Freitagabend. Am Wochenende umfasst den Samstag.",
              "Schwimmkurs für Erwachsene: Montag und Mittwoch, 18 Uhr. Am Wochenende umfasst den Samstag.",
              "Laptop-Hilfe: kostenlose Beratung für Senioren am Donnerstag. Am Wochenende umfasst den Samstag.",
              "Klavierunterricht für Fortgeschrittene, Einzelstunden. Am Wochenende umfasst den Samstag.",
              "Bergwanderung für erfahrene Wanderer, Mindestalter 18 Jahre. Am Wochenende umfasst den Samstag.",
              "Am Wochenende umfasst den Samstag."
            ],
            "fr": [
              "",
              "Cours du soir de photographie pour débutants, le mardi à partir de 19 h. L’atelier A répare les vélos le samedi, un jour de week-end.",
              "Vous cherchez un logement ? Mise en relation pour des chambres meublées destinées aux étudiants. L’atelier A répare les vélos le samedi, un jour de week-end.",
              "Visite de la ville en famille le dimanche à 10 h. Gratuit pour les enfants. L’atelier A répare les vélos le samedi, un jour de week-end.",
              "Vous aimez vous occuper des chiens ? Notre refuge cherche des bénévoles. L’atelier A répare les vélos le samedi, un jour de week-end.",
              "Cuisiner pour ses invités. Atelier de cuisine végétarienne le vendredi soir. L’atelier A répare les vélos le samedi, un jour de week-end.",
              "Cours de natation pour adultes les lundis et mercredis à 18 h. L’atelier A répare les vélos le samedi, un jour de week-end.",
              "Aide informatique. Conseils gratuits pour les seniors le jeudi. L’atelier A répare les vélos le samedi, un jour de week-end.",
              "Piano pour élèves avancés, cours individuels. L’atelier A répare les vélos le samedi, un jour de week-end.",
              "Randonnée en montagne pour marcheurs expérimentés. Âge minimum 18 ans. L’atelier A répare les vélos le samedi, un jour de week-end.",
              "L’atelier A répare les vélos le samedi, un jour de week-end."
            ],
            "en": [
              "",
              "Evening photography course for beginners, Tuesdays from 7 pm. Workshop A repairs bikes on Saturdays, which fits the weekend.",
              "Looking for accommodation? We help students find furnished rooms. Workshop A repairs bikes on Saturdays, which fits the weekend.",
              "Family city tour on Sunday at 10 am. Children go free. Workshop A repairs bikes on Saturdays, which fits the weekend.",
              "Interested in looking after dogs? Our animal shelter needs volunteers. Workshop A repairs bikes on Saturdays, which fits the weekend.",
              "Cooking for guests. Vegetarian cookery class on Friday evening. Workshop A repairs bikes on Saturdays, which fits the weekend.",
              "Adult swimming lessons on Mondays and Wednesdays at 6 pm. Workshop A repairs bikes on Saturdays, which fits the weekend.",
              "Laptop help. Free advice for older people on Thursdays. Workshop A repairs bikes on Saturdays, which fits the weekend.",
              "One-to-one piano lessons for advanced learners. Workshop A repairs bikes on Saturdays, which fits the weekend.",
              "Mountain hike for experienced hikers aged 18 and over. Workshop A repairs bikes on Saturdays, which fits the weekend.",
              "Workshop A repairs bikes on Saturdays, which fits the weekend."
            ],
            "ar": [
              "",
              "دورة تصوير مسائية للمبتدئين كل ثلاثاء بدءًا من السابعة. تصلح الورشة A الدراجات يوم السبت، وهو يناسب العطلة.",
              "تبحث عن سكن؟ نساعد الطلاب في إيجاد غرف مفروشة. تصلح الورشة A الدراجات يوم السبت، وهو يناسب العطلة.",
              "جولة عائلية في المدينة يوم الأحد الساعة العاشرة. مجانًا للأطفال. تصلح الورشة A الدراجات يوم السبت، وهو يناسب العطلة.",
              "هل تود رعاية الكلاب؟ يبحث مأوى الحيوانات عن متطوعين. تصلح الورشة A الدراجات يوم السبت، وهو يناسب العطلة.",
              "الطبخ للضيوف. دورة طبخ نباتي مساء الجمعة. تصلح الورشة A الدراجات يوم السبت، وهو يناسب العطلة.",
              "دروس سباحة للبالغين يومي الاثنين والأربعاء الساعة السادسة مساءً. تصلح الورشة A الدراجات يوم السبت، وهو يناسب العطلة.",
              "مساعدة في الحاسوب المحمول. استشارة مجانية لكبار السن يوم الخميس. تصلح الورشة A الدراجات يوم السبت، وهو يناسب العطلة.",
              "دروس بيانو فردية للمتقدمين. تصلح الورشة A الدراجات يوم السبت، وهو يناسب العطلة.",
              "رحلة جبلية للمتمرسين في المشي. الحد الأدنى للعمر 18 سنة. تصلح الورشة A الدراجات يوم السبت، وهو يناسب العطلة.",
              "تصلح الورشة A الدراجات يوم السبت، وهو يناسب العطلة."
            ]
          }
        },
        {
          "prompt": "Sara möchte abends Fotografieren lernen.",
          "options": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F",
            "G",
            "H",
            "I",
            "J",
            "0"
          ],
          "answer": 1,
          "why": "Der Anfängerfotokurs ist am Abend.",
          "id": "p3q2",
          "kind": "match",
          "unique": true,
          "none": 10,
          "evidence": "Abendkurs Fotografie: dienstags ab 19 Uhr, für Anfänger.",
          "notes": "Ab 19 Uhr passt zu abends; Anfänger brauchen keine Vorkenntnisse.",
          "translations": {
            "fr": {
              "prompt": "Sara veut apprendre la photographie en soirée.",
              "why": "B propose des cours de photographie dès 19 h, donc en soirée.",
              "options": [
                "A",
                "B",
                "C",
                "D",
                "E",
                "F",
                "G",
                "H",
                "I",
                "J",
                "0"
              ],
              "notes": "« Ab 19 Uhr » correspond au soir. Un « Anfänger » débute sans expérience préalable."
            },
            "en": {
              "prompt": "Sara wants to learn photography in the evening.",
              "why": "B offers photography from 7 pm, an evening class.",
              "options": [
                "A",
                "B",
                "C",
                "D",
                "E",
                "F",
                "G",
                "H",
                "I",
                "J",
                "0"
              ],
              "notes": "“Ab 19 Uhr” is in the evening. An “Anfänger” needs no prior experience."
            },
            "ar": {
              "prompt": "تريد سارة تعلم التصوير مساءً.",
              "why": "يقدم الإعلان B دروس تصوير بدءًا من السابعة مساءً.",
              "options": [
                "A",
                "B",
                "C",
                "D",
                "E",
                "F",
                "G",
                "H",
                "I",
                "J",
                "0"
              ],
              "notes": "تشير ab 19 Uhr إلى المساء وAnfänger إلى مبتدئ بلا خبرة."
            }
          },
          "rationales": {
            "de": [
              "Fahrradwerkstatt: Reparaturen am Samstag, auch ohne Termin. Ab 19 Uhr passt zu abends; Anfänger brauchen keine Vorkenntnisse.",
              "",
              "Wohnung gesucht? Vermittlung möblierter Zimmer für Studierende. Ab 19 Uhr passt zu abends; Anfänger brauchen keine Vorkenntnisse.",
              "Stadtführung für Familien: Sonntag, 10 Uhr. Kinder kostenlos. Ab 19 Uhr passt zu abends; Anfänger brauchen keine Vorkenntnisse.",
              "Hunde zu betreuen? Wir suchen Ehrenamtliche für unser Tierheim. Ab 19 Uhr passt zu abends; Anfänger brauchen keine Vorkenntnisse.",
              "Kochen für Gäste: vegetarischer Kochkurs am Freitagabend. Ab 19 Uhr passt zu abends; Anfänger brauchen keine Vorkenntnisse.",
              "Schwimmkurs für Erwachsene: Montag und Mittwoch, 18 Uhr. Ab 19 Uhr passt zu abends; Anfänger brauchen keine Vorkenntnisse.",
              "Laptop-Hilfe: kostenlose Beratung für Senioren am Donnerstag. Ab 19 Uhr passt zu abends; Anfänger brauchen keine Vorkenntnisse.",
              "Klavierunterricht für Fortgeschrittene, Einzelstunden. Ab 19 Uhr passt zu abends; Anfänger brauchen keine Vorkenntnisse.",
              "Bergwanderung für erfahrene Wanderer, Mindestalter 18 Jahre. Ab 19 Uhr passt zu abends; Anfänger brauchen keine Vorkenntnisse.",
              "Ab 19 Uhr passt zu abends; Anfänger brauchen keine Vorkenntnisse."
            ],
            "fr": [
              "Atelier vélo. Réparations le samedi, même sans rendez-vous. B propose des cours de photographie dès 19 h, donc en soirée.",
              "",
              "Vous cherchez un logement ? Mise en relation pour des chambres meublées destinées aux étudiants. B propose des cours de photographie dès 19 h, donc en soirée.",
              "Visite de la ville en famille le dimanche à 10 h. Gratuit pour les enfants. B propose des cours de photographie dès 19 h, donc en soirée.",
              "Vous aimez vous occuper des chiens ? Notre refuge cherche des bénévoles. B propose des cours de photographie dès 19 h, donc en soirée.",
              "Cuisiner pour ses invités. Atelier de cuisine végétarienne le vendredi soir. B propose des cours de photographie dès 19 h, donc en soirée.",
              "Cours de natation pour adultes les lundis et mercredis à 18 h. B propose des cours de photographie dès 19 h, donc en soirée.",
              "Aide informatique. Conseils gratuits pour les seniors le jeudi. B propose des cours de photographie dès 19 h, donc en soirée.",
              "Piano pour élèves avancés, cours individuels. B propose des cours de photographie dès 19 h, donc en soirée.",
              "Randonnée en montagne pour marcheurs expérimentés. Âge minimum 18 ans. B propose des cours de photographie dès 19 h, donc en soirée.",
              "B propose des cours de photographie dès 19 h, donc en soirée."
            ],
            "en": [
              "Bicycle workshop. Saturday repairs, walk-ins welcome. B offers photography from 7 pm, an evening class.",
              "",
              "Looking for accommodation? We help students find furnished rooms. B offers photography from 7 pm, an evening class.",
              "Family city tour on Sunday at 10 am. Children go free. B offers photography from 7 pm, an evening class.",
              "Interested in looking after dogs? Our animal shelter needs volunteers. B offers photography from 7 pm, an evening class.",
              "Cooking for guests. Vegetarian cookery class on Friday evening. B offers photography from 7 pm, an evening class.",
              "Adult swimming lessons on Mondays and Wednesdays at 6 pm. B offers photography from 7 pm, an evening class.",
              "Laptop help. Free advice for older people on Thursdays. B offers photography from 7 pm, an evening class.",
              "One-to-one piano lessons for advanced learners. B offers photography from 7 pm, an evening class.",
              "Mountain hike for experienced hikers aged 18 and over. B offers photography from 7 pm, an evening class.",
              "B offers photography from 7 pm, an evening class."
            ],
            "ar": [
              "ورشة دراجات. إصلاح يوم السبت ولو دون موعد. يقدم الإعلان B دروس تصوير بدءًا من السابعة مساءً.",
              "",
              "تبحث عن سكن؟ نساعد الطلاب في إيجاد غرف مفروشة. يقدم الإعلان B دروس تصوير بدءًا من السابعة مساءً.",
              "جولة عائلية في المدينة يوم الأحد الساعة العاشرة. مجانًا للأطفال. يقدم الإعلان B دروس تصوير بدءًا من السابعة مساءً.",
              "هل تود رعاية الكلاب؟ يبحث مأوى الحيوانات عن متطوعين. يقدم الإعلان B دروس تصوير بدءًا من السابعة مساءً.",
              "الطبخ للضيوف. دورة طبخ نباتي مساء الجمعة. يقدم الإعلان B دروس تصوير بدءًا من السابعة مساءً.",
              "دروس سباحة للبالغين يومي الاثنين والأربعاء الساعة السادسة مساءً. يقدم الإعلان B دروس تصوير بدءًا من السابعة مساءً.",
              "مساعدة في الحاسوب المحمول. استشارة مجانية لكبار السن يوم الخميس. يقدم الإعلان B دروس تصوير بدءًا من السابعة مساءً.",
              "دروس بيانو فردية للمتقدمين. يقدم الإعلان B دروس تصوير بدءًا من السابعة مساءً.",
              "رحلة جبلية للمتمرسين في المشي. الحد الأدنى للعمر 18 سنة. يقدم الإعلان B دروس تصوير بدءًا من السابعة مساءً.",
              "يقدم الإعلان B دروس تصوير بدءًا من السابعة مساءً."
            ]
          }
        },
        {
          "prompt": "Omar studiert und sucht ein möbliertes Zimmer.",
          "options": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F",
            "G",
            "H",
            "I",
            "J",
            "0"
          ],
          "answer": 2,
          "why": "Die Vermittlung richtet sich an Studierende.",
          "id": "p3q3",
          "kind": "match",
          "unique": true,
          "none": 10,
          "evidence": "Wohnung gesucht? Vermittlung möblierter Zimmer für Studierende.",
          "notes": "Möbliert heißt mit Möbeln. Ein Zimmer erfüllt den Bedarf.",
          "translations": {
            "fr": {
              "prompt": "Omar étudie et cherche une chambre meublée.",
              "why": "C propose précisément des chambres meublées aux étudiants.",
              "options": [
                "A",
                "B",
                "C",
                "D",
                "E",
                "F",
                "G",
                "H",
                "I",
                "J",
                "0"
              ],
              "notes": "« Möbliert » signifie avec des meubles. La chambre satisfait ce critère."
            },
            "en": {
              "prompt": "Omar is a student looking for a furnished room.",
              "why": "C offers furnished rooms specifically for students.",
              "options": [
                "A",
                "B",
                "C",
                "D",
                "E",
                "F",
                "G",
                "H",
                "I",
                "J",
                "0"
              ],
              "notes": "“Möbliert” means furnished. The room meets that requirement."
            },
            "ar": {
              "prompt": "عمر طالب يبحث عن غرفة مفروشة.",
              "why": "يعرض C غرفًا مفروشة للطلاب تحديدًا.",
              "options": [
                "A",
                "B",
                "C",
                "D",
                "E",
                "F",
                "G",
                "H",
                "I",
                "J",
                "0"
              ],
              "notes": "تعني möbliert مفروشة، وهذا يطابق متطلبات الغرفة."
            }
          },
          "rationales": {
            "de": [
              "Fahrradwerkstatt: Reparaturen am Samstag, auch ohne Termin. Möbliert heißt mit Möbeln. Ein Zimmer erfüllt den Bedarf.",
              "Abendkurs Fotografie: dienstags ab 19 Uhr, für Anfänger. Möbliert heißt mit Möbeln. Ein Zimmer erfüllt den Bedarf.",
              "",
              "Stadtführung für Familien: Sonntag, 10 Uhr. Kinder kostenlos. Möbliert heißt mit Möbeln. Ein Zimmer erfüllt den Bedarf.",
              "Hunde zu betreuen? Wir suchen Ehrenamtliche für unser Tierheim. Möbliert heißt mit Möbeln. Ein Zimmer erfüllt den Bedarf.",
              "Kochen für Gäste: vegetarischer Kochkurs am Freitagabend. Möbliert heißt mit Möbeln. Ein Zimmer erfüllt den Bedarf.",
              "Schwimmkurs für Erwachsene: Montag und Mittwoch, 18 Uhr. Möbliert heißt mit Möbeln. Ein Zimmer erfüllt den Bedarf.",
              "Laptop-Hilfe: kostenlose Beratung für Senioren am Donnerstag. Möbliert heißt mit Möbeln. Ein Zimmer erfüllt den Bedarf.",
              "Klavierunterricht für Fortgeschrittene, Einzelstunden. Möbliert heißt mit Möbeln. Ein Zimmer erfüllt den Bedarf.",
              "Bergwanderung für erfahrene Wanderer, Mindestalter 18 Jahre. Möbliert heißt mit Möbeln. Ein Zimmer erfüllt den Bedarf.",
              "Möbliert heißt mit Möbeln. Ein Zimmer erfüllt den Bedarf."
            ],
            "fr": [
              "Atelier vélo. Réparations le samedi, même sans rendez-vous. C propose précisément des chambres meublées aux étudiants.",
              "Cours du soir de photographie pour débutants, le mardi à partir de 19 h. C propose précisément des chambres meublées aux étudiants.",
              "",
              "Visite de la ville en famille le dimanche à 10 h. Gratuit pour les enfants. C propose précisément des chambres meublées aux étudiants.",
              "Vous aimez vous occuper des chiens ? Notre refuge cherche des bénévoles. C propose précisément des chambres meublées aux étudiants.",
              "Cuisiner pour ses invités. Atelier de cuisine végétarienne le vendredi soir. C propose précisément des chambres meublées aux étudiants.",
              "Cours de natation pour adultes les lundis et mercredis à 18 h. C propose précisément des chambres meublées aux étudiants.",
              "Aide informatique. Conseils gratuits pour les seniors le jeudi. C propose précisément des chambres meublées aux étudiants.",
              "Piano pour élèves avancés, cours individuels. C propose précisément des chambres meublées aux étudiants.",
              "Randonnée en montagne pour marcheurs expérimentés. Âge minimum 18 ans. C propose précisément des chambres meublées aux étudiants.",
              "C propose précisément des chambres meublées aux étudiants."
            ],
            "en": [
              "Bicycle workshop. Saturday repairs, walk-ins welcome. C offers furnished rooms specifically for students.",
              "Evening photography course for beginners, Tuesdays from 7 pm. C offers furnished rooms specifically for students.",
              "",
              "Family city tour on Sunday at 10 am. Children go free. C offers furnished rooms specifically for students.",
              "Interested in looking after dogs? Our animal shelter needs volunteers. C offers furnished rooms specifically for students.",
              "Cooking for guests. Vegetarian cookery class on Friday evening. C offers furnished rooms specifically for students.",
              "Adult swimming lessons on Mondays and Wednesdays at 6 pm. C offers furnished rooms specifically for students.",
              "Laptop help. Free advice for older people on Thursdays. C offers furnished rooms specifically for students.",
              "One-to-one piano lessons for advanced learners. C offers furnished rooms specifically for students.",
              "Mountain hike for experienced hikers aged 18 and over. C offers furnished rooms specifically for students.",
              "C offers furnished rooms specifically for students."
            ],
            "ar": [
              "ورشة دراجات. إصلاح يوم السبت ولو دون موعد. يعرض C غرفًا مفروشة للطلاب تحديدًا.",
              "دورة تصوير مسائية للمبتدئين كل ثلاثاء بدءًا من السابعة. يعرض C غرفًا مفروشة للطلاب تحديدًا.",
              "",
              "جولة عائلية في المدينة يوم الأحد الساعة العاشرة. مجانًا للأطفال. يعرض C غرفًا مفروشة للطلاب تحديدًا.",
              "هل تود رعاية الكلاب؟ يبحث مأوى الحيوانات عن متطوعين. يعرض C غرفًا مفروشة للطلاب تحديدًا.",
              "الطبخ للضيوف. دورة طبخ نباتي مساء الجمعة. يعرض C غرفًا مفروشة للطلاب تحديدًا.",
              "دروس سباحة للبالغين يومي الاثنين والأربعاء الساعة السادسة مساءً. يعرض C غرفًا مفروشة للطلاب تحديدًا.",
              "مساعدة في الحاسوب المحمول. استشارة مجانية لكبار السن يوم الخميس. يعرض C غرفًا مفروشة للطلاب تحديدًا.",
              "دروس بيانو فردية للمتقدمين. يعرض C غرفًا مفروشة للطلاب تحديدًا.",
              "رحلة جبلية للمتمرسين في المشي. الحد الأدنى للعمر 18 سنة. يعرض C غرفًا مفروشة للطلاب تحديدًا.",
              "يعرض C غرفًا مفروشة للطلاب تحديدًا."
            ]
          }
        },
        {
          "prompt": "Eine Familie möchte sonntags die Stadt entdecken.",
          "options": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F",
            "G",
            "H",
            "I",
            "J",
            "0"
          ],
          "answer": 3,
          "why": "Die Führung findet am Sonntag statt.",
          "id": "p3q4",
          "kind": "match",
          "unique": true,
          "none": 10,
          "evidence": "Stadtführung für Familien: Sonntag, 10 Uhr. Kinder kostenlos.",
          "notes": "Kostenlos für Kinder passt zu einem Familienausflug.",
          "translations": {
            "fr": {
              "prompt": "Une famille veut découvrir la ville le dimanche.",
              "why": "D annonce une visite en famille le dimanche matin.",
              "options": [
                "A",
                "B",
                "C",
                "D",
                "E",
                "F",
                "G",
                "H",
                "I",
                "J",
                "0"
              ],
              "notes": "La gratuité pour les enfants convient à une sortie en famille."
            },
            "en": {
              "prompt": "A family wants to explore the city on Sunday.",
              "why": "D offers a family tour on Sunday morning.",
              "options": [
                "A",
                "B",
                "C",
                "D",
                "E",
                "F",
                "G",
                "H",
                "I",
                "J",
                "0"
              ],
              "notes": "Free admission for children suits a family outing."
            },
            "ar": {
              "prompt": "تريد أسرة اكتشاف المدينة يوم الأحد.",
              "why": "يعرض D جولة عائلية صباح الأحد.",
              "options": [
                "A",
                "B",
                "C",
                "D",
                "E",
                "F",
                "G",
                "H",
                "I",
                "J",
                "0"
              ],
              "notes": "الدخول المجاني للأطفال يناسب نزهة عائلية."
            }
          },
          "rationales": {
            "de": [
              "Fahrradwerkstatt: Reparaturen am Samstag, auch ohne Termin. Kostenlos für Kinder passt zu einem Familienausflug.",
              "Abendkurs Fotografie: dienstags ab 19 Uhr, für Anfänger. Kostenlos für Kinder passt zu einem Familienausflug.",
              "Wohnung gesucht? Vermittlung möblierter Zimmer für Studierende. Kostenlos für Kinder passt zu einem Familienausflug.",
              "",
              "Hunde zu betreuen? Wir suchen Ehrenamtliche für unser Tierheim. Kostenlos für Kinder passt zu einem Familienausflug.",
              "Kochen für Gäste: vegetarischer Kochkurs am Freitagabend. Kostenlos für Kinder passt zu einem Familienausflug.",
              "Schwimmkurs für Erwachsene: Montag und Mittwoch, 18 Uhr. Kostenlos für Kinder passt zu einem Familienausflug.",
              "Laptop-Hilfe: kostenlose Beratung für Senioren am Donnerstag. Kostenlos für Kinder passt zu einem Familienausflug.",
              "Klavierunterricht für Fortgeschrittene, Einzelstunden. Kostenlos für Kinder passt zu einem Familienausflug.",
              "Bergwanderung für erfahrene Wanderer, Mindestalter 18 Jahre. Kostenlos für Kinder passt zu einem Familienausflug.",
              "Kostenlos für Kinder passt zu einem Familienausflug."
            ],
            "fr": [
              "Atelier vélo. Réparations le samedi, même sans rendez-vous. D annonce une visite en famille le dimanche matin.",
              "Cours du soir de photographie pour débutants, le mardi à partir de 19 h. D annonce une visite en famille le dimanche matin.",
              "Vous cherchez un logement ? Mise en relation pour des chambres meublées destinées aux étudiants. D annonce une visite en famille le dimanche matin.",
              "",
              "Vous aimez vous occuper des chiens ? Notre refuge cherche des bénévoles. D annonce une visite en famille le dimanche matin.",
              "Cuisiner pour ses invités. Atelier de cuisine végétarienne le vendredi soir. D annonce une visite en famille le dimanche matin.",
              "Cours de natation pour adultes les lundis et mercredis à 18 h. D annonce une visite en famille le dimanche matin.",
              "Aide informatique. Conseils gratuits pour les seniors le jeudi. D annonce une visite en famille le dimanche matin.",
              "Piano pour élèves avancés, cours individuels. D annonce une visite en famille le dimanche matin.",
              "Randonnée en montagne pour marcheurs expérimentés. Âge minimum 18 ans. D annonce une visite en famille le dimanche matin.",
              "D annonce une visite en famille le dimanche matin."
            ],
            "en": [
              "Bicycle workshop. Saturday repairs, walk-ins welcome. D offers a family tour on Sunday morning.",
              "Evening photography course for beginners, Tuesdays from 7 pm. D offers a family tour on Sunday morning.",
              "Looking for accommodation? We help students find furnished rooms. D offers a family tour on Sunday morning.",
              "",
              "Interested in looking after dogs? Our animal shelter needs volunteers. D offers a family tour on Sunday morning.",
              "Cooking for guests. Vegetarian cookery class on Friday evening. D offers a family tour on Sunday morning.",
              "Adult swimming lessons on Mondays and Wednesdays at 6 pm. D offers a family tour on Sunday morning.",
              "Laptop help. Free advice for older people on Thursdays. D offers a family tour on Sunday morning.",
              "One-to-one piano lessons for advanced learners. D offers a family tour on Sunday morning.",
              "Mountain hike for experienced hikers aged 18 and over. D offers a family tour on Sunday morning.",
              "D offers a family tour on Sunday morning."
            ],
            "ar": [
              "ورشة دراجات. إصلاح يوم السبت ولو دون موعد. يعرض D جولة عائلية صباح الأحد.",
              "دورة تصوير مسائية للمبتدئين كل ثلاثاء بدءًا من السابعة. يعرض D جولة عائلية صباح الأحد.",
              "تبحث عن سكن؟ نساعد الطلاب في إيجاد غرف مفروشة. يعرض D جولة عائلية صباح الأحد.",
              "",
              "هل تود رعاية الكلاب؟ يبحث مأوى الحيوانات عن متطوعين. يعرض D جولة عائلية صباح الأحد.",
              "الطبخ للضيوف. دورة طبخ نباتي مساء الجمعة. يعرض D جولة عائلية صباح الأحد.",
              "دروس سباحة للبالغين يومي الاثنين والأربعاء الساعة السادسة مساءً. يعرض D جولة عائلية صباح الأحد.",
              "مساعدة في الحاسوب المحمول. استشارة مجانية لكبار السن يوم الخميس. يعرض D جولة عائلية صباح الأحد.",
              "دروس بيانو فردية للمتقدمين. يعرض D جولة عائلية صباح الأحد.",
              "رحلة جبلية للمتمرسين في المشي. الحد الأدنى للعمر 18 سنة. يعرض D جولة عائلية صباح الأحد.",
              "يعرض D جولة عائلية صباح الأحد."
            ]
          }
        },
        {
          "prompt": "Hanna möchte in ihrer Freizeit Hunden helfen.",
          "options": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F",
            "G",
            "H",
            "I",
            "J",
            "0"
          ],
          "answer": 4,
          "why": "Das Tierheim sucht Ehrenamtliche.",
          "id": "p3q5",
          "kind": "match",
          "unique": true,
          "none": 10,
          "evidence": "Hunde zu betreuen? Wir suchen Ehrenamtliche für unser Tierheim.",
          "notes": "Ehrenamtlich bedeutet freiwillig, meist ohne Bezahlung.",
          "translations": {
            "fr": {
              "prompt": "Hanna veut aider des chiens pendant son temps libre.",
              "why": "E cherche des bénévoles pour s’occuper de chiens au refuge.",
              "options": [
                "A",
                "B",
                "C",
                "D",
                "E",
                "F",
                "G",
                "H",
                "I",
                "J",
                "0"
              ],
              "notes": "« Ehrenamtlich » signifie bénévole, généralement sans rémunération."
            },
            "en": {
              "prompt": "Hanna wants to help dogs in her spare time.",
              "why": "E needs volunteers to care for dogs at the shelter.",
              "options": [
                "A",
                "B",
                "C",
                "D",
                "E",
                "F",
                "G",
                "H",
                "I",
                "J",
                "0"
              ],
              "notes": "“Ehrenamtlich” means voluntary, usually unpaid."
            },
            "ar": {
              "prompt": "تود هانا مساعدة الكلاب في وقت فراغها.",
              "why": "يبحث E عن متطوعين لرعاية الكلاب في المأوى.",
              "options": [
                "A",
                "B",
                "C",
                "D",
                "E",
                "F",
                "G",
                "H",
                "I",
                "J",
                "0"
              ],
              "notes": "تعني ehrenamtlich عملًا تطوعيًا، عادة بلا أجر."
            }
          },
          "rationales": {
            "de": [
              "Fahrradwerkstatt: Reparaturen am Samstag, auch ohne Termin. Ehrenamtlich bedeutet freiwillig, meist ohne Bezahlung.",
              "Abendkurs Fotografie: dienstags ab 19 Uhr, für Anfänger. Ehrenamtlich bedeutet freiwillig, meist ohne Bezahlung.",
              "Wohnung gesucht? Vermittlung möblierter Zimmer für Studierende. Ehrenamtlich bedeutet freiwillig, meist ohne Bezahlung.",
              "Stadtführung für Familien: Sonntag, 10 Uhr. Kinder kostenlos. Ehrenamtlich bedeutet freiwillig, meist ohne Bezahlung.",
              "",
              "Kochen für Gäste: vegetarischer Kochkurs am Freitagabend. Ehrenamtlich bedeutet freiwillig, meist ohne Bezahlung.",
              "Schwimmkurs für Erwachsene: Montag und Mittwoch, 18 Uhr. Ehrenamtlich bedeutet freiwillig, meist ohne Bezahlung.",
              "Laptop-Hilfe: kostenlose Beratung für Senioren am Donnerstag. Ehrenamtlich bedeutet freiwillig, meist ohne Bezahlung.",
              "Klavierunterricht für Fortgeschrittene, Einzelstunden. Ehrenamtlich bedeutet freiwillig, meist ohne Bezahlung.",
              "Bergwanderung für erfahrene Wanderer, Mindestalter 18 Jahre. Ehrenamtlich bedeutet freiwillig, meist ohne Bezahlung.",
              "Ehrenamtlich bedeutet freiwillig, meist ohne Bezahlung."
            ],
            "fr": [
              "Atelier vélo. Réparations le samedi, même sans rendez-vous. E cherche des bénévoles pour s’occuper de chiens au refuge.",
              "Cours du soir de photographie pour débutants, le mardi à partir de 19 h. E cherche des bénévoles pour s’occuper de chiens au refuge.",
              "Vous cherchez un logement ? Mise en relation pour des chambres meublées destinées aux étudiants. E cherche des bénévoles pour s’occuper de chiens au refuge.",
              "Visite de la ville en famille le dimanche à 10 h. Gratuit pour les enfants. E cherche des bénévoles pour s’occuper de chiens au refuge.",
              "",
              "Cuisiner pour ses invités. Atelier de cuisine végétarienne le vendredi soir. E cherche des bénévoles pour s’occuper de chiens au refuge.",
              "Cours de natation pour adultes les lundis et mercredis à 18 h. E cherche des bénévoles pour s’occuper de chiens au refuge.",
              "Aide informatique. Conseils gratuits pour les seniors le jeudi. E cherche des bénévoles pour s’occuper de chiens au refuge.",
              "Piano pour élèves avancés, cours individuels. E cherche des bénévoles pour s’occuper de chiens au refuge.",
              "Randonnée en montagne pour marcheurs expérimentés. Âge minimum 18 ans. E cherche des bénévoles pour s’occuper de chiens au refuge.",
              "E cherche des bénévoles pour s’occuper de chiens au refuge."
            ],
            "en": [
              "Bicycle workshop. Saturday repairs, walk-ins welcome. E needs volunteers to care for dogs at the shelter.",
              "Evening photography course for beginners, Tuesdays from 7 pm. E needs volunteers to care for dogs at the shelter.",
              "Looking for accommodation? We help students find furnished rooms. E needs volunteers to care for dogs at the shelter.",
              "Family city tour on Sunday at 10 am. Children go free. E needs volunteers to care for dogs at the shelter.",
              "",
              "Cooking for guests. Vegetarian cookery class on Friday evening. E needs volunteers to care for dogs at the shelter.",
              "Adult swimming lessons on Mondays and Wednesdays at 6 pm. E needs volunteers to care for dogs at the shelter.",
              "Laptop help. Free advice for older people on Thursdays. E needs volunteers to care for dogs at the shelter.",
              "One-to-one piano lessons for advanced learners. E needs volunteers to care for dogs at the shelter.",
              "Mountain hike for experienced hikers aged 18 and over. E needs volunteers to care for dogs at the shelter.",
              "E needs volunteers to care for dogs at the shelter."
            ],
            "ar": [
              "ورشة دراجات. إصلاح يوم السبت ولو دون موعد. يبحث E عن متطوعين لرعاية الكلاب في المأوى.",
              "دورة تصوير مسائية للمبتدئين كل ثلاثاء بدءًا من السابعة. يبحث E عن متطوعين لرعاية الكلاب في المأوى.",
              "تبحث عن سكن؟ نساعد الطلاب في إيجاد غرف مفروشة. يبحث E عن متطوعين لرعاية الكلاب في المأوى.",
              "جولة عائلية في المدينة يوم الأحد الساعة العاشرة. مجانًا للأطفال. يبحث E عن متطوعين لرعاية الكلاب في المأوى.",
              "",
              "الطبخ للضيوف. دورة طبخ نباتي مساء الجمعة. يبحث E عن متطوعين لرعاية الكلاب في المأوى.",
              "دروس سباحة للبالغين يومي الاثنين والأربعاء الساعة السادسة مساءً. يبحث E عن متطوعين لرعاية الكلاب في المأوى.",
              "مساعدة في الحاسوب المحمول. استشارة مجانية لكبار السن يوم الخميس. يبحث E عن متطوعين لرعاية الكلاب في المأوى.",
              "دروس بيانو فردية للمتقدمين. يبحث E عن متطوعين لرعاية الكلاب في المأوى.",
              "رحلة جبلية للمتمرسين في المشي. الحد الأدنى للعمر 18 سنة. يبحث E عن متطوعين لرعاية الكلاب في المأوى.",
              "يبحث E عن متطوعين لرعاية الكلاب في المأوى."
            ]
          }
        },
        {
          "prompt": "Karim möchte vegetarisch kochen lernen.",
          "options": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F",
            "G",
            "H",
            "I",
            "J",
            "0"
          ],
          "answer": 5,
          "why": "Der Kurs ist vegetarisch.",
          "id": "p3q6",
          "kind": "match",
          "unique": true,
          "none": 10,
          "evidence": "Kochen für Gäste: vegetarischer Kochkurs am Freitagabend.",
          "notes": "Vegetarisch bedeutet ohne Fleisch und Fisch.",
          "translations": {
            "fr": {
              "prompt": "Karim veut apprendre la cuisine végétarienne.",
              "why": "F est un cours de cuisine végétarienne. Le mot clé est « vegetarisch ».",
              "options": [
                "A",
                "B",
                "C",
                "D",
                "E",
                "F",
                "G",
                "H",
                "I",
                "J",
                "0"
              ],
              "notes": "« Vegetarisch » exclut ici la viande et le poisson."
            },
            "en": {
              "prompt": "Karim wants to learn vegetarian cooking.",
              "why": "F is a vegetarian cookery class. The key word is “vegetarisch”.",
              "options": [
                "A",
                "B",
                "C",
                "D",
                "E",
                "F",
                "G",
                "H",
                "I",
                "J",
                "0"
              ],
              "notes": "“Vegetarisch” excludes meat and fish."
            },
            "ar": {
              "prompt": "يريد كريم تعلم الطبخ النباتي.",
              "why": "يعرض F دورة طبخ نباتي. الكلمة الدالة vegetarisch.",
              "options": [
                "A",
                "B",
                "C",
                "D",
                "E",
                "F",
                "G",
                "H",
                "I",
                "J",
                "0"
              ],
              "notes": "تعني vegetarisch طعامًا بلا لحم أو سمك."
            }
          },
          "rationales": {
            "de": [
              "Fahrradwerkstatt: Reparaturen am Samstag, auch ohne Termin. Vegetarisch bedeutet ohne Fleisch und Fisch.",
              "Abendkurs Fotografie: dienstags ab 19 Uhr, für Anfänger. Vegetarisch bedeutet ohne Fleisch und Fisch.",
              "Wohnung gesucht? Vermittlung möblierter Zimmer für Studierende. Vegetarisch bedeutet ohne Fleisch und Fisch.",
              "Stadtführung für Familien: Sonntag, 10 Uhr. Kinder kostenlos. Vegetarisch bedeutet ohne Fleisch und Fisch.",
              "Hunde zu betreuen? Wir suchen Ehrenamtliche für unser Tierheim. Vegetarisch bedeutet ohne Fleisch und Fisch.",
              "",
              "Schwimmkurs für Erwachsene: Montag und Mittwoch, 18 Uhr. Vegetarisch bedeutet ohne Fleisch und Fisch.",
              "Laptop-Hilfe: kostenlose Beratung für Senioren am Donnerstag. Vegetarisch bedeutet ohne Fleisch und Fisch.",
              "Klavierunterricht für Fortgeschrittene, Einzelstunden. Vegetarisch bedeutet ohne Fleisch und Fisch.",
              "Bergwanderung für erfahrene Wanderer, Mindestalter 18 Jahre. Vegetarisch bedeutet ohne Fleisch und Fisch.",
              "Vegetarisch bedeutet ohne Fleisch und Fisch."
            ],
            "fr": [
              "Atelier vélo. Réparations le samedi, même sans rendez-vous. F est un cours de cuisine végétarienne. Le mot clé est « vegetarisch ».",
              "Cours du soir de photographie pour débutants, le mardi à partir de 19 h. F est un cours de cuisine végétarienne. Le mot clé est « vegetarisch ».",
              "Vous cherchez un logement ? Mise en relation pour des chambres meublées destinées aux étudiants. F est un cours de cuisine végétarienne. Le mot clé est « vegetarisch ».",
              "Visite de la ville en famille le dimanche à 10 h. Gratuit pour les enfants. F est un cours de cuisine végétarienne. Le mot clé est « vegetarisch ».",
              "Vous aimez vous occuper des chiens ? Notre refuge cherche des bénévoles. F est un cours de cuisine végétarienne. Le mot clé est « vegetarisch ».",
              "",
              "Cours de natation pour adultes les lundis et mercredis à 18 h. F est un cours de cuisine végétarienne. Le mot clé est « vegetarisch ».",
              "Aide informatique. Conseils gratuits pour les seniors le jeudi. F est un cours de cuisine végétarienne. Le mot clé est « vegetarisch ».",
              "Piano pour élèves avancés, cours individuels. F est un cours de cuisine végétarienne. Le mot clé est « vegetarisch ».",
              "Randonnée en montagne pour marcheurs expérimentés. Âge minimum 18 ans. F est un cours de cuisine végétarienne. Le mot clé est « vegetarisch ».",
              "F est un cours de cuisine végétarienne. Le mot clé est « vegetarisch »."
            ],
            "en": [
              "Bicycle workshop. Saturday repairs, walk-ins welcome. F is a vegetarian cookery class. The key word is “vegetarisch”.",
              "Evening photography course for beginners, Tuesdays from 7 pm. F is a vegetarian cookery class. The key word is “vegetarisch”.",
              "Looking for accommodation? We help students find furnished rooms. F is a vegetarian cookery class. The key word is “vegetarisch”.",
              "Family city tour on Sunday at 10 am. Children go free. F is a vegetarian cookery class. The key word is “vegetarisch”.",
              "Interested in looking after dogs? Our animal shelter needs volunteers. F is a vegetarian cookery class. The key word is “vegetarisch”.",
              "",
              "Adult swimming lessons on Mondays and Wednesdays at 6 pm. F is a vegetarian cookery class. The key word is “vegetarisch”.",
              "Laptop help. Free advice for older people on Thursdays. F is a vegetarian cookery class. The key word is “vegetarisch”.",
              "One-to-one piano lessons for advanced learners. F is a vegetarian cookery class. The key word is “vegetarisch”.",
              "Mountain hike for experienced hikers aged 18 and over. F is a vegetarian cookery class. The key word is “vegetarisch”.",
              "F is a vegetarian cookery class. The key word is “vegetarisch”."
            ],
            "ar": [
              "ورشة دراجات. إصلاح يوم السبت ولو دون موعد. يعرض F دورة طبخ نباتي. الكلمة الدالة vegetarisch.",
              "دورة تصوير مسائية للمبتدئين كل ثلاثاء بدءًا من السابعة. يعرض F دورة طبخ نباتي. الكلمة الدالة vegetarisch.",
              "تبحث عن سكن؟ نساعد الطلاب في إيجاد غرف مفروشة. يعرض F دورة طبخ نباتي. الكلمة الدالة vegetarisch.",
              "جولة عائلية في المدينة يوم الأحد الساعة العاشرة. مجانًا للأطفال. يعرض F دورة طبخ نباتي. الكلمة الدالة vegetarisch.",
              "هل تود رعاية الكلاب؟ يبحث مأوى الحيوانات عن متطوعين. يعرض F دورة طبخ نباتي. الكلمة الدالة vegetarisch.",
              "",
              "دروس سباحة للبالغين يومي الاثنين والأربعاء الساعة السادسة مساءً. يعرض F دورة طبخ نباتي. الكلمة الدالة vegetarisch.",
              "مساعدة في الحاسوب المحمول. استشارة مجانية لكبار السن يوم الخميس. يعرض F دورة طبخ نباتي. الكلمة الدالة vegetarisch.",
              "دروس بيانو فردية للمتقدمين. يعرض F دورة طبخ نباتي. الكلمة الدالة vegetarisch.",
              "رحلة جبلية للمتمرسين في المشي. الحد الأدنى للعمر 18 سنة. يعرض F دورة طبخ نباتي. الكلمة الدالة vegetarisch.",
              "يعرض F دورة طبخ نباتي. الكلمة الدالة vegetarisch."
            ]
          }
        },
        {
          "prompt": "Elena sucht einen Anfängerkurs für Gitarre.",
          "options": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F",
            "G",
            "H",
            "I",
            "J",
            "0"
          ],
          "answer": 10,
          "why": "Keine Anzeige bietet Gitarrenunterricht.",
          "id": "p3q7",
          "kind": "match",
          "unique": true,
          "none": 10,
          "notes": "Anzeige I bietet Klavier für Fortgeschrittene; gesucht wird Gitarre für Anfänger.",
          "evidence": "Klavierunterricht für Fortgeschrittene, Einzelstunden.",
          "translations": {
            "fr": {
              "prompt": "Elena cherche un cours de guitare pour débutants.",
              "why": "I propose du piano avancé. Aucune annonce ne propose de guitare pour débutants.",
              "options": [
                "A",
                "B",
                "C",
                "D",
                "E",
                "F",
                "G",
                "H",
                "I",
                "J",
                "0"
              ],
              "notes": "L’annonce I exige un niveau avancé en piano. La demande porte sur la guitare pour débutants."
            },
            "en": {
              "prompt": "Elena wants a beginners’ guitar course.",
              "why": "I offers advanced piano. None of the adverts offers beginners’ guitar.",
              "options": [
                "A",
                "B",
                "C",
                "D",
                "E",
                "F",
                "G",
                "H",
                "I",
                "J",
                "0"
              ],
              "notes": "Advert I requires advanced piano skills. The request is for beginners’ guitar."
            },
            "ar": {
              "prompt": "تبحث إلينا عن دورة غيتار للمبتدئين.",
              "why": "يعرض I البيانو للمتقدمين. لا يوجد إعلان غيتار للمبتدئين.",
              "options": [
                "A",
                "B",
                "C",
                "D",
                "E",
                "F",
                "G",
                "H",
                "I",
                "J",
                "0"
              ],
              "notes": "يشترط I مستوى متقدمًا في البيانو، بينما المطلوب غيتار للمبتدئين."
            }
          },
          "rationales": {
            "de": [
              "Fahrradwerkstatt: Reparaturen am Samstag, auch ohne Termin. Anzeige I bietet Klavier für Fortgeschrittene; gesucht wird Gitarre für Anfänger.",
              "Abendkurs Fotografie: dienstags ab 19 Uhr, für Anfänger. Anzeige I bietet Klavier für Fortgeschrittene; gesucht wird Gitarre für Anfänger.",
              "Wohnung gesucht? Vermittlung möblierter Zimmer für Studierende. Anzeige I bietet Klavier für Fortgeschrittene; gesucht wird Gitarre für Anfänger.",
              "Stadtführung für Familien: Sonntag, 10 Uhr. Kinder kostenlos. Anzeige I bietet Klavier für Fortgeschrittene; gesucht wird Gitarre für Anfänger.",
              "Hunde zu betreuen? Wir suchen Ehrenamtliche für unser Tierheim. Anzeige I bietet Klavier für Fortgeschrittene; gesucht wird Gitarre für Anfänger.",
              "Kochen für Gäste: vegetarischer Kochkurs am Freitagabend. Anzeige I bietet Klavier für Fortgeschrittene; gesucht wird Gitarre für Anfänger.",
              "Schwimmkurs für Erwachsene: Montag und Mittwoch, 18 Uhr. Anzeige I bietet Klavier für Fortgeschrittene; gesucht wird Gitarre für Anfänger.",
              "Laptop-Hilfe: kostenlose Beratung für Senioren am Donnerstag. Anzeige I bietet Klavier für Fortgeschrittene; gesucht wird Gitarre für Anfänger.",
              "Klavierunterricht für Fortgeschrittene, Einzelstunden. Anzeige I bietet Klavier für Fortgeschrittene; gesucht wird Gitarre für Anfänger.",
              "Bergwanderung für erfahrene Wanderer, Mindestalter 18 Jahre. Anzeige I bietet Klavier für Fortgeschrittene; gesucht wird Gitarre für Anfänger.",
              ""
            ],
            "fr": [
              "Atelier vélo. Réparations le samedi, même sans rendez-vous. I propose du piano avancé. Aucune annonce ne propose de guitare pour débutants.",
              "Cours du soir de photographie pour débutants, le mardi à partir de 19 h. I propose du piano avancé. Aucune annonce ne propose de guitare pour débutants.",
              "Vous cherchez un logement ? Mise en relation pour des chambres meublées destinées aux étudiants. I propose du piano avancé. Aucune annonce ne propose de guitare pour débutants.",
              "Visite de la ville en famille le dimanche à 10 h. Gratuit pour les enfants. I propose du piano avancé. Aucune annonce ne propose de guitare pour débutants.",
              "Vous aimez vous occuper des chiens ? Notre refuge cherche des bénévoles. I propose du piano avancé. Aucune annonce ne propose de guitare pour débutants.",
              "Cuisiner pour ses invités. Atelier de cuisine végétarienne le vendredi soir. I propose du piano avancé. Aucune annonce ne propose de guitare pour débutants.",
              "Cours de natation pour adultes les lundis et mercredis à 18 h. I propose du piano avancé. Aucune annonce ne propose de guitare pour débutants.",
              "Aide informatique. Conseils gratuits pour les seniors le jeudi. I propose du piano avancé. Aucune annonce ne propose de guitare pour débutants.",
              "Piano pour élèves avancés, cours individuels. I propose du piano avancé. Aucune annonce ne propose de guitare pour débutants.",
              "Randonnée en montagne pour marcheurs expérimentés. Âge minimum 18 ans. I propose du piano avancé. Aucune annonce ne propose de guitare pour débutants.",
              ""
            ],
            "en": [
              "Bicycle workshop. Saturday repairs, walk-ins welcome. I offers advanced piano. None of the adverts offers beginners’ guitar.",
              "Evening photography course for beginners, Tuesdays from 7 pm. I offers advanced piano. None of the adverts offers beginners’ guitar.",
              "Looking for accommodation? We help students find furnished rooms. I offers advanced piano. None of the adverts offers beginners’ guitar.",
              "Family city tour on Sunday at 10 am. Children go free. I offers advanced piano. None of the adverts offers beginners’ guitar.",
              "Interested in looking after dogs? Our animal shelter needs volunteers. I offers advanced piano. None of the adverts offers beginners’ guitar.",
              "Cooking for guests. Vegetarian cookery class on Friday evening. I offers advanced piano. None of the adverts offers beginners’ guitar.",
              "Adult swimming lessons on Mondays and Wednesdays at 6 pm. I offers advanced piano. None of the adverts offers beginners’ guitar.",
              "Laptop help. Free advice for older people on Thursdays. I offers advanced piano. None of the adverts offers beginners’ guitar.",
              "One-to-one piano lessons for advanced learners. I offers advanced piano. None of the adverts offers beginners’ guitar.",
              "Mountain hike for experienced hikers aged 18 and over. I offers advanced piano. None of the adverts offers beginners’ guitar.",
              ""
            ],
            "ar": [
              "ورشة دراجات. إصلاح يوم السبت ولو دون موعد. يعرض I البيانو للمتقدمين. لا يوجد إعلان غيتار للمبتدئين.",
              "دورة تصوير مسائية للمبتدئين كل ثلاثاء بدءًا من السابعة. يعرض I البيانو للمتقدمين. لا يوجد إعلان غيتار للمبتدئين.",
              "تبحث عن سكن؟ نساعد الطلاب في إيجاد غرف مفروشة. يعرض I البيانو للمتقدمين. لا يوجد إعلان غيتار للمبتدئين.",
              "جولة عائلية في المدينة يوم الأحد الساعة العاشرة. مجانًا للأطفال. يعرض I البيانو للمتقدمين. لا يوجد إعلان غيتار للمبتدئين.",
              "هل تود رعاية الكلاب؟ يبحث مأوى الحيوانات عن متطوعين. يعرض I البيانو للمتقدمين. لا يوجد إعلان غيتار للمبتدئين.",
              "الطبخ للضيوف. دورة طبخ نباتي مساء الجمعة. يعرض I البيانو للمتقدمين. لا يوجد إعلان غيتار للمبتدئين.",
              "دروس سباحة للبالغين يومي الاثنين والأربعاء الساعة السادسة مساءً. يعرض I البيانو للمتقدمين. لا يوجد إعلان غيتار للمبتدئين.",
              "مساعدة في الحاسوب المحمول. استشارة مجانية لكبار السن يوم الخميس. يعرض I البيانو للمتقدمين. لا يوجد إعلان غيتار للمبتدئين.",
              "دروس بيانو فردية للمتقدمين. يعرض I البيانو للمتقدمين. لا يوجد إعلان غيتار للمبتدئين.",
              "رحلة جبلية للمتمرسين في المشي. الحد الأدنى للعمر 18 سنة. يعرض I البيانو للمتقدمين. لا يوجد إعلان غيتار للمبتدئين.",
              ""
            ]
          }
        }
      ],
      "translations": {
        "fr": {
          "instruction": "Associez chaque situation à une annonce. Utilisez chaque annonce une seule fois. Choisissez 0 si aucune ne convient.",
          "texts": [
            "Atelier vélo. Réparations le samedi, même sans rendez-vous.",
            "Cours du soir de photographie pour débutants, le mardi à partir de 19 h.",
            "Vous cherchez un logement ? Mise en relation pour des chambres meublées destinées aux étudiants.",
            "Visite de la ville en famille le dimanche à 10 h. Gratuit pour les enfants.",
            "Vous aimez vous occuper des chiens ? Notre refuge cherche des bénévoles.",
            "Cuisiner pour ses invités. Atelier de cuisine végétarienne le vendredi soir.",
            "Cours de natation pour adultes les lundis et mercredis à 18 h.",
            "Aide informatique. Conseils gratuits pour les seniors le jeudi.",
            "Piano pour élèves avancés, cours individuels.",
            "Randonnée en montagne pour marcheurs expérimentés. Âge minimum 18 ans."
          ],
          "titles": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F",
            "G",
            "H",
            "I",
            "J"
          ]
        },
        "en": {
          "instruction": "Match each situation to an advert. Use each advert only once. Choose 0 if none fits.",
          "texts": [
            "Bicycle workshop. Saturday repairs, walk-ins welcome.",
            "Evening photography course for beginners, Tuesdays from 7 pm.",
            "Looking for accommodation? We help students find furnished rooms.",
            "Family city tour on Sunday at 10 am. Children go free.",
            "Interested in looking after dogs? Our animal shelter needs volunteers.",
            "Cooking for guests. Vegetarian cookery class on Friday evening.",
            "Adult swimming lessons on Mondays and Wednesdays at 6 pm.",
            "Laptop help. Free advice for older people on Thursdays.",
            "One-to-one piano lessons for advanced learners.",
            "Mountain hike for experienced hikers aged 18 and over."
          ],
          "titles": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F",
            "G",
            "H",
            "I",
            "J"
          ]
        },
        "ar": {
          "instruction": "اربط كل حالة بإعلان. استخدم كل إعلان مرة واحدة واختر 0 إذا لم يناسب أي إعلان.",
          "texts": [
            "ورشة دراجات. إصلاح يوم السبت ولو دون موعد.",
            "دورة تصوير مسائية للمبتدئين كل ثلاثاء بدءًا من السابعة.",
            "تبحث عن سكن؟ نساعد الطلاب في إيجاد غرف مفروشة.",
            "جولة عائلية في المدينة يوم الأحد الساعة العاشرة. مجانًا للأطفال.",
            "هل تود رعاية الكلاب؟ يبحث مأوى الحيوانات عن متطوعين.",
            "الطبخ للضيوف. دورة طبخ نباتي مساء الجمعة.",
            "دروس سباحة للبالغين يومي الاثنين والأربعاء الساعة السادسة مساءً.",
            "مساعدة في الحاسوب المحمول. استشارة مجانية لكبار السن يوم الخميس.",
            "دروس بيانو فردية للمتقدمين.",
            "رحلة جبلية للمتمرسين في المشي. الحد الأدنى للعمر 18 سنة."
          ],
          "titles": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F",
            "G",
            "H",
            "I",
            "J"
          ]
        }
      }
    },
    {
      "title": "Teil 4",
      "minutes": 15,
      "instruction": "Lesen Sie die Kommentare. Ist die Person für einen autofreien Sonntag im Stadtzentrum?",
      "texts": [
        {
          "title": "Mara",
          "body": "Endlich könnten die Kinder sicher auf der Straße spielen. Ich wünsche mir diese Regel jeden Sonntag."
        },
        {
          "title": "Tobias",
          "body": "Ich arbeite sonntags in der Innenstadt und habe keine Busverbindung. Deshalb lehne ich das Verbot ab."
        },
        {
          "title": "Leyla",
          "body": "Wenn weniger Autos fahren, ist die Luft besser. Ich unterstütze den Vorschlag."
        },
        {
          "title": "Jonas",
          "body": "Die Geschäfte brauchen Kunden, die mit dem Auto kommen. Eine solche Regel halte ich für falsch."
        },
        {
          "title": "Eva",
          "body": "Ich fahre selbst viel Auto, aber einen Tag ohne Verkehr finde ich sinnvoll."
        },
        {
          "title": "Paul",
          "body": "Bessere Busse wären gut, doch ein Fahrverbot am Sonntag möchte ich nicht."
        },
        {
          "title": "Nina",
          "body": "Mit dem Rad durch die ruhige Innenstadt zu fahren wäre wunderbar. Ich bin dafür."
        }
      ],
      "questions": [
        {
          "prompt": "Mara",
          "options": [
            "Ja",
            "Nein"
          ],
          "answer": 0,
          "why": "Sie wünscht sich die Regel jeden Sonntag.",
          "id": "p4q1",
          "kind": "opinion",
          "evidence": "Endlich könnten die Kinder sicher auf der Straße spielen. Ich wünsche mir diese Regel jeden Sonntag.",
          "notes": "Ich wünsche mir drückt Zustimmung aus.",
          "translations": {
            "fr": {
              "prompt": "Mara",
              "why": "Son souhait de voir cette règle chaque dimanche indique qu’elle est pour.",
              "options": [
                "Oui",
                "Non"
              ],
              "notes": "« Ich wünsche mir » exprime ici un souhait favorable à la règle."
            },
            "en": {
              "prompt": "Mara",
              "why": "Her wish to have this rule every Sunday shows support.",
              "options": [
                "Yes",
                "No"
              ],
              "notes": "“Ich wünsche mir” here expresses a wish in favour of the rule."
            },
            "ar": {
              "prompt": "مارا",
              "why": "تمنّيها تطبيق القاعدة كل أحد يدل على تأييدها.",
              "options": [
                "نعم",
                "لا"
              ],
              "notes": "تعبر ich wünsche mir هنا عن رغبة مؤيدة للقاعدة."
            }
          },
          "rationales": {
            "de": [
              "",
              "Ich wünsche mir drückt Zustimmung aus."
            ],
            "fr": [
              "",
              "Son souhait de voir cette règle chaque dimanche indique qu’elle est pour."
            ],
            "en": [
              "",
              "Her wish to have this rule every Sunday shows support."
            ],
            "ar": [
              "",
              "تمنّيها تطبيق القاعدة كل أحد يدل على تأييدها."
            ]
          }
        },
        {
          "prompt": "Tobias",
          "options": [
            "Ja",
            "Nein"
          ],
          "answer": 1,
          "why": "Er lehnt das Verbot ab.",
          "id": "p4q2",
          "kind": "opinion",
          "evidence": "Ich arbeite sonntags in der Innenstadt und habe keine Busverbindung. Deshalb lehne ich das Verbot ab.",
          "notes": "Ablehnen bedeutet gegen etwas sein.",
          "translations": {
            "fr": {
              "prompt": "Tobias",
              "why": "Il dit rejeter l’interdiction à cause de son trajet professionnel.",
              "options": [
                "Oui",
                "Non"
              ],
              "notes": "« Ablehnen » signifie être contre quelque chose."
            },
            "en": {
              "prompt": "Tobias",
              "why": "He says he rejects the ban because of his journey to work.",
              "options": [
                "Yes",
                "No"
              ],
              "notes": "“Ablehnen” means to oppose or reject something."
            },
            "ar": {
              "prompt": "توبياس",
              "why": "يصرّح برفض الحظر بسبب تنقله إلى العمل.",
              "options": [
                "نعم",
                "لا"
              ],
              "notes": "تعني ablehnen الرفض أو المعارضة."
            }
          },
          "rationales": {
            "de": [
              "Ablehnen bedeutet gegen etwas sein.",
              ""
            ],
            "fr": [
              "Il dit rejeter l’interdiction à cause de son trajet professionnel.",
              ""
            ],
            "en": [
              "He says he rejects the ban because of his journey to work.",
              ""
            ],
            "ar": [
              "يصرّح برفض الحظر بسبب تنقله إلى العمل.",
              ""
            ]
          }
        },
        {
          "prompt": "Leyla",
          "options": [
            "Ja",
            "Nein"
          ],
          "answer": 0,
          "why": "Sie unterstützt den Vorschlag.",
          "id": "p4q3",
          "kind": "opinion",
          "evidence": "Wenn weniger Autos fahren, ist die Luft besser. Ich unterstütze den Vorschlag.",
          "notes": "Unterstützen bedeutet befürworten.",
          "translations": {
            "fr": {
              "prompt": "Leyla",
              "why": "Elle soutient la proposition pour améliorer l’air.",
              "options": [
                "Oui",
                "Non"
              ],
              "notes": "« Unterstützen » est ici synonyme de « befürworten », approuver."
            },
            "en": {
              "prompt": "Leyla",
              "why": "She supports the proposal because it improves air quality.",
              "options": [
                "Yes",
                "No"
              ],
              "notes": "“Unterstützen” here means “befürworten”, to endorse."
            },
            "ar": {
              "prompt": "ليلى",
              "why": "تؤيد المقترح لأنه يحسّن جودة الهواء.",
              "options": [
                "نعم",
                "لا"
              ],
              "notes": "ترادف unterstützen هنا befürworten أي التأييد."
            }
          },
          "rationales": {
            "de": [
              "",
              "Unterstützen bedeutet befürworten."
            ],
            "fr": [
              "",
              "Elle soutient la proposition pour améliorer l’air."
            ],
            "en": [
              "",
              "She supports the proposal because it improves air quality."
            ],
            "ar": [
              "",
              "تؤيد المقترح لأنه يحسّن جودة الهواء."
            ]
          }
        },
        {
          "prompt": "Jonas",
          "options": [
            "Ja",
            "Nein"
          ],
          "answer": 1,
          "why": "Er hält die Regel für falsch.",
          "id": "p4q4",
          "kind": "opinion",
          "evidence": "Die Geschäfte brauchen Kunden, die mit dem Auto kommen. Eine solche Regel halte ich für falsch.",
          "notes": "Für falsch halten drückt Ablehnung aus.",
          "translations": {
            "fr": {
              "prompt": "Jonas",
              "why": "Il juge la règle mauvaise pour les commerces.",
              "options": [
                "Oui",
                "Non"
              ],
              "notes": "« Für falsch halten » exprime un jugement défavorable."
            },
            "en": {
              "prompt": "Jonas",
              "why": "He thinks the rule is wrong for shops.",
              "options": [
                "Yes",
                "No"
              ],
              "notes": "“Für falsch halten” expresses a negative judgement."
            },
            "ar": {
              "prompt": "يوناس",
              "why": "يعتبر القاعدة خاطئة لأنها تضر بالمتاجر.",
              "options": [
                "نعم",
                "لا"
              ],
              "notes": "تعبّر für falsch halten عن حكم سلبي."
            }
          },
          "rationales": {
            "de": [
              "Für falsch halten drückt Ablehnung aus.",
              ""
            ],
            "fr": [
              "Il juge la règle mauvaise pour les commerces.",
              ""
            ],
            "en": [
              "He thinks the rule is wrong for shops.",
              ""
            ],
            "ar": [
              "يعتبر القاعدة خاطئة لأنها تضر بالمتاجر.",
              ""
            ]
          }
        },
        {
          "prompt": "Eva",
          "options": [
            "Ja",
            "Nein"
          ],
          "answer": 0,
          "why": "Sie findet einen Tag ohne Verkehr sinnvoll.",
          "id": "p4q5",
          "kind": "opinion",
          "evidence": "Ich fahre selbst viel Auto, aber einen Tag ohne Verkehr finde ich sinnvoll.",
          "notes": "Aber kündigt hier das entscheidende Gegenargument an.",
          "translations": {
            "fr": {
              "prompt": "Eva",
              "why": "Après « aber », elle qualifie une journée sans circulation de judicieuse.",
              "options": [
                "Oui",
                "Non"
              ],
              "notes": "« Aber » introduit l’argument décisif après la concession."
            },
            "en": {
              "prompt": "Eva",
              "why": "After “aber”, she calls a traffic-free day sensible.",
              "options": [
                "Yes",
                "No"
              ],
              "notes": "“Aber” introduces the decisive point after the concession."
            },
            "ar": {
              "prompt": "إيفا",
              "why": "بعد aber تقول إن يومًا بلا حركة سيارات فكرة معقولة.",
              "options": [
                "نعم",
                "لا"
              ],
              "notes": "تُدخل aber الحجة الحاسمة بعد الاستدراك."
            }
          },
          "rationales": {
            "de": [
              "",
              "Aber kündigt hier das entscheidende Gegenargument an."
            ],
            "fr": [
              "",
              "Après « aber », elle qualifie une journée sans circulation de judicieuse."
            ],
            "en": [
              "",
              "After “aber”, she calls a traffic-free day sensible."
            ],
            "ar": [
              "",
              "بعد aber تقول إن يومًا بلا حركة سيارات فكرة معقولة."
            ]
          }
        },
        {
          "prompt": "Paul",
          "options": [
            "Ja",
            "Nein"
          ],
          "answer": 1,
          "why": "Er möchte kein Fahrverbot.",
          "id": "p4q6",
          "kind": "opinion",
          "evidence": "Bessere Busse wären gut, doch ein Fahrverbot am Sonntag möchte ich nicht.",
          "notes": "Doch schränkt die Zustimmung ein: Er lehnt das Fahrverbot ab.",
          "translations": {
            "fr": {
              "prompt": "Paul",
              "why": "Il souhaite de meilleurs bus, mais refuse l’interdiction du dimanche.",
              "options": [
                "Oui",
                "Non"
              ],
              "notes": "« Doch » nuance l’accord apparent. Paul rejette l’interdiction."
            },
            "en": {
              "prompt": "Paul",
              "why": "He wants better buses but rejects a Sunday driving ban.",
              "options": [
                "Yes",
                "No"
              ],
              "notes": "“Doch” qualifies the apparent agreement. Paul rejects the ban."
            },
            "ar": {
              "prompt": "باول",
              "why": "يريد حافلات أفضل لكنه يرفض حظر الأحد.",
              "options": [
                "نعم",
                "لا"
              ],
              "notes": "تقيّد doch الموافقة الظاهرية، فباول يعارض الحظر."
            }
          },
          "rationales": {
            "de": [
              "Doch schränkt die Zustimmung ein: Er lehnt das Fahrverbot ab.",
              ""
            ],
            "fr": [
              "Il souhaite de meilleurs bus, mais refuse l’interdiction du dimanche.",
              ""
            ],
            "en": [
              "He wants better buses but rejects a Sunday driving ban.",
              ""
            ],
            "ar": [
              "يريد حافلات أفضل لكنه يرفض حظر الأحد.",
              ""
            ]
          }
        },
        {
          "prompt": "Nina",
          "options": [
            "Ja",
            "Nein"
          ],
          "answer": 0,
          "why": "Sie ist ausdrücklich dafür.",
          "id": "p4q7",
          "kind": "opinion",
          "evidence": "Mit dem Rad durch die ruhige Innenstadt zu fahren wäre wunderbar. Ich bin dafür.",
          "notes": "Dafür sein bedeutet zustimmen.",
          "translations": {
            "fr": {
              "prompt": "Nina",
              "why": "« Dafür » signifie qu’elle soutient la proposition.",
              "options": [
                "Oui",
                "Non"
              ],
              "notes": "« Dafür sein » signifie approuver."
            },
            "en": {
              "prompt": "Nina",
              "why": "“Dafür” means she supports the proposal.",
              "options": [
                "Yes",
                "No"
              ],
              "notes": "“Dafür sein” means being in favour."
            },
            "ar": {
              "prompt": "نينا",
              "why": "تعني dafür أنها تؤيد المقترح.",
              "options": [
                "نعم",
                "لا"
              ],
              "notes": "تعني dafür sein التأييد."
            }
          },
          "rationales": {
            "de": [
              "",
              "Dafür sein bedeutet zustimmen."
            ],
            "fr": [
              "",
              "« Dafür » signifie qu’elle soutient la proposition."
            ],
            "en": [
              "",
              "“Dafür” means she supports the proposal."
            ],
            "ar": [
              "",
              "تعني dafür أنها تؤيد المقترح."
            ]
          }
        }
      ],
      "translations": {
        "fr": {
          "instruction": "Lisez les avis. La personne est-elle favorable à un dimanche sans voiture au centre-ville ?",
          "texts": [
            "Les enfants pourraient enfin jouer dans la rue en sécurité. J’aimerais que cette règle s’applique tous les dimanches.",
            "Je travaille le dimanche en centre-ville et aucun bus ne dessert mon trajet. Je suis donc contre l’interdiction.",
            "Avec moins de voitures, l’air est meilleur. Je soutiens cette proposition.",
            "Les commerces ont besoin de clients qui viennent en voiture. Je trouve cette règle injustifiée.",
            "Je conduis beaucoup moi-même, mais je trouve qu’une journée sans circulation serait une bonne idée.",
            "De meilleurs bus seraient les bienvenus, mais je ne veux pas d’interdiction de circuler le dimanche.",
            "Ce serait merveilleux de traverser le centre-ville tranquille à vélo. Je suis pour."
          ],
          "titles": [
            "Mara",
            "Tobias",
            "Leyla",
            "Jonas",
            "Eva",
            "Paul",
            "Nina"
          ]
        },
        "en": {
          "instruction": "Read the comments. Is the writer in favour of a car-free Sunday in the city centre?",
          "texts": [
            "At last children could play safely in the street. I would like this rule every Sunday.",
            "I work in the city centre on Sundays and have no bus connection. That is why I oppose the ban.",
            "With fewer cars the air is cleaner. I support the proposal.",
            "The shops need customers who come by car. I think such a rule is wrong.",
            "I drive a lot myself, but I think a traffic-free day makes sense.",
            "Better buses would be good, but I do not want a driving ban on Sundays.",
            "It would be wonderful to cycle through a quiet city centre. I am in favour."
          ],
          "titles": [
            "Mara",
            "Tobias",
            "Leyla",
            "Jonas",
            "Eva",
            "Paul",
            "Nina"
          ]
        },
        "ar": {
          "instruction": "اقرأ الآراء. هل يؤيد الشخص يوم أحد بلا سيارات في وسط المدينة؟",
          "texts": [
            "أخيرًا سيتمكن الأطفال من اللعب بأمان في الشارع. أتمنى تطبيق هذه القاعدة كل أحد.",
            "أعمل أيام الأحد في وسط المدينة ولا يوجد خط حافلات يناسبني. لذلك أرفض الحظر.",
            "تتحسن جودة الهواء عندما تقل السيارات. أنا أؤيد المقترح.",
            "تحتاج المتاجر إلى زبائن يأتون بالسيارة. أرى أن هذه القاعدة خاطئة.",
            "أقود السيارة كثيرًا، لكنني أرى أن تخصيص يوم بلا حركة سيارات فكرة جيدة.",
            "تحسين الحافلات أمر جيد، لكنني لا أريد حظر القيادة يوم الأحد.",
            "سيكون ركوب الدراجة في وسط المدينة الهادئ رائعًا. أنا مع المقترح."
          ],
          "titles": [
            "Mara",
            "Tobias",
            "Leyla",
            "Jonas",
            "Eva",
            "Paul",
            "Nina"
          ]
        }
      }
    },
    {
      "title": "Teil 5",
      "minutes": 10,
      "instruction": "Lesen Sie die Hausordnung und wählen Sie a, b oder c.",
      "texts": [
        {
          "title": "Hausordnung des Lernzentrums",
          "body": "Das Lernzentrum ist montags bis samstags von 8 bis 20 Uhr geöffnet. Für Gruppenräume ist eine Online-Reservierung erforderlich. In den Einzelarbeitsbereichen muss es ruhig bleiben. Getränke in verschließbaren Flaschen sind erlaubt; warme Mahlzeiten dürfen nur in der Cafeteria gegessen werden. Ausgeliehene Tablets müssen spätestens 15 Minuten vor Schließung an der Information abgegeben werden. Wer seinen Ausweis verloren hat, meldet sich direkt an der Information."
        }
      ],
      "questions": [
        {
          "prompt": "Wann ist das Zentrum geöffnet?",
          "options": [
            "Nur Montag bis Freitag",
            "Montag bis Samstag",
            "Jeden Tag"
          ],
          "answer": 1,
          "why": "Sonntag ist nicht genannt.",
          "id": "p5q1",
          "kind": "choice",
          "notes": "Montags bis samstags schließt Sonntag aus, Samstag aber ein.",
          "evidence": "Das Lernzentrum ist montags bis samstags von 8 bis 20 Uhr geöffnet.",
          "translations": {
            "fr": {
              "prompt": "Quand le centre est-il ouvert ?",
              "why": "Du lundi au samedi inclut le samedi et exclut le dimanche.",
              "options": [
                "Uniquement du lundi au vendredi",
                "Du lundi au samedi",
                "Tous les jours"
              ],
              "notes": "« Bis samstags » inclut le samedi. Le dimanche est exclu."
            },
            "en": {
              "prompt": "When is the centre open?",
              "why": "Monday to Saturday includes Saturday and excludes Sunday.",
              "options": [
                "Monday to Friday only",
                "Monday to Saturday",
                "Every day"
              ],
              "notes": "“Bis samstags” includes Saturday. Sunday is excluded."
            },
            "ar": {
              "prompt": "متى يفتح المركز؟",
              "why": "من الاثنين إلى السبت تشمل السبت وتستثني الأحد.",
              "options": [
                "من الاثنين إلى الجمعة فقط",
                "من الاثنين إلى السبت",
                "كل يوم"
              ],
              "notes": "تشمل bis samstags السبت وتستثني الأحد."
            }
          },
          "rationales": {
            "de": [
              "Bis Freitag lässt den geöffneten Samstag aus.",
              "",
              "Jeden Tag würde auch den Sonntag einschließen."
            ],
            "fr": [
              "S’arrêter au vendredi exclut le samedi, pourtant ouvert.",
              "",
              "Tous les jours inclurait le dimanche."
            ],
            "en": [
              "Ending on Friday omits Saturday, when the centre is open.",
              "",
              "Every day would include Sunday."
            ],
            "ar": [
              "الانتهاء بالجمعة يستبعد السبت رغم أن المركز مفتوح.",
              "",
              "كل يوم تشمل الأحد أيضًا."
            ]
          }
        },
        {
          "prompt": "Gruppenräume muss man ...",
          "options": [
            "online reservieren",
            "bar bezahlen",
            "nach 20 Uhr verlassen"
          ],
          "answer": 0,
          "why": "Eine Online-Reservierung ist nötig.",
          "id": "p5q2",
          "kind": "choice",
          "notes": "Erforderlich bedeutet notwendig; online bezeichnet die Art der Reservierung.",
          "evidence": "Für Gruppenräume ist eine Online-Reservierung erforderlich.",
          "translations": {
            "fr": {
              "prompt": "Pour utiliser une salle de groupe, il faut…",
              "why": "La réservation en ligne est obligatoire pour ces salles.",
              "options": [
                "réserver en ligne",
                "payer en espèces",
                "quitter la salle après 20 h"
              ],
              "notes": "« Erforderlich » signifie nécessaire. « Online » précise comment réserver."
            },
            "en": {
              "prompt": "Group rooms must be…",
              "why": "Online booking is compulsory for these rooms.",
              "options": [
                "booked online",
                "paid for in cash",
                "vacated after 8 pm"
              ],
              "notes": "“Erforderlich” means necessary. “Online” explains how to book."
            },
            "ar": {
              "prompt": "لاستخدام غرف المجموعات يجب…",
              "why": "الحجز الإلكتروني إلزامي لهذه الغرف.",
              "options": [
                "الحجز عبر الإنترنت",
                "الدفع نقدًا",
                "مغادرة الغرفة بعد الثامنة"
              ],
              "notes": "تعني erforderlich ضروريًا وتوضح online كيفية الحجز."
            }
          },
          "rationales": {
            "de": [
              "",
              "Die Vorschrift verlangt eine Reservierung und nennt keine Barzahlung.",
              "Um 20 Uhr schließt das Zentrum bereits."
            ],
            "fr": [
              "",
              "Le règlement impose une réservation et ne mentionne aucun paiement en espèces.",
              "À 20 h, le centre ferme déjà."
            ],
            "en": [
              "",
              "The rule requires a booking and says nothing about cash.",
              "The centre already closes at 8 pm."
            ],
            "ar": [
              "",
              "تشترط القاعدة الحجز ولا تذكر الدفع نقدًا.",
              "يغلق المركز أصلًا عند الثامنة."
            ]
          }
        },
        {
          "prompt": "Warme Mahlzeiten sind erlaubt ...",
          "options": [
            "überall",
            "nur in Gruppenräumen",
            "nur in der Cafeteria"
          ],
          "answer": 2,
          "why": "Die Hausordnung nennt ausschließlich die Cafeteria.",
          "id": "p5q3",
          "kind": "choice",
          "notes": "Nur schränkt den erlaubten Ort ein.",
          "evidence": "Getränke in verschließbaren Flaschen sind erlaubt; warme Mahlzeiten dürfen nur in der Cafeteria gegessen werden.",
          "translations": {
            "fr": {
              "prompt": "Où les repas chauds sont-ils autorisés ?",
              "why": "« Nur » limite les repas chauds à la cafétéria.",
              "options": [
                "partout",
                "uniquement dans les salles de groupe",
                "uniquement à la cafétéria"
              ],
              "notes": "« Nur » limite le lieu autorisé."
            },
            "en": {
              "prompt": "Where are hot meals allowed?",
              "why": "“Nur” limits hot meals to the cafeteria.",
              "options": [
                "everywhere",
                "only in group rooms",
                "only in the cafeteria"
              ],
              "notes": "“Nur” restricts the permitted place."
            },
            "ar": {
              "prompt": "أين يُسمح بالوجبات الساخنة؟",
              "why": "تحصر nur الوجبات الساخنة في المقصف.",
              "options": [
                "في كل مكان",
                "في غرف المجموعات فقط",
                "في المقصف فقط"
              ],
              "notes": "تحصر nur المكان المسموح به."
            }
          },
          "rationales": {
            "de": [
              "Überall widerspricht dem einschränkenden Wort nur.",
              "Gruppenräume dienen der Gruppenarbeit; Essen ist nur in der Cafeteria erlaubt.",
              ""
            ],
            "fr": [
              "Partout contredit la restriction « uniquement ».",
              "Les salles de groupe servent au travail, la cafétéria aux repas chauds.",
              ""
            ],
            "en": [
              "Everywhere conflicts with the restriction “only”.",
              "Group rooms are for work; the cafeteria is for hot meals.",
              ""
            ],
            "ar": [
              "في كل مكان تناقض التقييد بكلمة فقط.",
              "غرف المجموعات للعمل والمقصف للوجبات الساخنة.",
              ""
            ]
          }
        },
        {
          "prompt": "Wann muss ein Tablet spätestens zurückgegeben werden?",
          "options": [
            "Um 19:45 Uhr",
            "Um 20:15 Uhr",
            "Am nächsten Tag"
          ],
          "answer": 0,
          "why": "15 Minuten vor 20 Uhr ist 19:45 Uhr.",
          "id": "p5q4",
          "kind": "choice",
          "notes": "Spätestens ist die letzte mögliche Zeit: 20 Uhr minus 15 Minuten.",
          "evidence": "Ausgeliehene Tablets müssen spätestens 15 Minuten vor Schließung an der Information abgegeben werden.",
          "translations": {
            "fr": {
              "prompt": "Au plus tard, quand faut-il rendre une tablette ?",
              "why": "La fermeture est à 20 h. Quinze minutes plus tôt donne 19 h 45.",
              "options": [
                "À 19 h 45",
                "À 20 h 15",
                "Le lendemain"
              ],
              "notes": "« Spätestens » désigne l’heure limite. On soustrait 15 minutes à 20 h."
            },
            "en": {
              "prompt": "What is the latest time for returning a tablet?",
              "why": "Closing time is 8 pm. Fifteen minutes earlier is 7:45 pm.",
              "options": [
                "At 7:45 pm",
                "At 8:15 pm",
                "The next day"
              ],
              "notes": "“Spätestens” marks the deadline. Subtract 15 minutes from 8 pm."
            },
            "ar": {
              "prompt": "ما آخر موعد لإعادة الجهاز اللوحي؟",
              "why": "يغلق المركز الساعة الثامنة. قبلها بربع ساعة يعني 19:45.",
              "options": [
                "الساعة 19:45",
                "الساعة 20:15",
                "في اليوم التالي"
              ],
              "notes": "تحدد spätestens آخر موعد. اطرح ربع ساعة من الثامنة مساءً."
            }
          },
          "rationales": {
            "de": [
              "",
              "20:15 liegt nach der Schließung, gefordert ist davor.",
              "Die Frist endet am selben Abend."
            ],
            "fr": [
              "",
              "20 h 15 se situe après la fermeture, alors qu’il faut rendre avant.",
              "L’échéance tombe le soir même."
            ],
            "en": [
              "",
              "8:15 pm is after closing; the deadline is before closing.",
              "The deadline is that same evening."
            ],
            "ar": [
              "",
              "20:15 بعد الإغلاق والمطلوب قبل الإغلاق.",
              "ينتهي الأجل مساء اليوم نفسه."
            ]
          }
        }
      ],
      "translations": {
        "fr": {
          "instruction": "Lisez le règlement et choisissez a, b ou c.",
          "texts": [
            "Le centre d’apprentissage ouvre du lundi au samedi de 8 h à 20 h. Les salles de groupe se réservent obligatoirement en ligne. Le calme est de rigueur dans les espaces de travail individuel. Les boissons sont autorisées en bouteilles refermables. Les repas chauds se prennent uniquement à la cafétéria. Les tablettes empruntées doivent être rendues à l’accueil au plus tard quinze minutes avant la fermeture. En cas de perte de sa carte, il faut s’adresser directement à l’accueil."
          ],
          "titles": [
            "Règlement du centre d’apprentissage"
          ]
        },
        "en": {
          "instruction": "Read the rules and choose a, b or c.",
          "texts": [
            "The learning centre is open Monday to Saturday from 8 am to 8 pm. Group rooms require an online booking. Individual work areas must be quiet. Drinks in resealable bottles are allowed. Hot meals may only be eaten in the cafeteria. Borrowed tablets must be returned to the information desk at least fifteen minutes before closing. If you lose your ID, report it directly to the information desk."
          ],
          "titles": [
            "Learning centre rules"
          ]
        },
        "ar": {
          "instruction": "اقرأ النظام الداخلي واختر a أو b أو c.",
          "texts": [
            "يفتح مركز التعلم من الاثنين إلى السبت من الثامنة صباحًا حتى الثامنة مساءً. تتطلب غرف المجموعات حجزًا إلكترونيًا. يجب التزام الهدوء في أماكن العمل الفردي. يُسمح بالمشروبات في زجاجات قابلة للإغلاق، وتؤكل الوجبات الساخنة في المقصف فقط. يجب إعادة الأجهزة اللوحية المستعارة إلى الاستعلامات قبل الإغلاق بربع ساعة على الأقل. ومن فقد بطاقته يراجع الاستعلامات مباشرة."
          ],
          "titles": [
            "النظام الداخلي لمركز التعلم"
          ]
        }
      }
    }
  ],
  "precision": 0
}$seed$::jsonb)
on conflict(model,revision) do nothing;

commit;
