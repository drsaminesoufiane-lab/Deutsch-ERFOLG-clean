-- Roll back library metadata after backup. Cloudinary objects remain untouched.
drop trigger if exists exam_v8_hearing_publication_guard on de_exam_v8.revisions;
drop function if exists de_exam_v8.guard_hearing_publication();
drop function if exists public.de_exam_v8_hearing_asset_for_student(text,text,integer,uuid);
drop function if exists public.de_exam_v8_hearing_delivery_release(bigint);
drop function if exists public.de_exam_v8_hearing_delivery_reserve(bigint);
drop function if exists public.de_exam_v8_hearing_library_monitor();
drop function if exists public.de_exam_v8_hearing_library(uuid);
drop function if exists public.de_exam_v8_hearing_asset_link(uuid,jsonb);
drop function if exists public.de_exam_v8_hearing_asset_review(uuid,boolean,text,jsonb,uuid);
drop function if exists public.de_exam_v8_hearing_production_finish(uuid,boolean,bigint,integer,text,text,bigint,text,numeric);
drop function if exists public.de_exam_v8_hearing_production_reserve(text,text,text,text,jsonb,text,boolean,jsonb,uuid);
drop function if exists public.de_exam_v8_hearing_admin_script(uuid,integer);
drop table if exists de_exam_v8.hearing_production_queue;
drop table if exists de_exam_v8.hearing_production_calls;
drop table if exists de_exam_v8.hearing_asset_links;
drop table if exists de_exam_v8.hearing_cloudinary_monthly_delivery;
drop table if exists de_exam_v8.hearing_assets;
