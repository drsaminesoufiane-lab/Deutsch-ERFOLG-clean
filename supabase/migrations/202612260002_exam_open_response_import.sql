-- Extend only the productive-skills validation path. Keep the existing MCQ path intact.
begin;
create table de_exam_v8.open_response_editor_backup (
 singleton boolean primary key default true check(singleton),
 definition text not null,
 installed_hash text
);
alter table de_exam_v8.open_response_editor_backup enable row level security;
revoke all on de_exam_v8.open_response_editor_backup from public,anon,authenticated,service_role;
do $patch$
declare d text; start_at integer; end_at integer; old_block text; replacement text;
begin
 if not exists(select 1 from pg_proc where oid='public.de_exam_v8_editor(text,jsonb)'::regprocedure
   and prosecdef and coalesce(array_to_string(proconfig,','),'') like '%search_path=%')
   or has_function_privilege('anon','public.de_exam_v8_editor(text,jsonb)','EXECUTE')
   or not has_function_privilege('authenticated','public.de_exam_v8_editor(text,jsonb)','EXECUTE') then
  raise exception 'editor_security_contract_mismatch';
 end if;
 select pg_get_functiondef('public.de_exam_v8_editor(text,jsonb)'::regprocedure) into d;
 start_at:=strpos(d,' for p in select value from jsonb_array_elements(doc->''parts'') loop');
 end_at:=strpos(d,' requested_id:=nullif(arg->>''revision_id'','''')::uuid;');
 if start_at=0 or end_at<=start_at or strpos(substring(d from start_at for end_at-start_at),'raise exception ''invalid_answers''')=0
  or strpos(d,'if action<>''save''')=0 then raise exception 'editor_validation_contract_changed'; end if;
 old_block:=substring(d from start_at for end_at-start_at);
 if strpos(old_block,'jsonb_array_length(p->''texts'')>0')=0
  or strpos(old_block,'if q?''evidence'' and not exists(select 1 from jsonb_array_elements(p->''texts'') t where strpos(t->>''body'',q->>''evidence'')>0) then')=0 then
  raise exception 'editor_evidence contract_changed'; end if;
 -- Listening evidence lives in the transcript, not in the reading texts.
 old_block:=replace(old_block,'jsonb_array_length(p->''texts'')>0',
  '(jsonb_array_length(p->''texts'')>0 or doc->>''skill''=''hoeren'')');
 old_block:=replace(old_block,
  'if q?''evidence'' and not exists(select 1 from jsonb_array_elements(p->''texts'') t where strpos(t->>''body'',q->>''evidence'')>0) then',
  'if q?''evidence'' and not exists(select 1 from jsonb_array_elements(p->''texts'') t where strpos(t->>''body'',q->>''evidence'')>0) and not (coalesce(doc->>''skill''=''hoeren'',false) and exists(select 1 from jsonb_array_elements(coalesce(p->''audio_script''->''turns'',''[]''::jsonb)) t where strpos(t->>''text'',q->>''evidence'')>0)) then');
 replacement:=$body$ if doc->>'skill' in ('schreiben','sprechen') then
  for p in select value from jsonb_array_elements(doc->'parts') loop
   if jsonb_typeof(p->'texts') is distinct from 'array'
    or jsonb_typeof(p->'questions') is distinct from 'array'
    or nullif(btrim(p->>'instruction'),'') is null or nullif(btrim(p->>'title'),'') is null then
    raise exception 'invalid_part'; end if;
   if jsonb_array_length(p->'questions')=0 then raise exception 'invalid_part'; end if;
   if exists(select 1 from jsonb_array_elements(p->'texts') t
     where jsonb_typeof(t->'body') is distinct from 'string' or nullif(btrim(t->>'body'),'') is null) then
    raise exception 'invalid_text'; end if;
   for q in select value from jsonb_array_elements(p->'questions') loop
    if nullif(btrim(q->>'id'),'') is null or q->>'id'=any(ids) or nullif(btrim(q->>'prompt'),'') is null
     or q->>'response_type' is distinct from (case when doc->>'skill'='schreiben' then 'text' else 'audio' end)
     or jsonb_typeof(q->'rubric') is distinct from 'array'
     or (q ? 'options' and jsonb_typeof(q->'options') is distinct from 'array') then raise exception 'invalid_open_question'; end if;
    if coalesce(jsonb_array_length(q->'options'),0)<>0 or (q ? 'answer' and q->'answer'<>'null'::jsonb)
     or not exists(select 1 from jsonb_array_elements(q->'rubric') r where jsonb_typeof(r)='string' and nullif(btrim(r#>>'{}'),'') is not null)
     or exists(select 1 from jsonb_array_elements(q->'rubric') r where jsonb_typeof(r) is distinct from 'string' or nullif(btrim(r#>>'{}'),'') is null)
     or coalesce((q->>'weight')::numeric,1)<=0 then raise exception 'invalid_open_rubric'; end if;
    foreach lang in array array['fr','en','ar'] loop
     if nullif(btrim(q->'translations'->lang->>'prompt'),'') is null then raise exception 'invalid_open_translation'; end if;
    end loop;
    ids:=array_append(ids,q->>'id');
   end loop;
  end loop;
 else
$body$||old_block||E' end if;\n';
 if strpos(d,E'\ndeclare\n')=0 then raise exception 'editor_declaration_changed'; end if;
 insert into de_exam_v8.open_response_editor_backup(singleton,definition)
 values(true,pg_get_functiondef('public.de_exam_v8_editor(text,jsonb)'::regprocedure));
 -- Replace the original block, while the alternative branch uses the adjusted copy.
 d:=overlay(d placing replacement from start_at for end_at-start_at);
 d:=replace(d,E'\ndeclare\n',E'\ndeclare\n lang text;\n');
 execute d;
 update de_exam_v8.open_response_editor_backup
 set installed_hash=md5(pg_get_functiondef('public.de_exam_v8_editor(text,jsonb)'::regprocedure)) where singleton;
end $patch$;
commit;
