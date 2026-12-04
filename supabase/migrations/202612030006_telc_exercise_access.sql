-- Per-exercise Public/PRO access for the existing telc V5.1 catalog.
-- Preserve current entitlements on install; no exercise content, attempts, or results are copied.
-- Apply only after reviewing the live function definitions and table schema.
begin;

do $preflight$
declare
  t regclass;
  f regprocedure;
  p record;
  v_signature text;
  d text;
begin
  t:=to_regclass('public.de_exams_v51');
  if t is null then raise exception 'telc_access_preflight: public.de_exams_v51 is missing'; end if;
  if to_regprocedure('public.de_exam_v51_full()') is null
     or to_regprocedure('public.de_exam_v51_list()') is null
     or to_regprocedure('public.de_exam_v51_read(text,integer)') is null
     or to_regprocedure('public.de_exam_v51_admin(text,text,integer,integer,jsonb)') is null then
    raise exception 'telc_access_preflight: required V5.1 RPC signatures are missing';
  end if;
  if pg_get_function_result('public.de_exam_v51_full()'::regprocedure)<>'boolean'
     or pg_get_function_result('public.de_exam_v51_list()'::regprocedure)<>'jsonb'
     or pg_get_function_result('public.de_exam_v51_read(text,integer)'::regprocedure)<>'jsonb'
     or pg_get_function_result('public.de_exam_v51_admin(text,text,integer,integer,jsonb)'::regprocedure)<>'jsonb' then
    raise exception 'telc_access_preflight: RPC result types changed';
  end if;
  select prosecdef,proconfig into p from pg_proc where oid='public.de_exam_v51_full()'::regprocedure;
  if not p.prosecdef or coalesce(array_to_string(p.proconfig,','),'') not like '%search_path=%' then
    raise exception 'telc_access_preflight: full-access RPC security contract changed';
  end if;
  foreach v_signature in array array[
    'public.de_exam_v51_list()','public.de_exam_v51_read(text,integer)',
    'public.de_exam_v51_admin(text,text,integer,integer,jsonb)'
  ] loop
    select prosecdef,proconfig into p from pg_proc where oid=to_regprocedure(v_signature);
    if not p.prosecdef or coalesce(array_to_string(p.proconfig,','),'') not like '%search_path=%' then
      raise exception 'telc_access_preflight: security contract changed for %',v_signature;
    end if;
  end loop;
  d:=pg_get_functiondef('public.de_exam_v51_list()'::regprocedure);
  if position('public.de_exam_v51_full()' in d)=0 or position('published_content' in d)=0 or position('unlocked' in d)=0 then
    raise exception 'telc_access_preflight: student list RPC differs from reviewed definition';
  end if;
  d:=pg_get_functiondef('public.de_exam_v51_read(text,integer)'::regprocedure);
  if position('public.de_exam_v51_full()' in d)=0 or position('published_content' in d)=0 or position('locked' in d)=0 then
    raise exception 'telc_access_preflight: student read RPC differs from reviewed definition';
  end if;
  d:=pg_get_functiondef('public.de_exam_v51_admin(text,text,integer,integer,jsonb)'::regprocedure);
  if position('public.campus_is_platform_owner()' in d)=0 or position('published_content' in d)=0 then
    raise exception 'telc_access_preflight: existing owner-only admin check changed';
  end if;
  if not exists(select 1 from information_schema.columns where table_schema='public' and table_name='de_exams_v51' and column_name='exam_group')
     or not exists(select 1 from information_schema.columns where table_schema='public' and table_name='de_exams_v51' and column_name='exam_number')
     or not exists(select 1 from information_schema.columns where table_schema='public' and table_name='de_exams_v51' and column_name='published_content') then
    raise exception 'telc_access_preflight: reviewed V5.1 table columns changed';
  end if;
end $preflight$;

-- Keep restorable definitions before replacing the two student RPCs. CREATE OR REPLACE preserves their ACLs.
create table if not exists public.de_exam_v51_access_rollback(
  function_signature text primary key,
  definition text not null,
  function_acl text[],
  saved_at timestamptz not null default now()
);
revoke all on public.de_exam_v51_access_rollback from public,anon,authenticated;
insert into public.de_exam_v51_access_rollback(function_signature,definition,function_acl)
select p.oid::regprocedure::text,pg_get_functiondef(p.oid),
  case when p.proacl is null then null else array(select acl::text from unnest(p.proacl) acl) end
from pg_proc p
where p.oid in ('public.de_exam_v51_list()'::regprocedure,'public.de_exam_v51_read(text,integer)'::regprocedure)
on conflict(function_signature) do nothing;

alter table public.de_exams_v51 add column if not exists access_tier text;
-- Match the exact legacy rule so existing students keep the same access after installation.
update public.de_exams_v51
set access_tier=case when exam_group like 'lesen-%' and exam_number>5 then 'pro' else 'public' end
where access_tier is null;
-- New records start locked; the admin must explicitly choose Public before publication.
alter table public.de_exams_v51 alter column access_tier set default 'pro';
alter table public.de_exams_v51 alter column access_tier set not null;
do $constraint$
begin
  if not exists(select 1 from pg_constraint where conrelid='public.de_exams_v51'::regclass and conname='de_exams_v51_access_tier_check') then
    alter table public.de_exams_v51 add constraint de_exams_v51_access_tier_check check(access_tier in ('public','pro'));
  end if;
end $constraint$;

-- Owner-only access administration, matching the existing V5.1 telc editor permissions.
create or replace function public.de_exam_v51_access(
  p_action text,
  p_group text default null,
  p_number integer default null,
  p_access text default null
) returns jsonb
language plpgsql security definer set search_path=''
as $function$
declare r public.de_exams_v51%rowtype;
begin
  if auth.uid() is null or public.campus_is_platform_owner() is not true then
    raise exception 'Réservé au propriétaire principal' using errcode='42501';
  end if;
  if p_action='list' then
    return coalesce((select jsonb_agg(jsonb_build_object('group',exam_group,'number',exam_number,'access_tier',access_tier) order by exam_group,exam_number) from public.de_exams_v51),'[]'::jsonb);
  end if;
  if p_group is null or p_group not in ('lesen-1','lesen-2','lesen-3','sprachbausteine-1','sprachbausteine-2') or p_number is null or p_number<1 then
    raise exception 'Exercice telc invalide';
  end if;
  if p_action='get' then
    select * into r from public.de_exams_v51 where exam_group=p_group and exam_number=p_number;
    if not found then raise exception 'Exercice introuvable'; end if;
    return jsonb_build_object('group',r.exam_group,'number',r.exam_number,'access_tier',r.access_tier);
  elsif p_action='set' then
    if p_access is null or p_access not in ('public','pro') then raise exception 'Accès invalide'; end if;
    update public.de_exams_v51 set access_tier=p_access,updated_by=auth.uid(),updated_at=now()
    where exam_group=p_group and exam_number=p_number returning * into r;
    if not found then raise exception 'Exercice introuvable'; end if;
    return jsonb_build_object('group',r.exam_group,'number',r.exam_number,'access_tier',r.access_tier);
  end if;
  raise exception 'Action inconnue';
end;
$function$;
revoke all on function public.de_exam_v51_access(text,text,integer,text) from public,anon;
grant execute on function public.de_exam_v51_access(text,text,integer,text) to authenticated;

create or replace function public.de_exam_v51_list()
returns jsonb
language plpgsql stable security definer set search_path to ''
as $function$
declare full_access boolean;
begin
  full_access:=public.de_exam_v51_full();
  return coalesce((select jsonb_agg(jsonb_build_object(
    'group',exam_group,'number',exam_number,'title',published_content->>'title',
    'access_tier',access_tier,'unlocked',access_tier='public' or full_access
  ) order by exam_group,exam_number)
  from public.de_exams_v51 where published_content is not null),'[]'::jsonb);
end;
$function$;

create or replace function public.de_exam_v51_read(p_group text,p_number integer)
returns jsonb
language plpgsql stable security definer set search_path to ''
as $function$
declare full_access boolean; result jsonb; tier text;
begin
  full_access:=public.de_exam_v51_full();
  select published_content,access_tier into result,tier
  from public.de_exams_v51 where exam_group=p_group and exam_number=p_number;
  if not found or result is null then return jsonb_build_object('status','missing'); end if;
  if not full_access and tier<>'public' then return jsonb_build_object('status','locked'); end if;
  return jsonb_build_object('status','ok','content',result);
end;
$function$;

do $postflight$
begin
  if not exists(select 1 from information_schema.columns where table_schema='public' and table_name='de_exams_v51' and column_name='access_tier' and is_nullable='NO') then
    raise exception 'telc_access_postflight: access column missing or nullable';
  end if;
  if has_function_privilege('anon','public.de_exam_v51_access(text,text,integer,text)','EXECUTE')
     or not has_function_privilege('authenticated','public.de_exam_v51_access(text,text,integer,text)','EXECUTE') then
    raise exception 'telc_access_postflight: admin RPC grants invalid';
  end if;
  if not (pg_get_functiondef('public.de_exam_v51_read(text,integer)'::regprocedure) like '%access_tier%') then
    raise exception 'telc_access_postflight: student read gate missing';
  end if;
end $postflight$;
commit;

-- Non-destructive rollback: restore the two student function definitions using the saved rows in
-- public.de_exam_v51_access_rollback, then REVOKE ALL ON FUNCTION public.de_exam_v51_access(text,text,integer,text)
-- FROM public,anon,authenticated and DROP FUNCTION public.de_exam_v51_access(text,text,integer,text).
-- Keep access_tier and its values so any per-exercise decisions made after installation are retained.
