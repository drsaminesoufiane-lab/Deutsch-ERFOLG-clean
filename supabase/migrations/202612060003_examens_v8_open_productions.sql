-- Draft only. Apply only after explicit production migration approval.
-- Student written responses and AI reports are stored as text/JSON; no recorded audio is stored.
create table if not exists de_exam_v8.open_evaluations (
 attempt uuid not null references de_exam_v8.attempts(id) on delete cascade,
 question_id text not null,
 student uuid not null,
 provider text not null check(provider in ('goethe','telc','oesd')),
 level text not null check(level in ('b1','b2')),
 report jsonb not null,
 created_at timestamptz not null default now(),
 primary key(attempt,question_id)
);
alter table de_exam_v8.open_evaluations enable row level security;
revoke all on de_exam_v8.open_evaluations from public,anon,authenticated;

create or replace function public.de_exam_v8_open_tasks(p_attempt uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); a de_exam_v8.attempts; rv de_exam_v8.revisions; result jsonb; full_access boolean;
begin
 if u is null then raise exception 'authentication_required' using errcode='42501'; end if;
 full_access:=public.de_exam_v51_full(); if full_access is null then raise exception 'access_unverifiable' using errcode='42501'; end if;
 select * into strict a from de_exam_v8.attempts where id=p_attempt and student=u;
 select * into strict rv from de_exam_v8.revisions where id=a.revision;
 if not full_access and not rv.free_access then raise exception 'subscription_required' using errcode='42501'; end if;
 if rv.content->>'skill' not in ('schreiben','sprechen') then raise exception 'open_production_required'; end if;
 select jsonb_agg(jsonb_build_object('part',part_n-1,'id',q->>'id','prompt',q->'prompt','response_type',coalesce(q->>'response_type',case when rv.content->>'skill'='sprechen' then 'audio' else 'text' end),'max_words',q->'max_words','response_seconds',q->'response_seconds','rubric',case when a.mode='practice' or a.finished is not null then q->'rubric' end,'translations',case when a.mode='practice' or a.finished is not null then q->'translations' end,'answer',a.answers->(q->>'id'),'evaluation',case when a.finished is not null then e.report end) order by part_n,q_n)
 into result from jsonb_array_elements(rv.content->'parts') with ordinality p(part,part_n)
 cross join lateral jsonb_array_elements(part->'questions') with ordinality s(q,q_n)
 left join de_exam_v8.open_evaluations e on e.attempt=a.id and e.question_id=q->>'id' and e.student=u;
 return jsonb_build_object('skill',rv.content->>'skill','provider',a.provider,'level',rv.level,'finished',a.finished is not null,'tasks',coalesce(result,'[]'));
end $$;

create or replace function public.de_exam_v8_open_answer(p_attempt uuid,p_question text,p_response text) returns boolean
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); a de_exam_v8.attempts; rv de_exam_v8.revisions; q jsonb; full_access boolean; maximum integer;
begin
 if u is null then raise exception 'authentication_required' using errcode='42501'; end if;
 if p_response is null or length(p_response)>30000 then raise exception 'response_size'; end if;
 full_access:=public.de_exam_v51_full();if full_access is null then raise exception 'access_unverifiable' using errcode='42501'; end if;
 select * into strict a from de_exam_v8.attempts where id=p_attempt and student=u for update;
 if a.finished is not null then raise exception 'attempt_finished'; end if;
 select * into strict rv from de_exam_v8.revisions where id=a.revision;
 if not full_access and not rv.free_access then raise exception 'subscription_required' using errcode='42501'; end if;
 if rv.content->>'skill' not in ('schreiben','sprechen') then raise exception 'open_production_required'; end if;
 select qs into strict q from jsonb_array_elements(rv.content->'parts') p cross join lateral jsonb_array_elements(p->'questions') qs where qs->>'id'=p_question;
 if coalesce(q->>'response_type',case when rv.content->>'skill'='sprechen' then 'audio' else 'text' end) not in ('text','audio') then raise exception 'open_response_required'; end if;
 maximum:=coalesce((q->>'max_words')::integer,5000);
 if array_length(regexp_split_to_array(btrim(p_response),'\s+'),1)>greatest(1,maximum) then raise exception 'word_limit'; end if;
 update de_exam_v8.attempts set answers=answers||jsonb_build_object(p_question,p_response) where id=a.id;
 delete from de_exam_v8.open_evaluations where attempt=a.id and question_id=p_question;
 return true;
end $$;

create or replace function public.de_exam_v8_open_context(p_attempt uuid,p_question text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); a de_exam_v8.attempts; rv de_exam_v8.revisions; q jsonb; full_access boolean;
begin
 if u is null then raise exception 'authentication_required' using errcode='42501'; end if;
 select * into strict a from de_exam_v8.attempts where id=p_attempt and student=u;
 select * into strict rv from de_exam_v8.revisions where id=a.revision;
 full_access:=public.de_exam_v51_full();
 if full_access is null then raise exception 'access_unverifiable' using errcode='42501'; end if;
 if not full_access and not rv.free_access then raise exception 'subscription_required' using errcode='42501'; end if;
 if rv.content->>'skill' not in ('schreiben','sprechen') then raise exception 'open_production_required'; end if;
 select qs into strict q from jsonb_array_elements(rv.content->'parts') p cross join lateral jsonb_array_elements(p->'questions') qs where qs->>'id'=p_question;
 if rv.content->>'skill'='schreiben' then
  if coalesce(q->>'response_type','text')<>'text' or a.finished is null then raise exception 'writing_submission_required'; end if;
  if a.answers->>p_question is null or length(a.answers->>p_question)<20 then raise exception 'response_required'; end if;
 elsif rv.content->>'skill'='sprechen' then
  if coalesce(q->>'response_type','audio')<>'audio' or a.finished is not null then raise exception 'speaking_attempt_active_required'; end if;
 else raise exception 'open_production_required'; end if;
 return jsonb_build_object('attempt',a.id,'question',p_question,'mode',a.mode,'skill',rv.content->>'skill','provider',a.provider,'level',rv.level,'title',rv.content->>'title','prompt',q->'prompt','rubric',q->'rubric','max_words',q->'max_words','response',a.answers->>p_question,'finished',a.finished is not null,'response_type',coalesce(q->>'response_type',case when rv.content->>'skill'='sprechen' then 'audio' else 'text' end));
end $$;

create or replace function public.de_exam_v8_open_save_evaluation(p_user uuid,p_attempt uuid,p_question text,p_report jsonb) returns boolean
language plpgsql security definer set search_path='' as $$
declare a de_exam_v8.attempts; rv de_exam_v8.revisions; q jsonb;
begin
 if auth.role()<>'service_role' or p_user is null then raise exception 'service_only' using errcode='42501'; end if;
 select * into strict a from de_exam_v8.attempts where id=p_attempt and student=p_user;
 select * into strict rv from de_exam_v8.revisions where id=a.revision;
 if rv.content->>'skill' not in ('schreiben','sprechen') then raise exception 'open_production_required'; end if;
 select qs into strict q from jsonb_array_elements(rv.content->'parts') p cross join lateral jsonb_array_elements(p->'questions') qs where qs->>'id'=p_question;
 if rv.content->>'skill'='schreiben' and a.finished is null then raise exception 'evaluation_after_submission_only'; end if;
 insert into de_exam_v8.open_evaluations(attempt,question_id,student,provider,level,report) values(a.id,p_question,p_user,a.provider,rv.level,p_report)
 on conflict(attempt,question_id) do update set report=excluded.report,created_at=now();
 return true;
end $$;
revoke all on function public.de_exam_v8_open_tasks(uuid) from public,anon;
revoke all on function public.de_exam_v8_open_answer(uuid,text,text) from public,anon;
revoke all on function public.de_exam_v8_open_context(uuid,text) from public,anon;
revoke all on function public.de_exam_v8_open_save_evaluation(uuid,uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.de_exam_v8_open_tasks(uuid) to authenticated;
grant execute on function public.de_exam_v8_open_answer(uuid,text,text) to authenticated;
grant execute on function public.de_exam_v8_open_context(uuid,text) to authenticated;
grant execute on function public.de_exam_v8_open_save_evaluation(uuid,uuid,text,jsonb) to service_role;
