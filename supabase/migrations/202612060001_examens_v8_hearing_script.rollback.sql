-- Manual rollback only after restoring compatible application code.
-- Existing revision JSON, attempts, answers and catalog functions are preserved.
drop function if exists public.de_exam_v8_hearing_control(uuid,text);
drop function if exists public.de_exam_v8_hearing_transcript(uuid,integer,text);
drop function if exists public.de_exam_v8_hearing_script(text,text,integer,uuid);
alter table de_exam_v8.attempts drop column if exists technical_original_deadline;
alter table de_exam_v8.attempts drop column if exists technical_paused_at;
