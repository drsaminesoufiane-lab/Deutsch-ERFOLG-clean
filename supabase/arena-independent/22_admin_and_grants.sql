begin;

-- Transfer-only import for the identity column; never exposed to browser roles.
create or replace function public.de_arena_transfer_sanction_logs_v1(p_rows jsonb)
returns integer language plpgsql security definer set search_path='' as $function$
declare n integer;
begin
 if auth.role() IS DISTINCT FROM 'service_role' then raise exception 'arena_transfer_forbidden' using errcode='42501'; end if;
 if coalesce(jsonb_typeof(p_rows),'')<>'array' or jsonb_array_length(p_rows)>250 then raise exception 'arena_transfer_forbidden' using errcode='42501'; end if;
 insert into public.de_arena_sanction_log_v75(id,student_id,match_id,action,at,actor,reason) overriding system value
 select x.id,x.student_id,x.match_id,x.action,x.at,x.actor,x.reason
 from jsonb_to_recordset(p_rows) as x(id bigint,student_id uuid,match_id uuid,action text,at timestamptz,actor uuid,reason text)
 on conflict(id) do update set student_id=excluded.student_id,match_id=excluded.match_id,action=excluded.action,at=excluded.at,actor=excluded.actor,reason=excluded.reason;
 get diagnostics n=row_count;
 perform setval(pg_get_serial_sequence('public.de_arena_sanction_log_v75','id')::regclass,coalesce((select max(id) from public.de_arena_sanction_log_v75),1),exists(select 1 from public.de_arena_sanction_log_v75));
 return n;
end
$function$;
revoke all on function public.de_arena_transfer_sanction_logs_v1(jsonb) from public,anon,authenticated;
grant execute on function public.de_arena_transfer_sanction_logs_v1(jsonb) to service_role;
-- Arena moderation stays inside Arena. PII is intentionally not copied from the primary project.
create or replace function public.de_arena_admin_v75(p_action text, p_student uuid default null, p_reason text default null, p_search text default null)
returns jsonb language plpgsql security definer set search_path='' as $function$
declare u uuid:=auth.uid(); t timestamptz:=clock_timestamp(); result jsonb;
begin
 if u is null or public.de_coin_tier_v59(u)<>'admin' then raise exception 'admin_required' using errcode='42501'; end if;
 if p_action='list' then
  select coalesce(jsonb_agg(jsonb_build_object('student_id',s.student_id,'full_name',null,'email',null,'pseudonym',c.pseudonym,'level',c.level,'blocked_until',s.blocked_until,'released_at',s.released_at,'status',jsonb_build_object('blocked_until',s.blocked_until,'abandons',(select count(*) from public.de_arena_sanction_log_v75 l where l.student_id=s.student_id and l.action='abandon' and l.at>=t-interval '7 days')))),'[]'::jsonb)
   into result from public.de_arena_sanctions_v75 s left join public.de_arena_player_context_v1 c on c.id=s.student_id
   where nullif(trim(coalesce(p_search,'')),'') is null or lower(coalesce(c.pseudonym,'')) like '%'||lower(trim(p_search))||'%';
  return result;
 elsif p_action='history' then
  if p_student is null then raise exception 'student_required'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('at',l.at,'action',l.action,'reason',l.reason,'match_id',l.match_id,'actor',l.actor) order by l.at desc),'[]'::jsonb) into result from public.de_arena_sanction_log_v75 l where l.student_id=p_student;
  return result;
 elsif p_action='release' then
  if p_student is null or length(trim(coalesce(p_reason,''))) not between 3 and 500 then raise exception 'reason_required'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('de-arena-sanction:'||p_student::text,0));
  update public.de_arena_sanctions_v75 set blocked_until=null,reset_at=t,released_at=t where student_id=p_student;
  insert into public.de_arena_sanction_log_v75(student_id,action,at,actor,reason) values(p_student,'release',t,u,trim(p_reason));
  return jsonb_build_object('ok',true);
 end if;
 raise exception 'invalid_action';
end
$function$;

-- Browser roles cannot call Arena routines directly. Only the server's service-role dispatcher may.
do $block$ declare r record; begin
 for r in select p.oid::regprocedure as sig from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname=any(array[
  'de_coin_tier_v59','de_arena_gateway_v1','de_arena_admin_v75','de_arena_blocked_v75','de_arena_grade_v75','de_arena_sanction_status_v75','de_arena_tick_v74','de_arena_v75','de_arena_v76','de_arena_inbox_v79','de_arena_rematch_v791','de_arena_event_notices_v848','de_battle_tick_v83','de_battle_v83','de_campus_battle_v847','de_campus_league_v853','de_champ_play_v846','de_champ_rank_v846','de_champ_v845','de_hall_v851','de_rank_v852','de_seasons_v854','de_solo_v843','de_arena_claim_v844','de_finale_claim_v849'
 ]) loop execute format('revoke all on function %s from public,anon,authenticated',r.sig); execute format('grant execute on function %s to service_role',r.sig); end loop;
end $block$;

commit;
