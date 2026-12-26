-- Manual rollback after reverting the application and stopping the producer's sync.
-- Preserve all new bindings, intents, assets and audit metadata for reconciliation.
begin;
drop trigger hearing_reuse_review on de_exam_v8.hearing_asset_links;
drop trigger hearing_bind_review on de_exam_v8.hearing_assets;
drop trigger hearing_review_publication on de_exam_v8.hearing_assets;
drop trigger hearing_attempt_ready on de_exam_v8.attempts;
drop trigger hearing_verified_publication on de_exam_v8.revisions;
revoke execute on function public.de_exam_v8_available_catalog(text,text,text),
 public.de_exam_v8_hearing_auto_authorize(uuid,boolean),
 public.de_exam_v8_hearing_sync_targets(jsonb,text,text),public.de_exam_v8_hearing_sync_commit(jsonb,jsonb)
 from public,anon,authenticated,service_role;
drop function public.de_exam_v8(text,jsonb);
drop function public.de_exam_v8_skill_catalog(text,text,text);
drop function public.de_exam_v8_hearing_asset_for_student(text,text,integer,uuid);
alter function public.de_exam_v8_before_hearing_gate(text,jsonb) rename to de_exam_v8;
alter function public.de_exam_v8_skill_catalog_before_hearing_gate(text,text,text) rename to de_exam_v8_skill_catalog;
alter function public.de_exam_v8_hearing_asset_before_gate(text,text,integer,uuid) rename to de_exam_v8_hearing_asset_for_student;
grant execute on function public.de_exam_v8(text,jsonb),public.de_exam_v8_skill_catalog(text,text,text),
 public.de_exam_v8_hearing_asset_for_student(text,text,integer,uuid) to authenticated;
do $restore$
declare d text;
begin
 if to_regclass('de_exam_v8.hearing_guard_backup') is not null then
  execute 'select definition from de_exam_v8.hearing_guard_backup' into strict d;
  execute d;
 end if;
end $restore$;
commit;
