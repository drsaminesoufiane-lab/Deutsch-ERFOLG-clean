-- Run separately against the current primary and the DE Arena project.
-- Read-only gate: every active_game and pending_reward count must be zero before differential sync.
select 'active_game' as category, 'duel' as object, state, count(*)::bigint as rows
from public.de_arena_matches_v74
where state in ('queue','invited','accepted','question','review')
group by state
union all
select 'active_game','battle',state,count(*)::bigint
from public.de_battle_rooms_v83
where state in ('lobby','question','review')
group by state
union all
select 'active_game','solo',state,count(*)::bigint
from public.de_solo_runs_v843
where state='playing'
group by state
union all
select 'active_game','championship_tournament',status,count(*)::bigint
from public.de_champ_tournaments_v846
where status='running'
group by status
union all
select 'active_game','campus_event','running',count(*)::bigint
from public.de_campus_events_v847
where not cancelled and starts_at <= clock_timestamp()
  and starts_at + interval '200 seconds' > clock_timestamp()
having count(*) > 0
order by category,object,state;

-- The current Arena question relation has no published column; all rows are catalog rows.
select level, count(*)::bigint as question_rows
from public.de_arena_questions_v74
group by level
order by level;

-- Run on DE Arena only (the primary bridge does not require this outbox relation).
select status,count(*)::bigint as rows
from public.de_arena_reward_outbox_v1
where status in ('pending','failed','processing')
group by status
order by status;

-- PostgreSQL counters are cumulative since stats_reset; pair this with the same dashboard window.
select current_database() as database_name,
       current_setting('server_version') as postgres_version,
       pg_database_size(current_database()) as database_bytes,
       (select count(*) from pg_stat_activity where datname=current_database()) as connections_now,
       (select setting::integer from pg_settings where name='max_connections') as max_connections,
       stats_reset, xact_commit, xact_rollback, blks_hit, blks_read,
       tup_returned, tup_fetched, temp_bytes
from pg_stat_database
where datname=current_database();
