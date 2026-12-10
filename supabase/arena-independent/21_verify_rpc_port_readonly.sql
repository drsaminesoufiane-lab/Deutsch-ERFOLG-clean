-- READ ONLY. Run immediately after 21_arena_rpc_port.sql in DE Arena.
WITH expected(name) AS (VALUES
 ('de_arena_award_v74'),('de_coin_tier_v59'),('de_arena_identity_v1'),('de_arena_blocked_v75'),('de_arena_grade_v75'),('de_arena_sanction_status_v75'),('de_arena_tick_v74'),('de_arena_v76'),('de_arena_v75'),('de_arena_inbox_v79'),('de_arena_rematch_v791'),('de_arena_event_notices_v848'),('de_battle_tick_v83'),('de_battle_v83'),('de_campus_battle_v847'),('de_campus_league_v853'),('de_champ_play_v846'),('de_champ_rank_v846'),('de_champ_v845'),('de_hall_v851'),('de_rank_v852'),('de_seasons_v854'),('de_solo_v843'),('de_arena_claim_v844'),('de_finale_claim_v849')
)
SELECT e.name AS expected_routine, p.oid::regprocedure AS installed_signature,
       CASE WHEN p.oid IS NULL THEN 'MISSING' ELSE 'OK' END AS status,
       CASE WHEN p.oid IS NULL THEN NULL ELSE has_function_privilege('anon',p.oid,'EXECUTE') END AS anon_can_execute,
       CASE WHEN p.oid IS NULL THEN NULL ELSE has_function_privilege('authenticated',p.oid,'EXECUTE') END AS authenticated_can_execute,
       CASE WHEN p.oid IS NULL THEN NULL ELSE has_function_privilege('service_role',p.oid,'EXECUTE') END AS service_role_can_execute,
       p.prosecdef AS security_definer
FROM expected e LEFT JOIN pg_proc p ON p.proname=e.name AND p.pronamespace=(SELECT oid FROM pg_namespace WHERE nspname='public')
ORDER BY e.name;
