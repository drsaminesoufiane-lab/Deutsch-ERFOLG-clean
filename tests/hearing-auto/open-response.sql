-- Run in the isolated fixture after installing the editor and migration 002.
-- All changes are rolled back. Requires a synthetic authenticated owner.
begin;
do $test$
declare doc jsonb; bad jsonb; id jsonb;
begin
 doc:='{"model":"test-b1-schreiben","providers":["goethe"],"level":"b1","free_access":false,
 "content":{"skill":"schreiben","title":"Test","minutes":60,"pass":60,
 "parts":[{"title":"Teil 1","instruction":"Schreiben Sie.","texts":[],
 "questions":[{"id":"q1","prompt":"Schreiben Sie eine E-Mail.","response_type":"text",
 "rubric":["Erfüllung"],"translations":{"fr":{"prompt":"Écrivez."},"en":{"prompt":"Write."},"ar":{"prompt":"اكتب."}}}]}]}}'::jsonb;
 id:=public.de_exam_v8_editor('save',doc);
 if id is null then raise exception 'open response not saved'; end if;
 bad:=jsonb_set(doc,'{model}','"bad-open"');
 bad:=jsonb_set(bad,'{content,parts,0,questions,0,rubric}','[]');
 begin
  perform public.de_exam_v8_editor('save',bad);
  raise exception 'missing rubric accepted';
 exception when others then
  if sqlerrm<>'invalid_open_rubric' then raise; end if;
 end;
 bad:=jsonb_set(doc,'{model}','"bad-audio"');
 bad:=jsonb_set(bad,'{content,skill}','"sprechen"');
 begin
  perform public.de_exam_v8_editor('save',bad);
  raise exception 'incorrect response type accepted';
 exception when others then
  if sqlerrm<>'invalid_open_question' then raise; end if;
 end;
 if has_function_privilege('anon','public.de_exam_v8_editor(text,jsonb)','EXECUTE') then
  raise exception 'anonymous editor access'; end if;
end $test$;
rollback;
