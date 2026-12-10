-- Install only in the primary project after reviewing this migration.
-- It retains one canonical XP stream and one DE Coin wallet. No Arena game tables are copied here.
begin;
-- Guard the shared XP/rank dependencies. These existing routines stay untouched in the primary project.
do $preflight$
begin
 if to_regclass('public.de_arena_rewards_v74') is null then raise exception 'Required primary relation missing: de_arena_rewards_v74'; end if;
 if to_regclass('public.de_arena_reward_receipts_v844') is null then raise exception 'Required primary relation missing: de_arena_reward_receipts_v844'; end if;
 if to_regclass('public.de_coin_lots_v59') is null then raise exception 'Required primary relation missing: de_coin_lots_v59'; end if;
 if to_regclass('public.profiles') is null then raise exception 'Required primary relation missing: profiles'; end if;
 if to_regclass('auth.sessions') is null then raise exception 'Required primary relation missing: auth.sessions'; end if;
 if to_regprocedure('public.de_rewards_ranks_v73()') is null then raise exception 'Required primary dependency missing: de_rewards_ranks_v73()'; end if;
 if to_regprocedure('public.de_xp_series_events_v62(uuid)') is null then raise exception 'Required primary dependency missing: de_xp_series_events_v62(uuid)'; end if;
 if to_regprocedure('public.grundlagen_daily_successes()') is null then raise exception 'Required primary dependency missing: grundlagen_daily_successes()'; end if;
end;
$preflight$;

-- Preserve the exact original FK definition before detaching XP receipts from
-- the Arena match table. This makes a later rollback deterministic and reviewable.
create table if not exists public.de_arena_bridge_rollback_artifacts_v1 (
  object_key text primary key,
  constraint_name text not null,
  definition text not null,
  was_validated boolean not null,
  captured_at timestamptz not null default clock_timestamp()
);
revoke all on public.de_arena_bridge_rollback_artifacts_v1 from public,anon,authenticated;
grant select,insert,update,delete on public.de_arena_bridge_rollback_artifacts_v1 to service_role;
insert into public.de_arena_bridge_rollback_artifacts_v1(object_key,constraint_name,definition,was_validated)
select 'de_arena_rewards_v74_match_id_fkey',c.conname,pg_get_constraintdef(c.oid,true),c.convalidated
from pg_catalog.pg_constraint c
where c.conrelid='public.de_arena_rewards_v74'::regclass
  and c.conname='de_arena_rewards_v74_match_id_fkey'
on conflict(object_key) do nothing;
insert into public.de_arena_bridge_rollback_artifacts_v1(object_key,constraint_name,definition,was_validated)
select 'de_arena_rewards_v74_match_id_fkey','__none__','',true
where not exists (
  select 1 from pg_catalog.pg_constraint c
  where c.conrelid='public.de_arena_rewards_v74'::regclass
    and c.conname='de_arena_rewards_v74_match_id_fkey'
)
on conflict(object_key) do nothing;
alter table public.de_arena_rewards_v74 drop constraint if exists de_arena_rewards_v74_match_id_fkey;

-- Transfer-only import for the source identity column during initial copy/rollback.
create or replace function public.de_arena_transfer_sanction_logs_v1(p_rows jsonb)
returns integer language plpgsql security definer set search_path='' as $function$
declare n integer;
begin
 if auth.role() IS DISTINCT FROM 'service_role' then raise exception 'arena_transfer_forbidden' using errcode='42501'; end if;
 if coalesce(jsonb_typeof(p_rows),'')<>'array' or jsonb_array_length(p_rows)>250 then raise exception 'arena_transfer_forbidden' using errcode='42501'; end if;
 insert into public.de_arena_sanction_log_v75(id,student_id,match_id,action,at,actor,reason) overriding system value
 select x.id,x.student_id,x.match_id,x.action,x.at,x.actor,x.reason
 from jsonb_to_recordset(p_rows) as x(id bigint,student_id uuid,match_id uuid,action text,at timestamptz,actor uuid,reason text)
 on conflict(id) do update set student_id=excluded.student_id,match_id=excluded.match_id,action=excluded.action,at=excluded.at,actor=excluded.actor,reason=excluded.reason;
 get diagnostics n=row_count;
 perform setval(pg_get_serial_sequence('public.de_arena_sanction_log_v75','id')::regclass,coalesce((select max(id) from public.de_arena_sanction_log_v75),1),exists(select 1 from public.de_arena_sanction_log_v75));
 return n;
end
$function$;
revoke all on function public.de_arena_transfer_sanction_logs_v1(jsonb) from public,anon,authenticated;
grant execute on function public.de_arena_transfer_sanction_logs_v1(jsonb) to service_role;
create table if not exists public.de_arena_bridge_receipts_v1 (
  award_key text primary key,
  source text not null check(source in ('duel','solo','battle','championship','campus')),
  game_id uuid not null,
  student_id uuid not null references auth.users(id) on delete cascade,
  mode text not null,
  level text not null check(level in ('A1','A2','B1','B2')),
  outcome text,
  earned_at timestamptz not null default clock_timestamp(),
  xp integer not null check(xp>=0),
  coins integer not null check(coins>=0),
  unique(source,game_id,student_id)
);
alter table public.de_arena_bridge_receipts_v1 enable row level security;
alter table public.de_arena_bridge_receipts_v1 force row level security;
revoke all on public.de_arena_bridge_receipts_v1 from public,anon,authenticated;
grant select,insert,update,delete on public.de_arena_bridge_receipts_v1 to service_role;
create or replace function public.de_arena_context_v1(p_user uuid)
returns jsonb language plpgsql security definer set search_path='' as $function$
declare p public.profiles%rowtype; l record; r record; c record; tier text; badge text;
begin
 if auth.role() IS DISTINCT FROM 'service_role' or p_user is null then raise exception 'arena_context_forbidden' using errcode='42501'; end if;
 select * into p from public.profiles where id=p_user;
 if not found then return null; end if;
 tier:=public.de_coin_tier_v59(p_user);
 if tier is null then return null; end if;
 select pseudonym,chosen,participating into l from public.league_members where student_id=p_user;
 select avatar into r from public.de_rewards_profile_v73 where user_id=p_user;
 select coalesce((select rank.reward_key from public.de_rewards_ranks_v73() rank join public.de_rewards_earned_v73 earned on earned.user_id=p_user and earned.reward_key=rank.reward_key order by rank.threshold desc limit 1),'') into badge;
 select s.school_id,sc.name,sc.active into c from public.campus_students s join public.campus_schools sc on sc.id=s.school_id where s.user_id=p_user and s.active and sc.active order by s.school_id limit 1;
 return jsonb_build_object('id',p_user,'level',upper(coalesce(p.level::text,'A1')),'role',p.role,'is_pro',p.is_pro,'pro_until',p.pro_until,'tier',tier,'pseudonym',l.pseudonym,'chosen',coalesce(l.chosen,false),'participating',coalesce(l.participating,false),'campus_school_id',c.school_id,'campus_school_name',c.name,'campus_school_active',coalesce(c.active,false),'avatar',coalesce(r.avatar,'student'),'reward_badge',badge);
end
$function$;
revoke all on function public.de_arena_context_v1(uuid) from public,anon,authenticated;
grant execute on function public.de_arena_context_v1(uuid) to service_role;

-- Sensitive Arena mutations must check the current primary session and access tier.
-- Routine polling continues to use the short-lived cached Arena context.
create or replace function public.de_arena_context_live_v1(p_user uuid,p_session_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $function$
begin
 if auth.role() is distinct from 'service_role' or p_user is null or p_session_id is null then raise exception 'arena_context_forbidden' using errcode='42501'; end if;
 if not exists(select 1 from auth.sessions s where s.id=p_session_id and s.user_id=p_user) then return null; end if;
 return public.de_arena_context_v1(p_user);
end
$function$;
revoke all on function public.de_arena_context_live_v1(uuid,uuid) from public,anon,authenticated;
grant execute on function public.de_arena_context_live_v1(uuid,uuid) to service_role;

create or replace function public.de_arena_reward_apply_v1(
 p_source text,p_game uuid,p_user uuid,p_mode text,p_level text,p_xp integer,p_coins integer,p_outcome text default null
) returns jsonb language plpgsql security definer set search_path='' as $function$
declare tier text; profile_level text; t timestamptz:=clock_timestamp(); d date; x integer; c integer; ux bigint:=0; uc bigint:=0; existing public.de_arena_bridge_receipts_v1%rowtype; key text;
begin
 if auth.role() IS DISTINCT FROM 'service_role' or p_source is null or p_user is null or p_game is null or p_source not in ('duel','solo','battle','championship','campus') or p_level not in ('A1','A2','B1','B2') or coalesce(p_xp,-1)<0 or coalesce(p_coins,-1)<0 then raise exception 'arena_bridge_forbidden' using errcode='42501'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('de-coin-v59:'||p_user::text,0));
 key:='de-arena:v1:'||p_source||':'||p_game::text||':'||p_user::text;
 select * into existing from public.de_arena_bridge_receipts_v1 where award_key=key or (source=p_source and game_id=p_game and student_id=p_user);
 if found then return jsonb_build_object('xp',existing.xp,'coins',existing.coins,'fresh',false,'outcome',existing.outcome); end if;
 if p_source='duel' then
  select match_id,student_id,earned_at,xp,coins into existing.game_id,existing.student_id,existing.earned_at,existing.xp,existing.coins from public.de_arena_rewards_v74 where match_id=p_game and student_id=p_user;
  if found then return jsonb_build_object('xp',existing.xp,'coins',existing.coins,'fresh',false); end if;
 else
  select source,game_id,student_id,mode,level,earned_at,xp,coins into existing.source,existing.game_id,existing.student_id,existing.mode,existing.level,existing.earned_at,existing.xp,existing.coins from public.de_arena_reward_receipts_v844 where source=p_source and game_id=p_game and student_id=p_user;
  if found then return jsonb_build_object('xp',existing.xp,'coins',existing.coins,'fresh',false); end if;
 end if;
 tier:=public.de_coin_tier_v59(p_user);
 if tier is null then raise exception 'account_not_allowed'; end if;
 select upper(level::text) into profile_level from public.profiles where id=p_user;
 if profile_level is null or array_position(array['A1','A2','B1','B2'],profile_level)<array_position(array['A1','A2','B1','B2'],p_level) then p_xp:=0;p_coins:=0; end if;
 d:=(t at time zone 'Africa/Casablanca')::date;
 if p_source='duel' then
  select coalesce(sum(xp),0),coalesce(sum(coins),0) into ux,uc from public.de_arena_rewards_v74 where student_id=p_user and (earned_at at time zone 'Africa/Casablanca')::date=d;
  x:=greatest(0,least(p_xp,60-ux)); c:=greatest(0,least(p_coins,15-uc));
  insert into public.de_arena_rewards_v74(match_id,student_id,earned_at,xp,coins) values(p_game,p_user,t,x,c);
 else
  select coalesce(sum(xp),0),coalesce(sum(coins),0) into ux,uc from public.de_arena_reward_receipts_v844 where student_id=p_user and reward_day=d;
  x:=greatest(0,least(p_xp,100-ux)); c:=greatest(0,least(p_coins,20-uc));
  if tier='admin' then c:=0; end if;
  insert into public.de_arena_reward_receipts_v844(source,game_id,student_id,mode,level,earned_at,reward_day,xp,coins) values(p_source,p_game,p_user,coalesce(p_mode,p_source),p_level,t,d,x,c);
 end if;
 if c>0 then
  insert into public.de_coin_lots_v59(user_id,kind,amount,remaining,period_key,message) values(p_user,'adjustment',c,c,key,'Deutsch Arena · '||p_source) on conflict(user_id,kind,period_key) do nothing;
  if not found then c:=0; end if;
 end if;
 insert into public.de_arena_bridge_receipts_v1(award_key,source,game_id,student_id,mode,level,outcome,earned_at,xp,coins) values(key,p_source,p_game,p_user,coalesce(p_mode,p_source),p_level,p_outcome,t,x,c);
 return jsonb_build_object('xp',x,'coins',c,'fresh',true,'outcome',p_outcome);
end
$function$;
revoke all on function public.de_arena_reward_apply_v1(text,uuid,uuid,text,text,integer,integer,text) from public,anon,authenticated;
grant execute on function public.de_arena_reward_apply_v1(text,uuid,uuid,text,text,integer,integer,text) to service_role;
commit;
