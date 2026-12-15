-- Draft only: do not apply in production without the user's migration approval.
-- Returns only the unpublished-to-student audio script fields for a published Hören item.
-- Audio bytes are never written to Supabase.
create or replace function public.de_exam_v8_hearing_script(
 p_revision text,
 p_provider text,
 p_part integer,
 p_attempt uuid default null
) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); rv de_exam_v8.revisions; p jsonb; attempt_row de_exam_v8.attempts; full_access boolean; role_name text;
begin
 if u is null then raise exception 'authentication_required' using errcode='42501'; end if;
 if p_provider not in ('goethe','telc','oesd') or p_part<0 then raise exception 'invalid_hearing_request'; end if;
 full_access:=public.de_exam_v51_full();
 if full_access is null then raise exception 'access_unverifiable' using errcode='42501'; end if;
 select role into role_name from public.profiles where id=u;
 if coalesce(role_name,'') not in ('student','admin') then raise exception 'student_or_admin_required' using errcode='42501'; end if;
 select * into strict rv from de_exam_v8.revisions where id::text=p_revision and published and p_provider=any(providers);
 if not full_access and not rv.free_access then raise exception 'subscription_required' using errcode='42501'; end if;
 if rv.content->>'skill'<>'hoeren' then raise exception 'not_a_hearing_exercise'; end if;
 if p_attempt is not null then
  select * into strict attempt_row from de_exam_v8.attempts where id=p_attempt and student=u and revision=rv.id and provider=p_provider and finished is null;
 end if;
 select value into p from jsonb_array_elements(rv.content->'parts') with ordinality as items(value,n) where n=p_part+1;
 if p is null then raise exception 'part_not_found'; end if;
 if jsonb_typeof(p->'audio_script')<>'object' or jsonb_typeof(p->'audio_script'->'turns')<>'array' or jsonb_typeof(p->'audio_script'->'speakers')<>'array' then raise exception 'hearing_script_missing'; end if;
 return jsonb_build_object('level',rv.level,'script',p->'audio_script','started_exam',coalesce(attempt_row.mode='exam' and attempt_row.started is not null,false));
end $$;
revoke all on function public.de_exam_v8_hearing_script(text,text,integer,uuid) from public,anon;
grant execute on function public.de_exam_v8_hearing_script(text,text,integer,uuid) to authenticated;

-- Skill catalog: same existing entitlement checks; exposes metadata, never answer keys.
create or replace function public.de_exam_v8_skill_catalog(p_provider text,p_level text,p_skill text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); full_access boolean; role_name text;
begin
 if u is null then raise exception 'authentication_required' using errcode='42501'; end if;
 if p_provider not in ('goethe','telc','oesd') or p_level not in ('b1','b2') or p_skill not in ('lesen','hoeren','schreiben','sprechen','sprachbausteine') then raise exception 'invalid_catalog_filter'; end if;
 if p_skill='sprachbausteine' and p_provider<>'telc' then raise exception 'skill_not_in_certification' using errcode='22023'; end if;
 full_access:=public.de_exam_v51_full();
 if full_access is null then raise exception 'access_unverifiable' using errcode='42501'; end if;
 select role into role_name from public.profiles where id=u;
 if coalesce(role_name,'') not in ('student','admin') then raise exception 'student_or_admin_required' using errcode='42501'; end if;
 return coalesce((select jsonb_agg(jsonb_build_object(
   'id',v.id,'model',v.model,'title',v.content->>'title','minutes',coalesce((v.content->>'minutes')::integer,0),
   'parts',jsonb_array_length(v.content->'parts'),'free_access',v.free_access,'locked',not full_access and not v.free_access,
   'skill',v.content->>'skill',
   'best',(select max(t.points) from de_exam_v8.attempts t where t.student=u and t.revision=v.id and t.provider=p_provider and t.mode='exam' and t.finished is not null),
   'resume',(select jsonb_build_object('id',t.id,'mode',t.mode) from de_exam_v8.attempts t where t.student=u and t.revision=v.id and t.provider=p_provider and t.finished is null order by (t.mode='exam') desc,t.started desc limit 1),
   'progress',(select count(*) from de_exam_v8.attempts t cross join lateral jsonb_object_keys(t.answers) k where t.student=u and t.revision=v.id and t.provider=p_provider and t.finished is null)
  ) order by v.model) from de_exam_v8.revisions v where v.published and p_provider=any(v.providers) and v.level=p_level and coalesce(v.content->>'skill','lesen')=p_skill),'[]');
end $$;
revoke all on function public.de_exam_v8_skill_catalog(text,text,text) from public,anon;
grant execute on function public.de_exam_v8_skill_catalog(text,text,text) to authenticated;

create or replace function public.de_exam_v8_hearing_transcript(p_attempt uuid,p_part integer,p_language text default 'de') returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); a de_exam_v8.attempts; rv de_exam_v8.revisions; section jsonb; full_access boolean;
begin
 if u is null then raise exception 'authentication_required' using errcode='42501'; end if;
 if p_part<0 or p_language not in ('de','fr','en','ar') then raise exception 'invalid_transcript_request'; end if;
 full_access:=public.de_exam_v51_full(); if full_access is null then raise exception 'access_unverifiable' using errcode='42501'; end if;
 select * into strict a from de_exam_v8.attempts where id=p_attempt and student=u;
 if not full_access then select * into strict rv from de_exam_v8.revisions where id=a.revision and free_access; else select * into strict rv from de_exam_v8.revisions where id=a.revision; end if;
 if rv.content->>'skill'<>'hoeren' then raise exception 'not_a_hearing_exercise'; end if;
 if a.mode='exam' and a.finished is null then raise exception 'transcript_locked' using errcode='42501'; end if;
 select value into section from jsonb_array_elements(rv.content->'parts') with ordinality as items(value,n) where n=p_part+1;
 if section is null then raise exception 'part_not_found'; end if;
 return jsonb_build_object('text',section->>'audio_transcript','translation',section->'audio_translations'->>p_language);
end $$;
revoke all on function public.de_exam_v8_hearing_transcript(uuid,integer,text) from public,anon;
grant execute on function public.de_exam_v8_hearing_transcript(uuid,integer,text) to authenticated;

alter table de_exam_v8.attempts add column if not exists technical_paused_at timestamptz;
alter table de_exam_v8.attempts add column if not exists technical_original_deadline timestamptz;
create or replace function public.de_exam_v8_hearing_control(p_attempt uuid,p_action text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); a de_exam_v8.attempts; full_access boolean; rv de_exam_v8.revisions; delta interval;
begin
 if u is null then raise exception 'authentication_required' using errcode='42501'; end if;
 if p_action not in ('pause','resume') then raise exception 'invalid_control_action'; end if;
 full_access:=public.de_exam_v51_full();if full_access is null then raise exception 'access_unverifiable' using errcode='42501'; end if;
 select * into strict a from de_exam_v8.attempts where id=p_attempt and student=u for update;
 select * into strict rv from de_exam_v8.revisions where id=a.revision;
 if rv.content->>'skill'<>'hoeren' or a.mode<>'exam' or a.finished is not null then raise exception 'hearing_exam_required' using errcode='42501'; end if;
 if not full_access and not rv.free_access then raise exception 'subscription_required' using errcode='42501'; end if;
 if p_action='pause' then update de_exam_v8.attempts set technical_paused_at=coalesce(technical_paused_at,clock_timestamp()),technical_original_deadline=coalesce(technical_original_deadline,deadline),deadline=case when technical_paused_at is null then clock_timestamp()+interval '100 years' else deadline end where id=a.id returning * into a;
 elsif a.technical_paused_at is not null then delta:=greatest(interval '0 seconds',clock_timestamp()-a.technical_paused_at);update de_exam_v8.attempts set deadline=coalesce(technical_original_deadline,deadline)+delta,technical_paused_at=null,technical_original_deadline=null where id=a.id returning * into a; end if;
 return jsonb_build_object('deadline',a.deadline,'paused',a.technical_paused_at is not null,'now',clock_timestamp());
end $$;
revoke all on function public.de_exam_v8_hearing_control(uuid,text) from public,anon;
grant execute on function public.de_exam_v8_hearing_control(uuid,text) to authenticated;
