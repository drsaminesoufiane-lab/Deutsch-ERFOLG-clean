-- READ ONLY. Run immediately after 10_arena_schema.sql in the DE Arena project.
WITH expected(name,kind) AS (VALUES
 ('de_arena_school_refs','r'),('de_arena_player_context_v1','r'),('de_arena_rewards_v74','r'),('de_arena_reward_receipts_v844','r'),('de_arena_reward_config_v844','r'),('de_finale_config_v849','r'),('de_arena_reward_outbox_v1','r'),
 ('de_arena_matches_v74','r'),('de_arena_questions_v74','r'),('de_arena_answers_v74','r'),('de_arena_sanctions_v75','r'),('de_arena_sanction_log_v75','r'),('de_battle_rooms_v83','r'),('de_battle_players_v83','r'),('de_battle_answers_v83','r'),
 ('de_champ_events_v845','r'),('de_champ_entries_v845','r'),('de_champ_tournaments_v846','r'),('de_champ_players_v846','r'),('de_champ_questions_v846','r'),('de_champ_answers_v846','r'),('de_campus_events_v847','r'),('de_campus_entries_v847','r'),('de_campus_answers_v847','r'),('de_solo_daily_v843','r'),('de_solo_runs_v843','r'),
 ('profiles','v'),('league_members','v'),('campus_students','v'),('campus_schools','v'),('de_rewards_profile_v73','v'),('de_hall_results_v851','v')
)
SELECT e.name AS expected_object, CASE WHEN c.oid IS NULL THEN 'MISSING' WHEN c.relkind=e.kind THEN 'OK' ELSE 'WRONG_KIND' END AS status,
       c.relkind, c.relrowsecurity AS rls_enabled, c.relforcerowsecurity AS rls_forced
FROM expected e LEFT JOIN pg_namespace n ON n.nspname='public' LEFT JOIN pg_class c ON c.relnamespace=n.oid AND c.relname=e.name
ORDER BY e.name;

SELECT extname,extversion FROM pg_extension WHERE extname='pgcrypto';
