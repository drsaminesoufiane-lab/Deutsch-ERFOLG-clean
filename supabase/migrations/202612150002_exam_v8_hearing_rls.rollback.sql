-- Roll back only the additional RLS flag; grants remain revoked and no data is changed.
begin;
alter table de_exam_v8.hearing_assets disable row level security;
alter table de_exam_v8.hearing_asset_links disable row level security;
alter table de_exam_v8.hearing_production_queue disable row level security;
alter table de_exam_v8.hearing_production_calls disable row level security;
alter table de_exam_v8.hearing_cloudinary_monthly_delivery disable row level security;
commit;
