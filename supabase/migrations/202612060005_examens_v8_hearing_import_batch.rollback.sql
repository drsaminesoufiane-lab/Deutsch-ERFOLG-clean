-- Roll back only migration 005. Run after backup and after disabling the import/queue UI.
drop function if exists public.de_exam_v8_hearing_missing();
drop function if exists public.de_exam_v8_hearing_import_reserve(text,text,text,text,text,bigint,integer,integer,integer,integer,jsonb,uuid);
