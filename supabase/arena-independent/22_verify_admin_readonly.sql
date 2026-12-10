-- READ ONLY. Run immediately after 22_admin_and_grants.sql in DE Arena.
SELECT p.oid::regprocedure AS routine,
       has_function_privilege('anon',p.oid,'EXECUTE') AS anon_can_execute,
       has_function_privilege('authenticated',p.oid,'EXECUTE') AS authenticated_can_execute,
       has_function_privilege('service_role',p.oid,'EXECUTE') AS service_role_can_execute,
       p.prosecdef AS security_definer
FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
WHERE n.nspname='public' AND p.proname IN ('de_arena_admin_v75','de_arena_transfer_sanction_logs_v1')
ORDER BY p.proname;
