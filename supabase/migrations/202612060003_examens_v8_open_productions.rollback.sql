-- Roll back written/oral evaluation metadata after backup.
drop function if exists public.de_exam_v8_open_save_evaluation(uuid,uuid,text,jsonb);
drop function if exists public.de_exam_v8_open_context(uuid,text);
drop function if exists public.de_exam_v8_open_answer(uuid,text,text);
drop function if exists public.de_exam_v8_open_tasks(uuid);
drop table if exists de_exam_v8.open_evaluations;
