-- READ ONLY. Run in DE Arena before any installation. Any returned row requires review.
WITH expected_relations(name) AS (VALUES
 ('de_arena_school_refs'),('de_arena_player_context_v1'),('de_arena_rewards_v74'),('de_arena_reward_receipts_v844'),('de_arena_reward_config_v844'),('de_finale_config_v849'),('de_arena_reward_outbox_v1'),
 ('de_arena_matches_v74'),('de_arena_questions_v74'),('de_arena_answers_v74'),('de_arena_sanctions_v75'),('de_arena_sanction_log_v75'),('de_battle_rooms_v83'),('de_battle_players_v83'),('de_battle_answers_v83'),
 ('de_champ_events_v845'),('de_champ_entries_v845'),('de_champ_tournaments_v846'),('de_champ_players_v846'),('de_champ_questions_v846'),('de_champ_answers_v846'),('de_campus_events_v847'),('de_campus_entries_v847'),('de_campus_answers_v847'),('de_solo_daily_v843'),('de_solo_runs_v843'),
 ('profiles'),('league_members'),('campus_students'),('campus_schools'),('de_rewards_profile_v73'),('de_hall_results_v851')
), expected_routines(name) AS (VALUES
 ('de_arena_tier_v1'),('de_arena_record_abandon_v75'),('de_arena_gateway_v1'),('de_arena_award_v74'),('de_coin_tier_v59'),('de_arena_identity_v1'),('de_arena_blocked_v75'),('de_arena_grade_v75'),('de_arena_sanction_status_v75'),('de_arena_tick_v74'),('de_arena_v76'),('de_arena_v75'),('de_arena_inbox_v79'),('de_arena_rematch_v791'),('de_arena_event_notices_v848'),('de_battle_tick_v83'),('de_battle_v83'),('de_campus_battle_v847'),('de_campus_league_v853'),('de_champ_play_v846'),('de_champ_rank_v846'),('de_champ_v845'),('de_hall_v851'),('de_rank_v852'),('de_seasons_v854'),('de_solo_v843'),('de_arena_claim_v844'),('de_finale_claim_v849'),('de_arena_transfer_sanction_logs_v1'),('de_arena_admin_v75')
)
SELECT 'relation/view' AS object_type,e.name AS object_name,c.relkind AS existing_kind,pg_get_userbyid(c.relowner) AS owner
FROM expected_relations e JOIN pg_namespace n ON n.nspname='public' JOIN pg_class c ON c.relnamespace=n.oid AND c.relname=e.name
UNION ALL
SELECT 'routine',e.name,NULL,NULL
FROM expected_routines e
WHERE EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.proname=e.name)
ORDER BY 1,2;

-- Details for any relation/view collision above.
WITH expected(name) AS (SELECT unnest(ARRAY[
 'de_arena_school_refs','de_arena_player_context_v1','de_arena_rewards_v74','de_arena_reward_receipts_v844','de_arena_reward_config_v844','de_finale_config_v849','de_arena_reward_outbox_v1',
 'de_arena_matches_v74','de_arena_questions_v74','de_arena_answers_v74','de_arena_sanctions_v75','de_arena_sanction_log_v75','de_battle_rooms_v83','de_battle_players_v83','de_battle_answers_v83',
 'de_champ_events_v845','de_champ_entries_v845','de_champ_tournaments_v846','de_champ_players_v846','de_champ_questions_v846','de_champ_answers_v846','de_campus_events_v847','de_campus_entries_v847','de_campus_answers_v847','de_solo_daily_v843','de_solo_runs_v843',
 'profiles','league_members','campus_students','campus_schools','de_rewards_profile_v73','de_hall_results_v851'
]))
SELECT c.relname,c.relkind,pg_get_userbyid(c.relowner) AS owner,CASE WHEN c.relkind IN ('v','m') THEN pg_get_viewdef(c.oid,true) END AS view_definition
FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace JOIN expected e ON e.name=c.relname
WHERE n.nspname='public' ORDER BY c.relname;

-- Same-name routines require signature/definition review before replacement.
WITH expected(name) AS (SELECT unnest(ARRAY[
 'de_arena_tier_v1','de_arena_record_abandon_v75','de_arena_gateway_v1','de_arena_award_v74','de_coin_tier_v59','de_arena_identity_v1','de_arena_blocked_v75','de_arena_grade_v75','de_arena_sanction_status_v75','de_arena_tick_v74','de_arena_v76','de_arena_v75','de_arena_inbox_v79','de_arena_rematch_v791','de_arena_event_notices_v848','de_battle_tick_v83','de_battle_v83','de_campus_battle_v847','de_campus_league_v853','de_champ_play_v846','de_champ_rank_v846','de_champ_v845','de_hall_v851','de_rank_v852','de_seasons_v854','de_solo_v843','de_arena_claim_v844','de_finale_claim_v849','de_arena_transfer_sanction_logs_v1','de_arena_admin_v75'
]))
SELECT p.proname,p.oid::regprocedure AS signature,p.prosecdef,p.proconfig,pg_get_userbyid(p.proowner) AS owner
FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace JOIN expected e ON e.name=p.proname
WHERE n.nspname='public' ORDER BY p.proname,p.oid::regprocedure::text;
