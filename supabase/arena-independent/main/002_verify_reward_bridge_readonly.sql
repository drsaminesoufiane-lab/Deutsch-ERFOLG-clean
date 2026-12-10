-- READ ONLY. Run in the primary project only after 001_arena_reward_bridge.sql
-- has been separately approved and installed. This script performs no writes.
do $verify$
declare xp_definition text; wallet_definition text; award_sig regprocedure; context_sig regprocedure; live_context_sig regprocedure;
begin
  award_sig := to_regprocedure('public.de_arena_reward_apply_v1(text,uuid,uuid,text,text,integer,integer,text)');
  context_sig := to_regprocedure('public.de_arena_context_v1(uuid)');
  live_context_sig := to_regprocedure('public.de_arena_context_live_v1(uuid,uuid)');
  if award_sig is null or context_sig is null or live_context_sig is null then raise exception 'bridge function missing'; end if;
  if not (select prosecdef from pg_catalog.pg_proc where oid=award_sig) then raise exception 'reward bridge must be SECURITY DEFINER'; end if;
  if not (select prosecdef from pg_catalog.pg_proc where oid=context_sig) then raise exception 'context bridge must be SECURITY DEFINER'; end if;
  if not (select prosecdef from pg_catalog.pg_proc where oid=live_context_sig) then raise exception 'live context bridge must be SECURITY DEFINER'; end if;
  if has_function_privilege('anon',award_sig,'execute') or has_function_privilege('authenticated',award_sig,'execute') then raise exception 'browser role can execute reward bridge'; end if;
  if has_function_privilege('anon',context_sig,'execute') or has_function_privilege('authenticated',context_sig,'execute') then raise exception 'browser role can execute context bridge'; end if;
  if has_function_privilege('anon',live_context_sig,'execute') or has_function_privilege('authenticated',live_context_sig,'execute') then raise exception 'browser role can execute live context bridge'; end if;
  if not has_function_privilege('service_role',award_sig,'execute') or not has_function_privilege('service_role',context_sig,'execute') or not has_function_privilege('service_role',live_context_sig,'execute') then raise exception 'service role cannot execute bridge'; end if;
  if exists (select 1 from pg_catalog.pg_proc where oid in (award_sig,context_sig,live_context_sig) and not coalesce(proconfig @> array['search_path=""'],false)) then
    raise exception 'bridge search_path must be empty';
  end if;
  if not exists (
    select 1 from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public' and c.relname='de_arena_bridge_receipts_v1' and c.relrowsecurity and c.relforcerowsecurity
  ) then raise exception 'bridge receipt table must have forced RLS'; end if;
  if has_table_privilege('anon','public.de_arena_bridge_receipts_v1','select') or has_table_privilege('authenticated','public.de_arena_bridge_receipts_v1','select') then
    raise exception 'browser role can read bridge receipts';
  end if;
  if not exists (select 1 from pg_catalog.pg_constraint where conrelid='public.de_arena_bridge_receipts_v1'::regclass and contype='p')
     or not exists (select 1 from pg_catalog.pg_constraint where conrelid='public.de_arena_bridge_receipts_v1'::regclass and contype='u' and pg_get_constraintdef(oid) like '%source, game_id, student_id%') then
    raise exception 'bridge receipt idempotency constraints missing';
  end if;
  if exists (select 1 from pg_catalog.pg_constraint where conrelid='public.de_arena_rewards_v74'::regclass and conname='de_arena_rewards_v74_match_id_fkey') then
    raise exception 'Arena match FK still present; transfer-compatible bridge not installed';
  end if;
  if not exists (select 1 from public.de_arena_bridge_rollback_artifacts_v1 where object_key='de_arena_rewards_v74_match_id_fkey') then
    raise exception 'exact original FK rollback artifact missing';
  end if;
  if to_regprocedure('public.de_xp_reward_events_v72(uuid)') is null then raise exception 'canonical XP event function missing'; end if;
  xp_definition := pg_get_functiondef('public.de_xp_reward_events_v72(uuid)'::regprocedure);
  if position('de_arena_rewards_v74' in xp_definition)=0 or position('de_arena_reward_receipts_v844' in xp_definition)=0 then
    raise exception 'canonical XP stream no longer includes both Arena receipt sources';
  end if;
  if to_regprocedure('public.de_coin_wallet_v59(uuid)') is null then raise exception 'canonical DE Coin wallet function missing'; end if;
  wallet_definition := pg_get_functiondef('public.de_coin_wallet_v59(uuid)'::regprocedure);
  if position('de_coin_lots_v59' in wallet_definition)=0 then raise exception 'canonical wallet no longer reads DE Coin lots'; end if;
  if not exists (select 1 from pg_catalog.pg_attribute where attrelid='public.de_coin_lots_v59'::regclass and attname='kind' and not attisdropped) then raise exception 'DE Coin lot kind column missing'; end if;
  if exists (
    select 1 from pg_catalog.pg_constraint c
    where c.conrelid='public.de_coin_lots_v59'::regclass and c.contype='c'
      and position('kind' in lower(pg_get_constraintdef(c.oid)))>0
      and position('kind = any' in lower(pg_get_constraintdef(c.oid)))>0
      and position('adjustment' in lower(pg_get_constraintdef(c.oid)))=0
  ) then raise exception 'DE Coin kind constraint excludes adjustment'; end if;
end
$verify$;

select
  (select count(*) from public.de_arena_bridge_receipts_v1) as canonical_bridge_receipts,
  (select count(*) from public.de_arena_rewards_v74) as duel_xp_receipts,
  (select count(*) from public.de_arena_reward_receipts_v844) as other_arena_xp_receipts,
  (select count(*) from public.de_coin_lots_v59 where kind='adjustment' and message like 'Deutsch Arena · %') as arena_coin_lots;
