-- READ ONLY. Run against both projects during an approved rollback rehearsal.
-- This script never changes routing, data, or schema.

SELECT current_database() AS database_name,
       current_setting('server_version') AS postgres_version,
       now() AS observed_at;

-- Confirm Arena outbox rows are visible for reconciliation. The exact table is
-- deliberately not guessed; run this after the final reviewed DDL names it.
SELECT schemaname, tablename
FROM pg_tables
WHERE schemaname='arena' AND tablename ~* '(outbox|receipt|reward|event)'
ORDER BY tablename;

-- List unique indexes governing idempotency for manual review.
SELECT schemaname, tablename, indexname, indexdef
FROM pg_indexes
WHERE schemaname IN ('arena','public')
  AND indexname ~* '(idempot|receipt|outbox|reward|arena)'
ORDER BY schemaname,tablename,indexname;

-- Compare source and target row counts/checksums in a separate read-only export;
-- do not run destructive rollback or DROP statements from this verification file.
