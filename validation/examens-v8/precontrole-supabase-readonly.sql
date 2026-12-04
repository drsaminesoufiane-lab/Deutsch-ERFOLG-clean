-- Unique requête de lecture préalable. Aucun contenu utilisateur n'est interrogé.
with wanted_functions(signature) as (
 values
 ('public.de_exam_v51_full()'),('public.admin_v46_learning_allowed()'),('public.campus_v4_access()'),('public.campus_v4_professional(uuid)'),('public.campus_contract_active(uuid)'),('public.admin_my_access()'),
 ('public.de_coin_tier_v59(uuid)'),('public.de_coin_grant_v59(uuid)'),
 ('public.de_coin_wallet_v59(uuid)'),('public.de_coin_history_v59(uuid)'),
 ('public.de_coin_admin_credit_v59(uuid,uuid[],integer,integer,text)'),
 ('public.de_coin_admin_settings_v59(uuid,integer,integer,integer,integer)'),
 ('public.de_coin_debit_v59(uuid,text,integer,uuid,text,integer)'),
 ('public.de_coin_finalize_v59(uuid,uuid,boolean)'),('public.de_coin_seen_v59(uuid,uuid)'),('public.de_coin_admin_overview_v59()'),('public.de_coin_tick_v59()'),
 ('public.de_xp_reward_events_v72(uuid)'),('public.de_xp_series_events_v62(uuid)'),
 ('public.de_exam_v8(text,jsonb)'),
 ('public.de_exam_v8_editor(text,jsonb)')
), function_report as (
 select w.signature, p.oid is not null as function_exists,
  case when p.oid is null then null else jsonb_build_object(
   'result',pg_get_function_result(p.oid),'identity_arguments',pg_get_function_identity_arguments(p.oid),
   'language',l.lanname,'security_definer',p.prosecdef,'volatility',p.provolatile,
   'search_path',p.proconfig,'owner',pg_get_userbyid(p.proowner),'acl',p.proacl,
   'execute_public',exists(select 1 from aclexplode(coalesce(p.proacl,acldefault('f',p.proowner))) ax where ax.grantee=0 and ax.privilege_type='EXECUTE'),
   'execute_anon',has_function_privilege('anon',p.oid,'EXECUTE'),
   'execute_authenticated',has_function_privilege('authenticated',p.oid,'EXECUTE'),
   'definition',pg_get_functiondef(p.oid)) end as details
 from wanted_functions w left join pg_proc p on p.oid=to_regprocedure(w.signature)
 left join pg_language l on l.oid=p.prolang
), table_report as (
 select n.nspname||'.'||c.relname as table_name,c.relkind,c.relrowsecurity,c.relforcerowsecurity,
  coalesce((select jsonb_agg(jsonb_build_object('column',a.attname,'type',format_type(a.atttypid,a.atttypmod),'nullable',not a.attnotnull,'default',pg_get_expr(d.adbin,d.adrelid)) order by a.attnum)
   from pg_attribute a left join pg_attrdef d on d.adrelid=a.attrelid and d.adnum=a.attnum where a.attrelid=c.oid and a.attnum>0 and not a.attisdropped),'[]') as columns,
  coalesce((select jsonb_agg(jsonb_build_object('name',con.conname,'type',con.contype,'definition',pg_get_constraintdef(con.oid)) order by con.conname) from pg_constraint con where con.conrelid=c.oid),'[]') as constraints,
  coalesce((select jsonb_agg(jsonb_build_object('name',i.relname,'unique',ix.indisunique,'definition',pg_get_indexdef(ix.indexrelid)) order by i.relname) from pg_index ix join pg_class i on i.oid=ix.indexrelid where ix.indrelid=c.oid),'[]') as indexes,
  coalesce((select jsonb_agg(jsonb_build_object('name',pol.polname,'command',pol.polcmd,'roles',pol.polroles,'using',pg_get_expr(pol.polqual,pol.polrelid),'check',pg_get_expr(pol.polwithcheck,pol.polrelid)) order by pol.polname) from pg_policy pol where pol.polrelid=c.oid),'[]') as policies,
  coalesce((select jsonb_agg(jsonb_build_object('name',tr.tgname,'enabled',tr.tgenabled,'definition',pg_get_triggerdef(tr.oid,true)) order by tr.tgname) from pg_trigger tr where tr.tgrelid=c.oid and not tr.tgisinternal),'[]') as triggers,
  jsonb_build_object('anon_select',has_table_privilege('anon',c.oid,'SELECT'),'anon_insert',has_table_privilege('anon',c.oid,'INSERT'),'authenticated_select',has_table_privilege('authenticated',c.oid,'SELECT'),'authenticated_insert',has_table_privilege('authenticated',c.oid,'INSERT')) as client_privileges
 from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where (n.nspname='public' and c.relname in ('profiles','admin_access','campus_students','campus_pro_licenses','de_exams_v51','de_coin_lots_v59','de_coin_spends_v59','de_coin_admin_log_v59','de_coin_settings_v59','de_speaking_xp_v72','de_xp_series_events_v62','de_arena_rewards_v74','de_arena_reward_receipts_v844'))
 or (n.nspname='de_exam_v8' and c.relkind in ('r','p'))
), enum_report as (
 select n.nspname||'.'||t.typname as enum_type,jsonb_agg(e.enumlabel order by e.enumsortorder) as enum_values
 from pg_type t join pg_enum e on e.enumtypid=t.oid join pg_namespace n on n.oid=t.typnamespace
 where n.nspname='public' group by n.nspname,t.typname
)
select jsonb_pretty(jsonb_build_object(
 'database',current_database(),'v8_schema_exists',to_regnamespace('de_exam_v8') is not null,'functions',(select coalesce(jsonb_agg(jsonb_build_object('signature',signature,'exists',function_exists,'details',details) order by signature),'[]') from function_report),
 'tables',(select coalesce(jsonb_agg(to_jsonb(t) order by table_name),'[]') from table_report t),
 'public_enums',(select coalesce(jsonb_agg(to_jsonb(e) order by enum_type),'[]') from enum_report e)
)) as examens_v8_readonly_preflight;
