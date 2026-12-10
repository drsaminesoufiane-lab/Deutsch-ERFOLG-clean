-- READ ONLY. Confirm whether the three catalog misses are routines, relations, or absent.
WITH wanted(name) AS (
  VALUES ('de_rewards_ranks_v73'),
         ('de_xp_series_events_v62'),
         ('grundlagen_daily_successes')
)
SELECT w.name,
       to_regclass('public.' || w.name) AS relation_oid,
       COALESCE((
         SELECT jsonb_agg(jsonb_build_object(
           'schema', n.nspname,
           'signature', p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')',
           'returns', pg_get_function_result(p.oid),
           'security_definer', p.prosecdef,
           'owner', pg_get_userbyid(p.proowner),
           'config', p.proconfig,
           'acl', p.proacl,
           'definition', pg_get_functiondef(p.oid)
         ))
         FROM pg_proc p
         JOIN pg_namespace n ON n.oid=p.pronamespace
         WHERE n.nspname='public' AND p.proname=w.name
       ),'[]'::jsonb) AS routines
FROM wanted w
ORDER BY w.name;
