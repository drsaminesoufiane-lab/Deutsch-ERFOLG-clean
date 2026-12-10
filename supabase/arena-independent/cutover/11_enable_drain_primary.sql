-- Run on the primary only after the approved cutover begins.
-- The exclusive lock waits for any in-flight game creation/start transaction.
begin;
select pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('de-arena-cutover-v1',0));
update public.de_arena_cutover_control_v1
set pause_new_games=true,drain_started_at=clock_timestamp(),changed_at=clock_timestamp(),changed_by=current_user
where singleton;
commit;

-- Then run 01_drain_preflight_readonly.sql on both databases.
-- Do not proceed with the final diff while any active game or pending reward remains.
