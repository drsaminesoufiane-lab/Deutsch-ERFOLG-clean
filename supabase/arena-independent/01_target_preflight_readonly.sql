-- READ ONLY. Run in the new Arena project's SQL Editor.
select current_database() database_name,current_setting('server_version') postgres_version,current_user executing_role,now() checked_at;
select n.nspname schema_name,c.relkind,count(*) object_count from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('public','arena','de_arena') group by 1,2 order by 1,2;
select extname,extversion from pg_extension order by extname;
select rolname,rolsuper,rolbypassrls,rolcanlogin from pg_roles where rolname in ('anon','authenticated','service_role','authenticator') order by rolname;
