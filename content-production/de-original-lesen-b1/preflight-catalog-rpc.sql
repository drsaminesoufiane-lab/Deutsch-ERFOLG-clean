-- Lecture seule : précontrôle de l’installation de la RPC de gestion Examens V8.
-- N’interroge aucune tentative, aucun résultat et aucune donnée personnelle.
-- Exécuter dans Supabase SQL Editor avant d’envisager la migration 005.

with signatures as (
  select
    to_regprocedure('public.de_exam_v8(text,jsonb)') as student_rpc,
    to_regprocedure('public.de_exam_v8_editor(text,jsonb)') as editor_rpc,
    to_regprocedure('public.de_exam_v8_catalog_manage(text,jsonb)') as catalog_rpc,
    to_regprocedure('public.admin_my_access()') as admin_access_rpc
)
select jsonb_pretty(jsonb_build_object(
  'database', current_database(),
  'v8_schema_exists', to_regnamespace('de_exam_v8') is not null,
  'revisions_table_exists', to_regclass('de_exam_v8.revisions') is not null,
  'attempts_table_exists', to_regclass('de_exam_v8.attempts') is not null,
  'student_rpc_exists', student_rpc is not null,
  'editor_rpc_exists', editor_rpc is not null,
  'editor_revision_contract', case
    when editor_rpc is null then false
    else position('revision_id' in pg_get_functiondef(editor_rpc)) > 0
  end,
  'catalog_manage_rpc_exists', catalog_rpc is not null,
  'admin_access_signature_exists', admin_access_rpc is not null,
  'admin_access_security_definer', case
    when admin_access_rpc is null then false
    else (select prosecdef from pg_proc where oid = admin_access_rpc)
  end,
  'catalog_manage_authenticated_execute', case
    when catalog_rpc is null then false
    else has_function_privilege('authenticated', catalog_rpc, 'EXECUTE')
  end,
  'catalog_manage_anon_execute', case
    when catalog_rpc is null then false
    else has_function_privilege('anon', catalog_rpc, 'EXECUTE')
  end
)) as examens_v8_catalog_rpc_preflight
from signatures;
