-- READ ONLY. Run in SQL Editor of the current/main project.
with arena_routines as (
 select p.oid,n.nspname,p.proname,pg_get_function_identity_arguments(p.oid) args,
 pg_get_function_result(p.oid) returns,p.prosecdef security_definer,
 pg_get_userbyid(p.proowner) owner,p.proconfig config,p.proacl acl,pg_get_functiondef(p.oid) definition
 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname in ('public','arena','de_arena') and p.prokind in ('f','p')
 and (p.proname ~* '^de_(arena|battle|solo|champ|campus_battle|campus_league|hall|rank|seasons|finale|rewards_league|coin|xp)'
 or pg_get_functiondef(p.oid) ~* '(de_arena|de_battle|de_champ|de_coin|de_xp)')
)
select 'relations_columns' section,jsonb_build_object('schema',n.nspname,'name',c.relname,'kind',c.relkind,'rls',c.relrowsecurity,'force_rls',c.relforcerowsecurity,'columns',(select jsonb_agg(jsonb_build_object('name',a.attname,'type',format_type(a.atttypid,a.atttypmod),'not_null',a.attnotnull,'default',pg_get_expr(d.adbin,d.adrelid)) order by a.attnum) from pg_attribute a left join pg_attrdef d on d.adrelid=a.attrelid and d.adnum=a.attnum where a.attrelid=c.oid and a.attnum>0 and not a.attisdropped))
from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('public','arena','de_arena') and c.relkind in ('r','p','v','m','f') order by 2;
select 'routines' section,jsonb_build_object('schema',nspname,'name',proname,'args',args,'returns',returns,'security_definer',security_definer,'owner',owner,'config',config,'acl',acl,'definition',definition) from arena_routines order by nspname,proname,args;
select 'indexes' section,jsonb_build_object('schema',schemaname,'table',tablename,'name',indexname,'definition',indexdef) from pg_indexes where schemaname in ('public','arena','de_arena') order by 2;
select 'constraints' section,jsonb_build_object('schema',n.nspname,'table',c.relname,'name',con.conname,'type',con.contype,'definition',pg_get_constraintdef(con.oid,true)) from pg_constraint con join pg_class c on c.oid=con.conrelid join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('public','arena','de_arena') order by 2;
select 'triggers' section,jsonb_build_object('schema',n.nspname,'table',c.relname,'name',t.tgname,'enabled',t.tgenabled,'definition',pg_get_triggerdef(t.oid,true)) from pg_trigger t join pg_class c on c.oid=t.tgrelid join pg_namespace n on n.oid=c.relnamespace where not t.tgisinternal and n.nspname in ('public','arena','de_arena') order by 2;
select 'policies' section,jsonb_build_object('schema',schemaname,'table',tablename,'name',policyname,'command',cmd,'roles',roles,'using',qual,'check',with_check) from pg_policies where schemaname in ('public','arena','de_arena') order by 2;
select 'dependencies' section,jsonb_build_object('routine_schema',pn.nspname,'routine',p.proname,'args',pg_get_function_identity_arguments(p.oid),'object_schema',rn.nspname,'object',r.relname,'dependency_type',d.deptype) from pg_depend d join pg_proc p on d.objid=p.oid join pg_namespace pn on pn.oid=p.pronamespace join pg_class r on d.refobjid=r.oid join pg_namespace rn on rn.oid=r.relnamespace where pn.nspname in ('public','arena','de_arena') and rn.nspname in ('public','arena','de_arena') and p.proname ~* '^de_(arena|battle|solo|champ|campus_battle|campus_league|hall|rank|seasons|finale|rewards_league|coin|xp)' order by 2;
