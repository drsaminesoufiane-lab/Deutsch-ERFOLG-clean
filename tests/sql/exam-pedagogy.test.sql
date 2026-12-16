-- Run after the fixture and migration, on isolated local PostgreSQL only.
insert into auth.users values ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002'),('00000000-0000-0000-0000-000000000003');
insert into public.profiles values ('00000000-0000-0000-0000-000000000001','admin'),('00000000-0000-0000-0000-000000000002','admin'),('00000000-0000-0000-0000-000000000003','student');
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
insert into public.admin_access values ('00000000-0000-0000-0000-000000000001',true,'{}'),('00000000-0000-0000-0000-000000000002',false,array['exam_editor']);
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
do $test$
begin
 begin
  perform public.de_exam_v8_pedagogy('list','{}');
  raise exception 'student access unexpectedly allowed';
 exception when insufficient_privilege then null; end;
end $test$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false);
do $test$
declare doc jsonb; tr jsonb; rid uuid; second_id uuid;
begin
 tr:='{"fr":{"instruction":"Consigne","prompt":"Question","why":"Explication","options":["Oui","Non"],"texts":["Le train part aujourd’hui."],"titles":["Texte"]},"en":{"instruction":"Instruction","prompt":"Question","why":"Reason","options":["Yes","No"],"texts":["The train leaves today."],"titles":["Text"]},"ar":{"instruction":"تعليمات","prompt":"سؤال","why":"سبب","options":["نعم","لا"],"texts":["يغادر القطار اليوم."],"titles":["نص"]}}';
 doc:=jsonb_build_object('title','Modelltest 01','catalog_number',1,'skill','lesen','minutes',30,'pass',60,'parts',
  jsonb_build_array(jsonb_build_object('title','Teil 1','instruction','Lesen','translations',tr,'texts',jsonb_build_array(jsonb_build_object('title','Text','body','Der Zug fährt heute.')),
  'questions',jsonb_build_array(jsonb_build_object('id','q1','prompt','Wann?','options',jsonb_build_array('Heute','Morgen'),'answer',0,'why','Im Text steht heute.','evidence','fährt heute','translations',tr)))));
 begin
  update public.admin_access set permissions='{}' where false;
 exception when insufficient_privilege then null; end;
 rid:=(public.de_exam_v8_pedagogy('save',jsonb_build_object('model','goethe-b1-lesen-01','level','b1','providers',jsonb_build_array('goethe'),'free_access',false,'content',doc))#>>'{}')::uuid;
 second_id:=(public.de_exam_v8_pedagogy('save',jsonb_build_object('model','goethe-b1-schreiben-01','level','b1','providers',jsonb_build_array('goethe'),'free_access',false,'content',jsonb_set(doc,'{skill}','"schreiben"')))#>>'{}')::uuid;
 begin
  perform public.de_exam_v8_pedagogy('save',jsonb_build_object('model','new-b2','level','b2','providers',jsonb_build_array('goethe'),'free_access',false,'content',doc));
  raise exception 'new B2 unexpectedly allowed';
 exception when raise_exception then if sqlerrm<>'new_b2_subjects_disabled' then raise; end if; end;
 begin
  perform public.de_exam_v8_pedagogy('publish',jsonb_build_object('id',rid,'workflow_version',1));
  raise exception 'editor publication unexpectedly allowed';
 exception when insufficient_privilege then null; end;
 perform public.de_exam_v8_pedagogy('submit',jsonb_build_object('id',rid,'workflow_version',1));
 begin
  perform public.de_exam_v8_pedagogy('save',jsonb_build_object('revision_id',rid,'workflow_version',1,'model','goethe-b1-lesen-01','level','b1','providers',jsonb_build_array('goethe'),'free_access',false,'content',doc));
  raise exception 'stale save unexpectedly allowed';
 exception when raise_exception then if sqlerrm<>'draft_version_conflict' then raise; end if; end;
 perform set_config('test.revision',rid::text,false);
end $test$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
select public.de_exam_v8_pedagogy('publish',jsonb_build_object('id',current_setting('test.revision'),'workflow_version',2));
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false);
do $test$
begin
 begin
  perform public.de_exam_v8_pedagogy_hearing_scope(jsonb_build_array(jsonb_build_object('revision',current_setting('test.revision'),'part',0)));
  raise exception 'non hearing scope unexpectedly allowed';
 exception when no_data_found then null; end;
 begin
  perform public.de_exam_v8_pedagogy('request_changes',jsonb_build_object('id',current_setting('test.revision'),'workflow_version',2,'note','test'));
  raise exception 'editor review unexpectedly allowed';
 exception when insufficient_privilege then null; end;
end $test$;
select public.de_exam_v8_pedagogy_hearing_library();
select public.de_exam_v8_pedagogy_hearing_missing();
reset role;
-- The owner-only grant guard also covers writes through other privileged RPCs.
do $test$
begin
 begin
  update public.admin_access set permissions='{}' where user_id='00000000-0000-0000-0000-000000000002';
  raise exception 'mixed permissions unexpectedly allowed';
 exception when insufficient_privilege then null; end;
 if has_function_privilege('anon','public.de_exam_v8_pedagogy(text,jsonb)','execute') then raise exception 'anonymous RPC access'; end if;
end $test$;
do $test$
begin
 begin
  update de_exam_v8.revisions set content=jsonb_set(content,'{title}','"Changed"') where id=current_setting('test.revision')::uuid;
  raise exception 'published mutation unexpectedly allowed';
 exception when insufficient_privilege then null; end;
end $test$;
select 'pedagogy SQL checks passed' as result;
