-- Proposal only. Preserve the exact prior function, including changes made by collaborators.
begin;
create table de_exam_v8.catalog_number_guard_backup (
 singleton boolean primary key default true check(singleton),
 definition text not null,
 existing_conflicts jsonb not null
);
alter table de_exam_v8.catalog_number_guard_backup enable row level security;
revoke all on de_exam_v8.catalog_number_guard_backup from public,anon,authenticated,service_role;
do $patch$
declare d text; conflicts jsonb;
begin
 select pg_get_functiondef('de_exam_v8.validate_catalog_number()'::regprocedure) into d;
 if position('where r.model<>new.model and rp.provider=p and r.level=new.level' in d)=0
  or position('hashtextextended(''de-exam-v8-number:''||p||'':''||new.level||'':''||n,0)' in d)=0 then
  raise exception 'catalog_number_contract_changed';
 end if;
 select coalesce(jsonb_object_agg(k,models),'{}'::jsonb) into conflicts from (
  select concat_ws(':',p,r.level,r.content->>'catalog_number') k,jsonb_agg(distinct r.model) models
  from de_exam_v8.revisions r cross join lateral unnest(r.providers) p
  group by p,r.level,r.content->>'catalog_number' having count(distinct r.model)>1
 ) s;
 insert into de_exam_v8.catalog_number_guard_backup values(true,d,conflicts);
 if position('and coalesce(nullif(r.content->>''skill'',''''),''lesen'')=s' in d)=0 then
  d:=replace(d,'where r.model<>new.model and rp.provider=p and r.level=new.level',
   'where r.model<>new.model and rp.provider=p and r.level=new.level and coalesce(nullif(r.content->>''skill'',''''),''lesen'')=s');
 end if;
 d:=replace(d,'hashtextextended(''de-exam-v8-number:''||p||'':''||new.level||'':''||n,0)',
  'hashtextextended(''de-exam-v8-number:''||p||'':''||new.level||'':''||s||'':''||n,0)');
 execute d;
end $patch$;
commit;
