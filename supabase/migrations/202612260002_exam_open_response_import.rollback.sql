-- Restore the exact editor definition captured at installation.
begin;
do $rollback$
declare d text; expected_hash text;
begin
 select definition,installed_hash into strict d,expected_hash from de_exam_v8.open_response_editor_backup where singleton;
 if expected_hash is null or expected_hash<>md5(pg_get_functiondef('public.de_exam_v8_editor(text,jsonb)'::regprocedure)) then
  raise exception 'editor_changed_since_installation'; end if;
 if d not like 'CREATE OR REPLACE FUNCTION public.de_exam_v8_editor(action text, arg jsonb%' then
  raise exception 'invalid_editor_backup'; end if;
 execute d;
end $rollback$;
drop table de_exam_v8.open_response_editor_backup;
commit;
