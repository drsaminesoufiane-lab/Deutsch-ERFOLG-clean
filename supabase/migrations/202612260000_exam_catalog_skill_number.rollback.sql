-- Manual rollback only. Refuses if separate skill models now share a number.
begin;
do $patch$
declare d text;
begin
 if exists(select 1 from de_exam_v8.revisions r cross join lateral unnest(r.providers) p
   group by p,r.level,r.content->>'catalog_number' having count(distinct r.model)>1) then
  raise exception 'catalog_numbers_now_shared_by_skills';
 end if;
 select pg_get_functiondef('de_exam_v8.validate_catalog_number()'::regprocedure) into d;
 d:=replace(d,' and coalesce(nullif(r.content->>''skill'',''''),''lesen'')=s','');
 d:=replace(d,'hashtextextended(''de-exam-v8-number:''||p||'':''||new.level||'':''||s||'':''||n,0)',
  'hashtextextended(''de-exam-v8-number:''||p||'':''||new.level||'':''||n,0)');
 execute d;
end $patch$;
commit;
