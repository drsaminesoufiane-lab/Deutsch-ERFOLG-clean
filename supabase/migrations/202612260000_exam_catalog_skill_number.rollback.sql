-- Restore the exact prior definition. Refuse new conflicts if the old guard did not distinguish skills.
begin;
do $patch$
declare d text; conflicts jsonb;
begin
 select definition,existing_conflicts into strict d,conflicts from de_exam_v8.catalog_number_guard_backup where singleton;
 if position('and coalesce(nullif(r.content->>''skill'',''''),''lesen'')=s' in d)=0 and exists(
  select 1 from (
   select concat_ws(':',p,r.level,r.content->>'catalog_number') k,jsonb_agg(distinct r.model) models
   from de_exam_v8.revisions r cross join lateral unnest(r.providers) p
   group by p,r.level,r.content->>'catalog_number' having count(distinct r.model)>1
  ) s where not (coalesce(conflicts->s.k,'[]'::jsonb) @> s.models)
 ) then raise exception 'new_catalog_number_conflicts'; end if;
 execute d;
end $patch$;
drop table de_exam_v8.catalog_number_guard_backup;
commit;
