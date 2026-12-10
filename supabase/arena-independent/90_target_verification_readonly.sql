-- READ ONLY. Run after any separately approved installation.
-- Arena game relations are installed under public in the isolated project.
WITH arena_tables(name) AS (VALUES
 ('de_arena_matches_v74'),('de_arena_questions_v74'),('de_arena_answers_v74'),('de_arena_sanctions_v75'),('de_arena_sanction_log_v75'),
 ('de_battle_rooms_v83'),('de_battle_players_v83'),('de_battle_answers_v83'),
 ('de_champ_events_v845'),('de_champ_entries_v845'),('de_champ_tournaments_v846'),('de_champ_players_v846'),('de_champ_questions_v846'),('de_champ_answers_v846'),
 ('de_campus_events_v847'),('de_campus_entries_v847'),('de_campus_answers_v847'),('de_solo_daily_v843'),('de_solo_runs_v843')
)
SELECT n.nspname,c.relname,c.relrowsecurity,c.relforcerowsecurity
FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace JOIN arena_tables a ON a.name=c.relname
WHERE n.nspname='public' AND c.relkind IN ('r','p') ORDER BY c.relname;

WITH arena_tables(name) AS (VALUES
 ('de_arena_matches_v74'),('de_arena_questions_v74'),('de_arena_answers_v74'),('de_arena_sanctions_v75'),('de_arena_sanction_log_v75'),
 ('de_battle_rooms_v83'),('de_battle_players_v83'),('de_battle_answers_v83'),
 ('de_champ_events_v845'),('de_champ_entries_v845'),('de_champ_tournaments_v846'),('de_champ_players_v846'),('de_champ_questions_v846'),('de_champ_answers_v846'),
 ('de_campus_events_v847'),('de_campus_entries_v847'),('de_campus_answers_v847'),('de_solo_daily_v843'),('de_solo_runs_v843')
)
SELECT table_schema,table_name,grantee,privilege_type
FROM information_schema.role_table_grants g JOIN arena_tables a ON a.name=g.table_name
WHERE table_schema='public' ORDER BY table_name,grantee,privilege_type;

WITH arena_tables(name) AS (VALUES
 ('de_arena_matches_v74'),('de_arena_questions_v74'),('de_arena_answers_v74'),('de_arena_sanctions_v75'),('de_arena_sanction_log_v75'),
 ('de_battle_rooms_v83'),('de_battle_players_v83'),('de_battle_answers_v83'),
 ('de_champ_events_v845'),('de_champ_entries_v845'),('de_champ_tournaments_v846'),('de_champ_players_v846'),('de_champ_questions_v846'),('de_champ_answers_v846'),
 ('de_campus_events_v847'),('de_campus_entries_v847'),('de_campus_answers_v847'),('de_solo_daily_v843'),('de_solo_runs_v843')
)
SELECT p.schemaname,p.tablename,p.policyname,p.roles,p.cmd,p.qual,p.with_check
FROM pg_policies p JOIN arena_tables a ON a.name=p.tablename
WHERE p.schemaname='public' ORDER BY p.tablename,p.policyname;

WITH arena_tables(name) AS (VALUES
 ('de_arena_matches_v74'),('de_arena_questions_v74'),('de_arena_answers_v74'),('de_arena_sanctions_v75'),('de_arena_sanction_log_v75'),
 ('de_battle_rooms_v83'),('de_battle_players_v83'),('de_battle_answers_v83'),
 ('de_champ_events_v845'),('de_champ_entries_v845'),('de_champ_tournaments_v846'),('de_champ_players_v846'),('de_champ_questions_v846'),('de_champ_answers_v846'),
 ('de_campus_events_v847'),('de_campus_entries_v847'),('de_campus_answers_v847'),('de_solo_daily_v843'),('de_solo_runs_v843')
)
SELECT i.schemaname,i.tablename,i.indexname,i.indexdef
FROM pg_indexes i JOIN arena_tables a ON a.name=i.tablename
WHERE i.schemaname='public' ORDER BY i.tablename,i.indexname;

WITH arena_tables(name) AS (VALUES
 ('de_arena_matches_v74'),('de_arena_questions_v74'),('de_arena_answers_v74'),('de_arena_sanctions_v75'),('de_arena_sanction_log_v75'),
 ('de_battle_rooms_v83'),('de_battle_players_v83'),('de_battle_answers_v83'),
 ('de_champ_events_v845'),('de_champ_entries_v845'),('de_champ_tournaments_v846'),('de_champ_players_v846'),('de_champ_questions_v846'),('de_champ_answers_v846'),
 ('de_campus_events_v847'),('de_campus_entries_v847'),('de_campus_answers_v847'),('de_solo_daily_v843'),('de_solo_runs_v843')
)
SELECT count(*) AS arena_tables FROM pg_tables t JOIN arena_tables a ON a.name=t.tablename WHERE t.schemaname='public';

SELECT count(*) AS security_definer_routines
FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
WHERE n.nspname='public' AND p.prosecdef AND p.proname=ANY(ARRAY[
 'de_arena_gateway_v1','de_arena_v76','de_battle_v83','de_solo_v843','de_campus_battle_v847','de_campus_league_v853',
 'de_champ_v845','de_champ_play_v846','de_hall_v851','de_rank_v852','de_seasons_v854'
]);
