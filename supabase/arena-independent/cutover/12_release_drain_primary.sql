-- Rollback/release only. Run on the primary if cutover is cancelled or after old backend resumes.
begin;
select pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('de-arena-cutover-v1',0));
update public.de_arena_cutover_control_v1
set pause_new_games=false,drain_started_at=null,changed_at=clock_timestamp(),changed_by=current_user
where singleton;
commit;
