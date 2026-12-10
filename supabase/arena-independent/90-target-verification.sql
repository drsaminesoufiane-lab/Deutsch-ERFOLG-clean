-- READ ONLY. Run against the NEW Arena project after approved installation.
-- Update the allowlisted routine name pattern only after the final migration bundle is reviewed.

-- Installed objects and RLS state.
SELECT n.nspname AS schema_name, c.relname AS relation_name,
       c.relkind, c.relrowsecurity AS rls_enabled,
       c.relforcerowsecurity AS rls_forced,
       pg_get_userbyid(c.relowner) AS owner
FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname='arena' AND c.relkind IN ('r','p','v','m')
ORDER BY c.relname;

-- Every Arena table must have RLS enabled; investigate any result rows.
SELECT c.oid::regclass AS table_without_rls
FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname='arena' AND c.relkind IN ('r','p') AND NOT c.relrowsecurity
ORDER BY c.relname;

-- Check table grants. Direct client roles should have no table access.
SELECT table_schema, table_name, grantee, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema='arena' AND grantee IN ('anon','authenticated')
ORDER BY table_name, grantee, privilege_type;

-- Enumerate policies and their predicates for human review.
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies WHERE schemaname='arena'
ORDER BY tablename, policyname;

-- Review callable entry points, security-definer setting, search_path, owner and grants.
SELECT p.oid::regprocedure AS signature,
       p.prosecdef AS security_definer,
       p.proconfig,
       pg_get_userbyid(p.proowner) AS owner,
       coalesce(array_to_string(p.proacl,E'\n'), '(default ACL)') AS acl
FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
WHERE n.nspname='arena'
ORDER BY p.proname,p.oid::regprocedure::text;

-- Idempotency objects required before cutover. These are assertions by name only;
-- bind them to the exact reviewed constraint/index names in the final migration.
SELECT schemaname, tablename, indexname, indexdef
FROM pg_indexes
WHERE schemaname='arena' AND (indexname ~* '(idempot|receipt|outbox|event|game|reward)')
ORDER BY tablename,indexname;

-- Non-internal triggers and definitions.
SELECT t.tgrelid::regclass AS relation, t.tgname, t.tgenabled,
       pg_get_triggerdef(t.oid,true) AS definition
FROM pg_trigger t JOIN pg_class c ON c.oid=t.tgrelid
JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname='arena' AND NOT t.tgisinternal
ORDER BY c.relname,t.tgname;
