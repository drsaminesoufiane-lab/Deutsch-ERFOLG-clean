# TELC/Goethe/ÖSD V8 database rollout (draft)

No production migration has been run. Review this plan before applying anything.

## Apply order

Use one reviewed transaction/batch in this order after taking a Supabase backup:

1. `202612060001_examens_v8_hearing_script.sql`
2. `202612060003_examens_v8_open_productions.sql`
3. `202612060004_examens_v8_hearing_library.sql`
4. `202612060005_examens_v8_hearing_import_batch.sql`

These files add hearing scripts/control, written/oral evaluation metadata, the Cloudinary reference library and quota counters, then manual import and the administrator's missing-audio list. No audio bytes are written to Supabase. Uploads stay in Cloudinary as authenticated resources.

Before applying, check that the exact database already has the prerequisite `de_exam_v8` schema, `revisions`, `attempts`, and the public functions used here: `admin_my_access()`, `de_exam_v51_full()`. The migrations also assume `public.profiles(id, role)` exists. Stop if any signature differs.

## Verification

After applying, run `202612060005_examens_v8_hearing_verify.sql` in the Supabase SQL editor using a read-only/privileged inspection session. Expected results:

- all named tables and functions are present;
- the bytea-column query returns zero rows;
- the published-hearing-parts query returns zero rows;
- anon production and authenticated import execution checks are false;
- authenticated student lookup is true;
- catalogue counts match the intended content set.

Also make an authenticated admin-only test with one short MP3 and one unpublished exercise, then verify its metadata and approval gate. A student test should confirm approved files stream and missing/unapproved files are denied. These smoke tests should use a staging project before production.

## Rollback procedure

1. Stop Hören production and hide the new catalog actions. Do not delete Cloudinary assets during database rollback.
2. Export the tables listed below and the relevant revision JSON before dropping anything. Keep a copy of `de_exam_v8.revisions.content` because it contains source scripts and exam data.
3. If only migration 005 was applied, run `202612060005_examens_v8_hearing_import_batch.rollback.sql`.
4. For a full V8 rollback, restore compatible application code first, then run the separately reviewed `202612060004_examens_v8_hearing_library.rollback.sql`, `202612060003_examens_v8_open_productions.rollback.sql`, and finally `202612060001_examens_v8_hearing_script.rollback.sql` in reverse order. Do not drop existing `revisions` or `attempts` tables.
5. Keep the Cloudinary assets until the owner confirms whether to retain or delete them. Supabase metadata deletion makes those objects orphaned; it does not remove the files.
6. Re-run read-only verification and confirm the existing exam catalog, student history, answers, coins, XP and results still work.

The rollback scripts intentionally leave `revisions.content` and existing attempt answers intact. Removing a JSON key or dropping a column is a separate data-loss decision and is not automated here.

## Backup tables

Before a full rollback, export at minimum:

- `de_exam_v8.hearing_assets`
- `de_exam_v8.hearing_asset_links`
- `de_exam_v8.hearing_production_calls`
- `de_exam_v8.hearing_production_queue`
- `de_exam_v8.hearing_cloudinary_monthly_delivery`
- `de_exam_v8.open_evaluations`
- `de_exam_v8.revisions` rows where `content->>'skill'` is `hoeren`, `schreiben` or `sprechen`

## Cloudinary and bandwidth notes

Authenticated Cloudinary delivery is proxied through the student's authorized API route. The response streams and supports byte ranges; the route no longer buffers the whole file in Vercel memory. Vercel egress still carries bytes under this free-plan design. Short-lived Cloudinary token delivery requires a higher Cloudinary plan, so it is not enabled. The browser keeps successful audio in its per-session cache to avoid repeat downloads. The monthly app-side byte cap is an additional guard, not a Cloudinary guarantee; the DE AI Monitor also reads Cloudinary's account usage API, whose totals may update with delay.
