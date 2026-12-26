-- Proposal only. Run before enabling separate skill revisions; no content or grants changed.
begin;
do $patch$
declare d text;
begin
 select pg_get_functiondef('de_exam_v8.validate_catalog_number()'::regprocedure) into d;
 if position('where r.model<>new.model and rp.provider=p and r.level=new.level' in d)=0
  or position('hashtextextended(''de-exam-v8-number:''||p||'':''||new.level||'':''||n,0)' in d)=0 then
  raise exception 'catalog_number_contract_changed';
 end if;
 -- A collaborator migration may already have added the skill predicate.
 if position('and coalesce(nullif(r.content->>''skill'',''''),''lesen'')=s' in d)=0 then
  d:=replace(d,'where r.model<>new.model and rp.provider=p and r.level=new.level',
   'where r.model<>new.model and rp.provider=p and r.level=new.level and coalesce(nullif(r.content->>''skill'',''''),''lesen'')=s');
 end if;
 d:=replace(d,'hashtextextended(''de-exam-v8-number:''||p||'':''||new.level||'':''||n,0)',
  'hashtextextended(''de-exam-v8-number:''||p||'':''||new.level||'':''||s||'':''||n,0)');
 execute d;
end $patch$;
commit;
