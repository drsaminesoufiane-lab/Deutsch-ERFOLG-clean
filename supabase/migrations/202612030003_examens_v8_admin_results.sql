-- Secure, read-only administration view of completed DE Examens V8 attempts.
-- Extends the exam administration center without changing existing access,
-- reward settings, student RPCs, or stored attempts.
begin;

do $preflight$
declare f regprocedure; p record;
begin
 if to_regclass('de_exam_v8.attempts') is null
    or to_regclass('de_exam_v8.revisions') is null
    or to_regclass('public.profiles') is null then
  raise exception 'exam_v8_results_preflight: required V8 or profile tables are missing';
 end if;
 f:=to_regprocedure('public.admin_my_access()');
 if f is null or pg_get_function_result(f)<>'jsonb' then
  raise exception 'exam_v8_results_preflight: admin_my_access() signature mismatch';
 end if;
 select prosecdef,provolatile,proconfig into p from pg_proc where oid=f;
 if not p.prosecdef or p.provolatile<>'s'
    or coalesce(array_to_string(p.proconfig,','),'') not like '%search_path=%' then
  raise exception 'exam_v8_results_preflight: admin_my_access() security contract mismatch';
 end if;
 if not exists(select 1 from information_schema.columns where table_schema='de_exam_v8' and table_name='attempts' and column_name='finished')
    or not exists(select 1 from information_schema.columns where table_schema='de_exam_v8' and table_name='attempts' and column_name='points')
    or not exists(select 1 from information_schema.columns where table_schema='public' and table_name='profiles' and column_name='full_name')
    or not exists(select 1 from information_schema.columns where table_schema='public' and table_name='profiles' and column_name='email') then
  raise exception 'exam_v8_results_preflight: expected attempt or student display columns are missing';
 end if;
end $preflight$;

create or replace function public.de_exam_v8_admin_results(arg jsonb default '{}')
returns jsonb
language plpgsql stable security definer set search_path=''
as $results$
declare
 access_doc jsonb;
 is_owner boolean;
 can_results boolean;
 f_provider text:=coalesce(nullif(arg->>'provider',''),'all');
 f_level text:=coalesce(nullif(arg->>'level',''),'all');
 f_skill text:=coalesce(nullif(arg->>'skill',''),'all');
 f_student text:=left(btrim(coalesce(arg->>'student','')),160);
 rows_data jsonb;
 total_count integer;
begin
 if auth.uid() is null then raise exception 'authentication_required' using errcode='42501'; end if;
 access_doc:=public.admin_my_access();
 if access_doc is null then raise exception 'admin_required' using errcode='42501'; end if;
 is_owner:=coalesce((access_doc->>'owner')::boolean,false);
 can_results:=coalesce(access_doc->'permissions','[]'::jsonb) ? 'results';
 if not is_owner and not can_results then raise exception 'results_permission_required' using errcode='42501'; end if;
 if f_provider not in ('all','goethe','telc','oesd') then raise exception 'invalid_provider_filter'; end if;
 if f_level not in ('all','b1','b2') then raise exception 'invalid_level_filter'; end if;
 if f_skill not in ('all','lesen','hoeren','schreiben','sprechen','sprachbausteine') then raise exception 'invalid_skill_filter'; end if;
 select count(*)::integer into total_count
 from de_exam_v8.attempts a
 join de_exam_v8.revisions r on r.id=a.revision
 left join public.profiles p on p.id=a.student
 where a.finished is not null
   and (f_provider='all' or a.provider=f_provider)
   and (f_level='all' or r.level=f_level)
   and (f_skill='all' or coalesce(r.content->>'skill','lesen')=f_skill)
   and (f_student='' or a.student::text ilike '%'||f_student||'%' or coalesce(p.full_name,'') ilike '%'||f_student||'%' or coalesce(p.email,'') ilike '%'||f_student||'%');
 select coalesce(jsonb_agg(to_jsonb(x) order by x.finished desc),'[]'::jsonb) into rows_data
 from (
  select a.id attempt,a.student,a.student::text student_id,p.full_name student_name,p.email,
   r.model,r.content->>'title' title,a.provider,r.level,
   coalesce(r.content->>'skill','lesen') skill,a.mode,a.points score,a.started,a.finished
  from de_exam_v8.attempts a
  join de_exam_v8.revisions r on r.id=a.revision
  left join public.profiles p on p.id=a.student
  where a.finished is not null
    and (f_provider='all' or a.provider=f_provider)
    and (f_level='all' or r.level=f_level)
    and (f_skill='all' or coalesce(r.content->>'skill','lesen')=f_skill)
    and (f_student='' or a.student::text ilike '%'||f_student||'%' or coalesce(p.full_name,'') ilike '%'||f_student||'%' or coalesce(p.email,'') ilike '%'||f_student||'%')
  order by a.finished desc limit 500
 ) x;
 return jsonb_build_object('rows',rows_data,'total',total_count,'truncated',total_count>500);
end $results$;

revoke all on function public.de_exam_v8_admin_results(jsonb) from public,anon;
grant execute on function public.de_exam_v8_admin_results(jsonb) to authenticated;
commit;
