-- READ ONLY. Run after 003_rollback_reward_bridge.sql.
do $verify$
declare saved record; award_sig regprocedure; context_sig regprocedure; live_context_sig regprocedure;
begin
  if to_regclass('public.de_arena_bridge_rollback_artifacts_v1') is null then raise exception 'rollback artifacts missing'; end if;
  select * into saved from public.de_arena_bridge_rollback_artifacts_v1 where object_key='de_arena_rewards_v74_match_id_fkey';
  if not found then raise exception 'rollback artifact row missing'; end if;
  award_sig:=to_regprocedure('public.de_arena_reward_apply_v1(text,uuid,uuid,text,text,integer,integer,text)');
  context_sig:=to_regprocedure('public.de_arena_context_v1(uuid)');
  live_context_sig:=to_regprocedure('public.de_arena_context_live_v1(uuid,uuid)');
  if award_sig is null or context_sig is null or live_context_sig is null then raise exception 'bridge audit function missing'; end if;
  if has_function_privilege('service_role',award_sig,'execute') or has_function_privilege('service_role',context_sig,'execute') or has_function_privilege('service_role',live_context_sig,'execute') then raise exception 'bridge still executable by service_role'; end if;
  if saved.constraint_name='__none__' then
    if exists(select 1 from pg_catalog.pg_constraint where conrelid='public.de_arena_rewards_v74'::regclass and conname='de_arena_rewards_v74_match_id_fkey') then raise exception 'unexpected FK after rollback'; end if;
  elsif not exists(select 1 from pg_catalog.pg_constraint where conrelid='public.de_arena_rewards_v74'::regclass and conname=saved.constraint_name) then
    raise exception 'original match FK was not restored';
  end if;
end
$verify$;

select
  (select count(*) from public.de_arena_bridge_receipts_v1) as preserved_bridge_receipts,
  (select count(*) from public.de_arena_rewards_v74) as preserved_duel_xp_receipts,
  (select count(*) from public.de_arena_reward_receipts_v844) as preserved_non_duel_xp_receipts,
  (select count(*) from public.de_coin_lots_v59 where kind='adjustment' and message like 'Deutsch Arena · %') as preserved_arena_coin_lots;
