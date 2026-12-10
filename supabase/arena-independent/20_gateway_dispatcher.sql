begin;
-- Arena-only dispatcher. It installs only in the isolated Arena project.
-- Supabase service_role calls it with the authenticated principal UUID established by the server gateway.
create or replace function public.de_arena_gateway_v1(p_name text, p_args jsonb, p_user uuid)
returns jsonb language plpgsql security definer set search_path = '' as $function$
declare
  allowed constant text[] := array[
    'de_arena_v76','de_arena_identity_v1','de_arena_inbox_v79','de_arena_event_notices_v848','de_arena_admin_v75','de_arena_sanction_status_v75','de_arena_blocked_v75','de_arena_rematch_v791',
    'de_battle_v83','de_solo_v843','de_campus_battle_v847','de_campus_league_v853','de_champ_v845','de_champ_play_v846','de_champ_rank_v846','de_hall_v851','de_rank_v852','de_seasons_v854',
    'de_arena_claim_v844','de_finale_claim_v849'
  ];
  fn oid; args_sql text; sql text; result jsonb; names text[]; types text[]; i integer; provided integer := 0;
begin
  if auth.role() IS DISTINCT FROM 'service_role' or p_user is null or p_name <> all(allowed) or jsonb_typeof(coalesce(p_args,'{}'::jsonb)) <> 'object' then
    raise exception 'arena_gateway_forbidden' using errcode='42501';
  end if;
  if not exists(select 1 from public.de_arena_player_context_v1 c where c.id=p_user and c.valid_until>clock_timestamp()) then
    raise exception 'arena_context_expired' using errcode='42501';
  end if;
  select p.oid, p.proargnames, array(select pg_catalog.format_type(t, null) from unnest(p.proargtypes::oid[]) with ordinality x(t,n) order by n)
    into fn,names,types
  from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid=p.pronamespace
  where n.nspname='public' and p.proname=p_name and p.prokind='f' and p.proargmodes is null
  order by p.pronargs desc limit 1;
  if fn is null then raise exception 'arena_rpc_not_installed'; end if;
  args_sql := '';
  for i in 1..coalesce(array_length(names,1),0) loop
    if names[i] is not null and left(names[i],2)='p_' and p_args ? names[i] then
      if provided>0 then args_sql:=args_sql||', '; end if;
      args_sql:=args_sql||format('%I => x.%I',names[i],names[i]);
      provided:=provided+1;
    end if;
  end loop;
  perform pg_catalog.set_config('request.jwt.claim.sub', p_user::text, true);
  perform pg_catalog.set_config('request.jwt.claims', jsonb_build_object('sub',p_user,'role','authenticated')::text, true);
  -- Build a typed record from JSON rather than concatenating client values into SQL.
  declare record_def text := ''; i integer; begin
    for i in 1..coalesce(array_length(names,1),0) loop
      if names[i] is not null and left(names[i],2)='p_' and p_args ? names[i] then
        if record_def<>'' then record_def:=record_def||', '; end if;
        record_def:=record_def||format('%I %s',names[i],types[i]);
      end if;
    end loop;
    if record_def='' then
      sql:=format('select to_jsonb(public.%I())',p_name);
      execute sql into result;
    else
      sql:=format('select to_jsonb(public.%I(%s)) from jsonb_to_record($1) as x(%s)',p_name,args_sql,record_def);
      execute sql into result using p_args;
    end if;
  end;
  return result;
end
$function$;
revoke all on function public.de_arena_gateway_v1(text,jsonb,uuid) from public, anon, authenticated;
grant execute on function public.de_arena_gateway_v1(text,jsonb,uuid) to service_role;
commit;
