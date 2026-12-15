-- Defense in depth for metadata tables created by the V8 hearing library migration.
-- Direct anon/authenticated grants remain revoked; access continues only through audited RPCs.
begin;
alter table de_exam_v8.hearing_assets enable row level security;
alter table de_exam_v8.hearing_asset_links enable row level security;
alter table de_exam_v8.hearing_production_queue enable row level security;
alter table de_exam_v8.hearing_production_calls enable row level security;
alter table de_exam_v8.hearing_cloudinary_monthly_delivery enable row level security;
commit;
