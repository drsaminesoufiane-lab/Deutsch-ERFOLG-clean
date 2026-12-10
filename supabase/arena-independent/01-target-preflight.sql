-- READ ONLY. Run in the NEW DE Arena project's SQL Editor before any install script.
-- This only reports state and never creates or modifies objects.
SELECT current_database() AS database_name,
       current_user AS executing_role,
       current_setting('server_version') AS postgres_version,
       current_setting('transaction_read_only') AS transaction_read_only;

SELECT n.nspname AS schema_name,
       count(c.oid) FILTER (WHERE c.relkind IN ('r','p')) AS table_count,
       count(c.oid) FILTER (WHERE c.relkind='v') AS view_count,
       count(c.oid) FILTER (WHERE c.relkind='m') AS materialized_view_count
FROM pg_namespace n
LEFT JOIN pg_class c ON c.relnamespace=n.oid
WHERE n.nspname IN ('arena','public')
GROUP BY n.nspname
ORDER BY n.nspname;

SELECT n.nspname AS schema_name, p.proname, count(*) AS overloads
FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
WHERE n.nspname IN ('arena','public')
  AND p.proname ~* '(arena|battle|duel|champ|solo|hall|rank|season|reward)'
GROUP BY n.nspname,p.proname
ORDER BY n.nspname,p.proname;

SELECT extname, extversion FROM pg_extension ORDER BY extname;
