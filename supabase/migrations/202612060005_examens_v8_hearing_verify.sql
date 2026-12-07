-- Run only after the approved migrations have been applied.
-- Each query is read-only; expected mismatches are documented in the rollout plan.

-- 1. Migration objects exist.
select to_regclass('de_exam_v8.hearing_assets') as hearing_assets,
       to_regclass('de_exam_v8.hearing_asset_links') as hearing_asset_links,
       to_regclass('de_exam_v8.hearing_production_queue') as hearing_production_queue,
       to_regprocedure('public.de_exam_v8_hearing_asset_for_student(text,text,integer,uuid)') as student_audio_lookup,
       to_regprocedure('public.de_exam_v8_hearing_import_reserve(text,text,text,text,text,bigint,integer,integer,integer,integer,jsonb,uuid)') as import_reservation,
       to_regprocedure('public.de_exam_v8_hearing_missing()') as missing_audio_list;

-- 2. Supabase has metadata columns only; this should return zero bytea columns.
select table_name, column_name, data_type
from information_schema.columns
where table_schema='de_exam_v8'
  and table_name in ('hearing_assets','hearing_asset_links','hearing_production_queue','hearing_production_calls','hearing_cloudinary_monthly_delivery')
  and data_type='bytea';

-- 3. Find audio metadata that cannot be streamed or is not in the expected format.
select id, state, object_key, byte_size, duration_ms, sample_rate, bitrate_kbps, channels
from de_exam_v8.hearing_assets
where state in ('review','approved')
  and (object_key !~ '^deutsch-erfolg/hoeren/[a-f0-9-]+$'
       or byte_size is null or duration_ms is null
       or sample_rate<>24000 or bitrate_kbps<>64 or channels<>1);

-- 4. Publication guard: expected zero published Hören parts without an approved asset.
select r.id as revision, r.content->>'title' as title, x.n-1 as part
from de_exam_v8.revisions r
cross join lateral jsonb_array_elements(r.content->'parts') with ordinality x(value,n)
where r.published and r.content->>'skill'='hoeren'
  and not exists (
    select 1 from de_exam_v8.hearing_asset_links l
    join de_exam_v8.hearing_assets a on a.id=l.asset and a.state='approved'
    where l.revision=r.id and l.part=x.n-1
  );

-- 5. Current production and delivery counters.
select public.de_exam_v8_hearing_library_monitor() as hearing_monitor;
select usage_month, delivered_bytes, updated_at
from de_exam_v8.hearing_cloudinary_monthly_delivery
order by usage_month desc limit 6;

-- 6. Validate grants. These should be true for their intended roles.
select has_function_privilege('authenticated','public.de_exam_v8_hearing_asset_for_student(text,text,integer,uuid)','execute') as student_lookup_allowed,
       has_function_privilege('anon','public.de_exam_v8_hearing_production_reserve(text,text,text,text,jsonb,text,boolean,jsonb,uuid)','execute') as anon_production_allowed,
       has_function_privilege('authenticated','public.de_exam_v8_hearing_import_reserve(text,text,text,text,text,bigint,integer,integer,integer,integer,jsonb,uuid)','execute') as student_import_allowed;

-- 7. Coverage in each catalogue; compare counts with the admin's source inventory.
select level, content->>'skill' as skill, count(*) as published_revisions
from de_exam_v8.revisions
where published
group by level, content->>'skill'
order by level, skill;
