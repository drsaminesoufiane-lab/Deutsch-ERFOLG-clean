-- READ ONLY. Run in the Supabase SQL Editor of the current/main project.
-- This file does not create, alter, grant, or delete anything.
-- Save every result set. Function bodies and ACLs are needed to prepare a faithful installer.

-- 1. Relations and columns in public. Use this to identify Arena-owned and shared relations.
SELECT c.oid::regclass AS relation,
       c.relkind,
       pg_get_userbyid(c.relowner) AS owner,
       c.relrowsecurity AS rls_enabled,
       c.relforcerowsecurity AS rls_forced,
       obj_description(c.oid, 'pg_class') AS comment
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' AND c.relkind IN ('r','p','v','m','f')
ORDER BY c.relkind, c.relname;

SELECT table_name, ordinal_position, column_name, data_type, udt_name,
       is_nullable, column_default, character_maximum_length
FROM information_schema.columns
WHERE table_schema = 'public'
ORDER BY table_name, ordinal_position;

-- 2. Views/materialized views and definitions.
SELECT schemaname, viewname, definition FROM pg_views WHERE schemaname='public' ORDER BY viewname;
SELECT schemaname, matviewname, definition FROM pg_matviews WHERE schemaname='public' ORDER BY matviewname;

-- 3. All Arena-related and shared-profile/wallet/Campus routines, exact signatures,
-- owners, security-definer status, config/search_path, grants, and full source.
SELECT p.oid::regprocedure AS signature,
       pg_get_userbyid(p.proowner) AS owner,
       p.prokind,
       p.prosecdef AS security_definer,
       p.provolatile,
       p.proconfig,
       coalesce(array_to_string(p.proacl, E'\n'), '(default ACL)') AS acl,
       pg_get_functiondef(p.oid) AS definition
FROM pg_proc p
JOIN pg_namespace n ON n.oid=p.pronamespace
WHERE n.nspname='public'
  AND (p.proname ~* '(arena|battle|duel|champ|solo|hall|rank|season|coin|xp|campus|profile|reward)')
ORDER BY p.proname, p.oid::regprocedure::text;

-- 4. Indexes for Arena/shared objects. Keep full definitions and predicates.
SELECT t.oid::regclass AS relation,
       i.indexrelid::regclass AS index_name,
       x.indisprimary, x.indisunique, x.indisvalid, x.indisready,
       pg_get_indexdef(i.indexrelid) AS definition
FROM pg_index x
JOIN pg_class t ON t.oid=x.indrelid
JOIN pg_namespace n ON n.oid=t.relnamespace
JOIN pg_class i ON i.oid=x.indexrelid
WHERE n.nspname='public'
  AND (t.relname ~* '(arena|battle|duel|champ|solo|hall|rank|season|coin|xp|campus|profile|reward)')
ORDER BY t.relname, i.relname;

-- 5. Constraints and foreign-key edges touching Arena/shared objects.
SELECT conrelid::regclass AS relation, conname, contype,
       confrelid::regclass AS referenced_relation,
       pg_get_constraintdef(oid, true) AS definition
FROM pg_constraint
WHERE connamespace='public'::regnamespace
  AND (conrelid::regclass::text ~* '(arena|battle|duel|champ|solo|hall|rank|season|coin|xp|campus|profile|reward)'
    OR confrelid::regclass::text ~* '(arena|battle|duel|champ|solo|hall|rank|season|coin|xp|campus|profile|reward)')
ORDER BY conrelid::regclass::text, conname;

-- 6. Non-internal triggers and trigger function definitions.
SELECT t.tgrelid::regclass AS relation, t.tgname,
       t.tgenabled, pg_get_triggerdef(t.oid, true) AS trigger_definition,
       p.oid::regprocedure AS trigger_function,
       pg_get_functiondef(p.oid) AS trigger_function_definition
FROM pg_trigger t
JOIN pg_class c ON c.oid=t.tgrelid
JOIN pg_namespace n ON n.oid=c.relnamespace
JOIN pg_proc p ON p.oid=t.tgfoid
WHERE NOT t.tgisinternal AND n.nspname='public'
  AND (c.relname ~* '(arena|battle|duel|champ|solo|hall|rank|season|coin|xp|campus|profile|reward)'
    OR p.proname ~* '(arena|battle|duel|champ|solo|hall|rank|season|coin|xp|campus|profile|reward)')
ORDER BY c.relname, t.tgname;

-- 7. RLS policies and table privileges for public relations in scope.
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE schemaname='public'
  AND tablename ~* '(arena|battle|duel|champ|solo|hall|rank|season|coin|xp|campus|profile|reward)'
ORDER BY tablename, policyname;

SELECT table_schema, table_name, grantee, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema='public'
  AND table_name ~* '(arena|battle|duel|champ|solo|hall|rank|season|coin|xp|campus|profile|reward)'
ORDER BY table_name, grantee, privilege_type;

-- 8. Sequence ownership/grants and relation dependencies.
SELECT sequence_schema, sequence_name, data_type, start_value, minimum_value, maximum_value, increment, cycle_option
FROM information_schema.sequences WHERE sequence_schema='public' ORDER BY sequence_name;

SELECT d.refobjid::regclass AS referenced_relation,
       d.objid::regprocedure AS dependent_routine,
       d.deptype
FROM pg_depend d
JOIN pg_proc p ON p.oid=d.objid
JOIN pg_namespace n ON n.oid=p.pronamespace
WHERE d.classid='pg_proc'::regclass AND d.refclassid='pg_class'::regclass
  AND n.nspname='public'
  AND (p.proname ~* '(arena|battle|duel|champ|solo|hall|rank|season|coin|xp|campus|profile|reward)')
ORDER BY referenced_relation::text, dependent_routine::text;
