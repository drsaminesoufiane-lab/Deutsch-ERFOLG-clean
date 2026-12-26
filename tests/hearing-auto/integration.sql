\set ON_ERROR_STOP on
select set_config('test.uid','11111111-1111-1111-1111-111111111111',false);
insert into public.profiles values('11111111-1111-1111-1111-111111111111','admin');
insert into public.admin_access values('11111111-1111-1111-1111-111111111111',true);
do $$begin
 if position('max(score)' in pg_get_functiondef('public.de_exam_v8_before_hearing_gate(text,jsonb)'::regprocedure))=0 then
  raise exception 'Student catalog repair missing';
 end if;
end $$;
insert into de_exam_v8.revisions(id,model,revision,providers,level,content)
select '22222222-2222-2222-2222-222222222222','test-model',1,array['goethe'],'b1',
jsonb_build_object('skill','hoeren','title','Test','minutes',10,'pass',60,'exam_group_id','goethe-test',
 'parts',jsonb_build_array(jsonb_build_object('title','Teil 1','instruction','Hören Sie','audio_transcript','Der Bus kommt.',
 'audio_script',jsonb_build_object('style','klar','speakers',jsonb_build_array(jsonb_build_object('speaker','A','voice','de-natural-clear')),
 'turns',jsonb_build_array(jsonb_build_object('speaker','A','text','Der Bus kommt.'))),
 'audio_translations',jsonb_build_object('fr','a','en','b','ar','c'),
 'translations','{"fr":{"instruction":"a"},"en":{"instruction":"b"},"ar":{"instruction":"c"}}'::jsonb,
 'questions',jsonb_build_array(jsonb_build_object('id','q1','prompt','Wann?','why','Beleg','evidence','Der Bus kommt.',
 'options',jsonb_build_array('A','B'),'answer',0,'translations',
 '{"fr":{"prompt":"a","why":"a","options":["a","b"]},"en":{"prompt":"a","why":"a","options":["a","b"]},"ar":{"prompt":"a","why":"a","options":["a","b"]}}'::jsonb)))));
select public.de_exam_v8_hearing_auto_authorize('22222222-2222-2222-2222-222222222222',true);
select public.de_exam_v8_hearing_sync_targets('[{"provider":"goethe","package":"goethe-test","part":1}]','b1',repeat('a',64));
select de_exam_v8.hearing_ready('22222222-2222-2222-2222-222222222222') as before_ready;
select public.de_exam_v8_hearing_sync_commit(
 jsonb_build_object('fingerprint',repeat('a',64),'reference',jsonb_build_object('public_id','deutsch-erfolg/hoeren/'||repeat('a',64),'sha256',repeat('b',64),'version',123,'asset_id','test','bytes',2048),
 'generation',jsonb_build_object('model','gemini-3.8-flash-lite-tts','level','b1','voices','{}'::jsonb),'quality','{"state":"automated-approved","metrics":{"seconds":10}}'::jsonb),
 (select jsonb_build_array(jsonb_build_object('revision',id,'part',0,'script',content->'parts'->0->'audio_script')) from de_exam_v8.revisions where model='test-model'));
do $$begin
 if exists(select 1 from de_exam_v8.revisions where published) then raise exception 'Publication avant écoute'; end if;
end $$;
update de_exam_v8.hearing_assets set state='approved',reviewed_by='11111111-1111-1111-1111-111111111111';
select published,de_exam_v8.hearing_ready(id) as ready from de_exam_v8.revisions;
select public.de_exam_v8_hearing_sync_commit(
 jsonb_build_object('fingerprint',repeat('a',64),'reference',jsonb_build_object('public_id','deutsch-erfolg/hoeren/'||repeat('a',64),'sha256',repeat('b',64),'version',123,'asset_id','test','bytes',2048),
 'generation',jsonb_build_object('model','gemini-3.8-flash-lite-tts','level','b1','voices','{}'::jsonb),'quality','{"state":"automated-approved","metrics":{"seconds":10}}'::jsonb),
 (select jsonb_build_array(jsonb_build_object('revision',id,'part',0,'script',content->'parts'->0->'audio_script')) from de_exam_v8.revisions where model='test-model'));
select count(*) as assets from de_exam_v8.hearing_assets;
do $$
begin
 if not (select published and de_exam_v8.hearing_ready(id) from de_exam_v8.revisions where model='test-model') then
  raise exception 'Publication automatique attendue';
 end if;
 if (select count(*) from de_exam_v8.hearing_assets)<>1 then raise exception 'Duplication audio'; end if;
 if (select count(*) from de_exam_v8.hearing_asset_links)<>1 then raise exception 'Duplication lien'; end if;
 if has_function_privilege('authenticated','public.de_exam_v8_hearing_sync_commit(jsonb,jsonb)','EXECUTE')
 or has_function_privilege('anon','public.de_exam_v8_hearing_sync_targets(jsonb,text,text)','EXECUTE') then
  raise exception 'Permissions de synchronisation trop larges';
 end if;
end $$;
