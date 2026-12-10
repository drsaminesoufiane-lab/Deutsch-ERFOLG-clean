-- Install only on the primary project, after the owner disables both Arena
-- routing flags, drains all Arena games, and performs the reviewed reverse
-- sync to restore every referenced match row here. This preserves all XP/coin
-- rows and bridge receipts; it does not drop any table or delete any data.
begin;
do $rollback$
declare saved record; has_orphans boolean;
begin
  if to_regclass('public.de_arena_bridge_rollback_artifacts_v1') is null then raise exception 'rollback artifact table missing'; end if;
  if to_regclass('public.de_arena_rewards_v74') is null or to_regclass('public.de_arena_matches_v74') is null then raise exception 'primary Arena reward/match relation missing'; end if;
  select * into saved from public.de_arena_bridge_rollback_artifacts_v1 where object_key='de_arena_rewards_v74_match_id_fkey';
  if not found then raise exception 'exact original FK definition missing; refusing to guess'; end if;

  revoke all on function public.de_arena_reward_apply_v1(text,uuid,uuid,text,text,integer,integer,text) from public,anon,authenticated,service_role;
  revoke all on function public.de_arena_context_v1(uuid) from public,anon,authenticated,service_role;
  revoke all on function public.de_arena_context_live_v1(uuid,uuid) from public,anon,authenticated,service_role;

  if saved.constraint_name='__none__' then
    if exists(select 1 from pg_catalog.pg_constraint where conrelid='public.de_arena_rewards_v74'::regclass and conname='de_arena_rewards_v74_match_id_fkey') then
      raise exception 'unexpected Arena match FK exists; inspect before rollback';
    end if;
    return;
  end if;

  if exists(select 1 from pg_catalog.pg_constraint where conrelid='public.de_arena_rewards_v74'::regclass and conname=saved.constraint_name) then return; end if;
  select exists(
    select 1 from public.de_arena_rewards_v74 r
    left join public.de_arena_matches_v74 m on m.id=r.match_id
    where m.id is null
  ) into has_orphans;
  if has_orphans then raise exception 'rollback blocked: reverse-sync referenced Arena matches first'; end if;
  execute format('alter table public.de_arena_rewards_v74 add constraint %I %s%s',saved.constraint_name,saved.definition,case when saved.was_validated then '' else ' not valid' end);
end
$rollback$;
commit;
