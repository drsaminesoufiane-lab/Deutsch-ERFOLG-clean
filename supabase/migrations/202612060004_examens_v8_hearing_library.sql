-- Draft only: authenticated Cloudinary files hold audio bytes; Supabase stores references and metadata only.
create table if not exists de_exam_v8.hearing_assets (
 id uuid primary key default gen_random_uuid(),
 fingerprint text not null,
 generation integer not null default 1,
 object_key text not null unique,
 cloudinary_version bigint,
 cloudinary_asset_id text,
 model text not null,
 level text not null check(level in ('b1','b2')),
 voice_config jsonb not null default '{}',
 content_hash text not null,
 audio_checksum text,
 byte_size bigint,
 duration_ms integer,
 measured_wpm numeric(6,2),
 sample_rate integer not null default 24000,
 bitrate_kbps integer not null default 64,
 channels integer not null default 1,
 mime_type text not null default 'audio/mpeg',
 state text not null check(state in ('queued','generating','review','approved','rejected','failed')),
 generated_at timestamptz,
 reviewed_at timestamptz,
 reviewed_by uuid,
 review_note text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(fingerprint,generation)
);
create index if not exists hearing_assets_state_created on de_exam_v8.hearing_assets(state,created_at);

create table if not exists de_exam_v8.hearing_asset_links (
 revision uuid not null references de_exam_v8.revisions(id) on delete cascade,
 part integer not null check(part>=0),
 asset uuid not null references de_exam_v8.hearing_assets(id),
 created_at timestamptz not null default now(),
 primary key(revision,part)
);
create index if not exists hearing_asset_links_asset on de_exam_v8.hearing_asset_links(asset);

create table if not exists de_exam_v8.hearing_production_calls (
 id bigint generated always as identity primary key,
 called_at timestamptz not null default clock_timestamp(),
 outcome text not null default 'reserved' check(outcome in ('reserved','success','failed')),
 asset uuid references de_exam_v8.hearing_assets(id)
);
create table if not exists de_exam_v8.hearing_production_queue (
 id uuid primary key default gen_random_uuid(),
 requested_by uuid not null,
 revision uuid not null references de_exam_v8.revisions(id) on delete cascade,
 part integer not null check(part>=0),
 fingerprint text not null,
 model text not null,
 state text not null default 'queued' check(state in ('queued','generating','review','approved','failed','cancelled')),
 asset uuid references de_exam_v8.hearing_assets(id),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(revision,part,fingerprint)
);
create table if not exists de_exam_v8.hearing_cloudinary_monthly_delivery (
 usage_month date primary key,
 delivered_bytes bigint not null default 0 check(delivered_bytes>=0),
 updated_at timestamptz not null default now()
);
create index if not exists hearing_production_queue_order on de_exam_v8.hearing_production_queue(state,created_at);

revoke all on de_exam_v8.hearing_assets,de_exam_v8.hearing_asset_links,de_exam_v8.hearing_production_calls,de_exam_v8.hearing_production_queue,de_exam_v8.hearing_cloudinary_monthly_delivery from public,anon,authenticated;

create or replace function public.de_exam_v8_hearing_admin_script(p_revision uuid,p_part integer) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); rv de_exam_v8.revisions; p jsonb; access_doc jsonb; role_name text;
begin
 if u is null then raise exception 'authentication_required' using errcode='42501'; end if;
 select role into role_name from public.profiles where id=u;access_doc:=public.admin_my_access();
 if coalesce(role_name,'')<>'admin' or access_doc is null or (not coalesce((access_doc->>'owner')::boolean,false) and not coalesce(access_doc->'permissions' ? 'courses',false)) then raise exception 'admin_required' using errcode='42501'; end if;
 select * into strict rv from de_exam_v8.revisions where id=p_revision and coalesce(content->>'skill','')='hoeren';
 select value into p from jsonb_array_elements(rv.content->'parts') with ordinality items(value,n) where n=p_part+1;
 if p is null or jsonb_typeof(p->'audio_script')<>'object' then raise exception 'hearing_script_missing'; end if;
 return jsonb_build_object('level',rv.level,'script',p->'audio_script');
end $$;

create or replace function public.de_exam_v8_hearing_production_reserve(
 p_fingerprint text,p_object_key text,p_model text,p_level text,p_voice_config jsonb,p_content_hash text,p_force boolean default false,p_links jsonb default '[]',p_requester uuid default null
) returns jsonb language plpgsql security definer set search_path='' as $$
declare existing de_exam_v8.hearing_assets; asset_row de_exam_v8.hearing_assets; call_count integer; today_count integer; next_gen integer;
begin
 if length(p_fingerprint)<>64 or p_level not in ('b1','b2') or p_model not like 'gemini-%' then raise exception 'invalid_hearing_metadata'; end if;
 perform pg_advisory_xact_lock(hashtextextended('de-exam-v8-hearing-production',0));
 delete from de_exam_v8.hearing_production_calls where called_at<clock_timestamp()-interval '2 days';
 select * into existing from de_exam_v8.hearing_assets where fingerprint=p_fingerprint and state in ('approved','review','generating') order by generation desc limit 1;
 if found and not p_force then return jsonb_build_object('existing',true,'id',existing.id,'state',existing.state,'object_key',existing.object_key); end if;
 select count(*) into call_count from de_exam_v8.hearing_production_calls where called_at>clock_timestamp()-interval '1 minute';
 select count(*) into today_count from de_exam_v8.hearing_production_calls where called_at>date_trunc('day',clock_timestamp() at time zone 'UTC') at time zone 'UTC';
 if call_count>=3 then raise exception 'hearing_rpm_limit'; end if;
 if today_count>=10 then raise exception 'hearing_rpd_limit'; end if;
 select coalesce(max(generation),0)+1 into next_gen from de_exam_v8.hearing_assets where fingerprint=p_fingerprint;
 insert into de_exam_v8.hearing_assets(fingerprint,generation,object_key,model,level,voice_config,content_hash,state)
 values(p_fingerprint,next_gen,p_object_key,p_model,p_level,coalesce(p_voice_config,'{}'),p_content_hash,'generating') returning * into asset_row;
 insert into de_exam_v8.hearing_production_calls(outcome,asset) values('reserved',asset_row.id);
 insert into de_exam_v8.hearing_production_queue(requested_by,revision,part,fingerprint,model,state,asset)
 select p_requester,(x->>'revision')::uuid,(x->>'part')::integer,p_fingerprint,p_model,'generating',asset_row.id
 from jsonb_array_elements(coalesce(p_links,'[]'::jsonb)) x
 on conflict(revision,part,fingerprint) do update set state='generating',asset=excluded.asset,updated_at=now();
 return jsonb_build_object('existing',false,'id',asset_row.id,'state',asset_row.state,'object_key',asset_row.object_key);
end $$;

create or replace function public.de_exam_v8_hearing_production_finish(p_asset uuid,p_success boolean,p_byte_size bigint default null,p_duration_ms integer default null,p_checksum text default null,p_error text default null,p_cloudinary_version bigint default null,p_cloudinary_asset_id text default null,p_measured_wpm numeric default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare a de_exam_v8.hearing_assets;
begin
 update de_exam_v8.hearing_assets set state=case when p_success then 'review' else 'failed' end,byte_size=case when p_success then p_byte_size else null end,duration_ms=case when p_success then p_duration_ms else null end,measured_wpm=case when p_success then p_measured_wpm else null end,audio_checksum=case when p_success then p_checksum else null end,cloudinary_version=case when p_success then p_cloudinary_version else null end,cloudinary_asset_id=case when p_success then p_cloudinary_asset_id else null end,generated_at=case when p_success then now() else generated_at end,updated_at=now() where id=p_asset returning * into a;
 if not found then raise exception 'hearing_asset_not_found'; end if;
 update de_exam_v8.hearing_production_calls set outcome=case when p_success then 'success' else 'failed' end where asset=p_asset;
 update de_exam_v8.hearing_production_queue set state=case when p_success then 'review' else 'failed' end,updated_at=now() where asset=p_asset;
 return jsonb_build_object('id',a.id,'state',a.state);
end $$;

create or replace function public.de_exam_v8_hearing_asset_review(p_asset uuid,p_approve boolean,p_note text default null,p_links jsonb default '[]',p_reviewer uuid default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare a de_exam_v8.hearing_assets; link jsonb; part_doc jsonb;
begin
 select * into strict a from de_exam_v8.hearing_assets where id=p_asset for update;
 if a.state<>'review' then raise exception 'hearing_asset_not_reviewable'; end if;
 if p_approve then
  if jsonb_typeof(p_links)<>'array' then raise exception 'invalid_hearing_links'; end if;
  for link in select value from jsonb_array_elements(p_links) loop
   select value into strict part_doc from de_exam_v8.revisions r cross join lateral jsonb_array_elements(r.content->'parts') with ordinality x(value,n)
    where r.id=(link->>'revision')::uuid and coalesce(r.content->>'skill','')='hoeren' and (x.n-1)=(link->>'part')::integer;
   if part_doc->'audio_script' is null then raise exception 'hearing_script_missing'; end if;
   insert into de_exam_v8.hearing_asset_links(revision,part,asset) values((link->>'revision')::uuid,(link->>'part')::integer,p_asset)
    on conflict(revision,part) do update set asset=excluded.asset,created_at=now();
   update de_exam_v8.hearing_production_queue set state='approved',updated_at=now() where revision=(link->>'revision')::uuid and part=(link->>'part')::integer and asset=p_asset;
  end loop;
 end if;
 update de_exam_v8.hearing_assets set state=case when p_approve then 'approved' else 'rejected' end,reviewed_at=now(),reviewed_by=p_reviewer,review_note=p_note,updated_at=now() where id=p_asset returning * into a;
 return jsonb_build_object('id',a.id,'state',a.state);
end $$;

create or replace function public.de_exam_v8_hearing_asset_link(p_asset uuid,p_links jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare a de_exam_v8.hearing_assets; link jsonb; p jsonb;
begin
 select * into strict a from de_exam_v8.hearing_assets where id=p_asset and state='approved';
 if jsonb_typeof(p_links)<>'array' or jsonb_array_length(p_links)=0 then raise exception 'invalid_hearing_links'; end if;
 for link in select value from jsonb_array_elements(p_links) loop
  select value into strict p from de_exam_v8.revisions r cross join lateral jsonb_array_elements(r.content->'parts') with ordinality x(value,n)
   where r.id=(link->>'revision')::uuid and coalesce(r.content->>'skill','')='hoeren' and (x.n-1)=(link->>'part')::integer;
  if p->'audio_script' is null then raise exception 'hearing_script_missing'; end if;
  insert into de_exam_v8.hearing_asset_links(revision,part,asset) values((link->>'revision')::uuid,(link->>'part')::integer,a.id)
   on conflict(revision,part) do update set asset=excluded.asset,created_at=now();
 end loop;
 return jsonb_build_object('asset',a.id,'linked',jsonb_array_length(p_links));
end $$;

create or replace function public.de_exam_v8_hearing_library(p_revision uuid default null) returns jsonb
language sql security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',a.id,'fingerprint',a.fingerprint,'generation',a.generation,'object_key',a.object_key,'cloudinary_version',a.cloudinary_version,'cloudinary_asset_id',a.cloudinary_asset_id,'model',a.model,'level',a.level,'voice_config',a.voice_config,'content_hash',a.content_hash,'audio_checksum',a.audio_checksum,'byte_size',a.byte_size,'duration_ms',a.duration_ms,'measured_wpm',a.measured_wpm,'sample_rate',a.sample_rate,'bitrate_kbps',a.bitrate_kbps,'channels',a.channels,'state',a.state,'created_at',a.created_at,'reviewed_at',a.reviewed_at,'review_note',a.review_note,'links',(select coalesce(jsonb_agg(jsonb_build_object('revision',l.revision,'part',l.part)),'[]') from de_exam_v8.hearing_asset_links l where l.asset=a.id)) order by a.created_at desc),'[]')
 from de_exam_v8.hearing_assets a where p_revision is null or exists(select 1 from de_exam_v8.hearing_asset_links l where l.asset=a.id and l.revision=p_revision)
$$;

create or replace function public.de_exam_v8_hearing_library_monitor() returns jsonb
language sql security definer set search_path='' as $$
 select jsonb_build_object(
  'callsToday',(select count(*) from de_exam_v8.hearing_production_calls where called_at>=date_trunc('day',clock_timestamp() at time zone 'UTC') at time zone 'UTC'),
  'callsLastMinute',(select count(*) from de_exam_v8.hearing_production_calls where called_at>=clock_timestamp()-interval '1 minute'),
  'pendingReview',(select count(*) from de_exam_v8.hearing_assets where state='review'),
  'approved',(select count(*) from de_exam_v8.hearing_assets where state='approved'),
  'bytes',(select coalesce(sum(byte_size),0) from de_exam_v8.hearing_assets where state in ('review','approved')),
  'deliveredBytesThisMonth',(select coalesce(delivered_bytes,0) from de_exam_v8.hearing_cloudinary_monthly_delivery where usage_month=date_trunc('month',now())::date),
  'hearingBudgetBytes',(10::bigint*1024*1024*1024),
  'failedToday',(select count(*) from de_exam_v8.hearing_production_calls where outcome='failed' and called_at>=date_trunc('day',clock_timestamp() at time zone 'UTC') at time zone 'UTC')
 )
$$;

create or replace function public.de_exam_v8_hearing_delivery_reserve(p_bytes bigint) returns jsonb
language plpgsql security definer set search_path='' as $$
declare month_start date:=date_trunc('month',clock_timestamp())::date; used bigint; library_bytes bigint; cap bigint:=10::bigint*1024*1024*1024;
begin
 if p_bytes<0 or p_bytes>100000000 then raise exception 'invalid_hearing_delivery_size'; end if;
 perform pg_advisory_xact_lock(hashtextextended('de-exam-v8-hearing-cloudinary-budget:'||month_start::text,0));
 insert into de_exam_v8.hearing_cloudinary_monthly_delivery(usage_month) values(month_start) on conflict do nothing;
 select delivered_bytes into used from de_exam_v8.hearing_cloudinary_monthly_delivery where usage_month=month_start for update;
 select coalesce(sum(byte_size),0) into library_bytes from de_exam_v8.hearing_assets where state in ('review','approved');
 if used+library_bytes+p_bytes>cap then raise exception 'hearing_cloudinary_budget_exhausted' using errcode='54000'; end if;
 update de_exam_v8.hearing_cloudinary_monthly_delivery set delivered_bytes=delivered_bytes+p_bytes,updated_at=now() where usage_month=month_start returning delivered_bytes into used;
 return jsonb_build_object('deliveredBytes',used,'storedBytes',library_bytes,'budgetBytes',cap);
end $$;

create or replace function public.de_exam_v8_hearing_delivery_release(p_bytes bigint) returns void
language plpgsql security definer set search_path='' as $$
declare month_start date:=date_trunc('month',clock_timestamp())::date;
begin
 if p_bytes<0 then raise exception 'invalid_hearing_delivery_size'; end if;
 perform pg_advisory_xact_lock(hashtextextended('de-exam-v8-hearing-cloudinary-budget:'||month_start::text,0));
 update de_exam_v8.hearing_cloudinary_monthly_delivery
 set delivered_bytes=greatest(0,delivered_bytes-p_bytes),updated_at=now()
 where usage_month=month_start;
end $$;

create or replace function public.de_exam_v8_hearing_asset_for_student(p_revision text,p_provider text,p_part integer,p_attempt uuid default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); rv de_exam_v8.revisions; a de_exam_v8.hearing_assets; full_access boolean; attempt_row de_exam_v8.attempts;
begin
 if u is null then raise exception 'authentication_required' using errcode='42501'; end if;
 full_access:=public.de_exam_v51_full(); if full_access is null then raise exception 'access_unverifiable' using errcode='42501'; end if;
 select * into strict rv from de_exam_v8.revisions where id::text=p_revision and published and p_provider=any(providers);
 if coalesce(rv.content->>'skill','')<>'hoeren' then raise exception 'not_a_hearing_exercise'; end if;
 if not full_access and not rv.free_access then raise exception 'subscription_required' using errcode='42501'; end if;
 if p_attempt is not null then select * into strict attempt_row from de_exam_v8.attempts where id=p_attempt and student=u and revision=rv.id and provider=p_provider and finished is null; end if;
 select a.* into strict a from de_exam_v8.hearing_asset_links l join de_exam_v8.hearing_assets a on a.id=l.asset where l.revision=rv.id and l.part=p_part and a.state='approved';
 return jsonb_build_object('object_key',a.object_key,'version',a.cloudinary_version,'byte_size',a.byte_size,'fingerprint',a.fingerprint);
end $$;

create or replace function de_exam_v8.guard_hearing_publication() returns trigger language plpgsql security definer set search_path='' as $$
declare missing_part integer;
begin
 if new.published and coalesce(new.content->>'skill','')='hoeren' then
  select (x.n-1)::integer into missing_part from jsonb_array_elements(new.content->'parts') with ordinality x(value,n)
   where not exists(select 1 from de_exam_v8.hearing_asset_links l join de_exam_v8.hearing_assets a on a.id=l.asset and a.state='approved' where l.revision=new.id and l.part=(x.n-1)::integer) limit 1;
  if missing_part is not null then raise exception 'hearing_audio_not_approved'; end if;
 end if;
 return new;
end $$;
revoke all on function de_exam_v8.guard_hearing_publication() from public,anon,authenticated;
drop trigger if exists exam_v8_hearing_publication_guard on de_exam_v8.revisions;
create trigger exam_v8_hearing_publication_guard before insert or update of published,content on de_exam_v8.revisions for each row execute function de_exam_v8.guard_hearing_publication();

revoke all on function public.de_exam_v8_hearing_production_reserve(text,text,text,text,jsonb,text,boolean,jsonb,uuid) from public,anon,authenticated;
revoke all on function public.de_exam_v8_hearing_admin_script(uuid,integer) from public,anon;
revoke all on function public.de_exam_v8_hearing_production_finish(uuid,boolean,bigint,integer,text,text,bigint,text,numeric) from public,anon,authenticated;
revoke all on function public.de_exam_v8_hearing_asset_review(uuid,boolean,text,jsonb,uuid) from public,anon,authenticated;
revoke all on function public.de_exam_v8_hearing_asset_link(uuid,jsonb) from public,anon,authenticated;
revoke all on function public.de_exam_v8_hearing_library(uuid) from public,anon,authenticated;
revoke all on function public.de_exam_v8_hearing_library_monitor() from public,anon,authenticated;
revoke all on function public.de_exam_v8_hearing_delivery_reserve(bigint) from public,anon,authenticated;
revoke all on function public.de_exam_v8_hearing_delivery_release(bigint) from public,anon,authenticated;
revoke all on function public.de_exam_v8_hearing_asset_for_student(text,text,integer,uuid) from public,anon;
grant execute on function public.de_exam_v8_hearing_production_reserve(text,text,text,text,jsonb,text,boolean,jsonb,uuid) to service_role;
grant execute on function public.de_exam_v8_hearing_admin_script(uuid,integer) to authenticated;
grant execute on function public.de_exam_v8_hearing_production_finish(uuid,boolean,bigint,integer,text,text,bigint,text,numeric) to service_role;
grant execute on function public.de_exam_v8_hearing_asset_review(uuid,boolean,text,jsonb,uuid) to service_role;
grant execute on function public.de_exam_v8_hearing_asset_link(uuid,jsonb) to service_role;
grant execute on function public.de_exam_v8_hearing_library(uuid) to service_role;
grant execute on function public.de_exam_v8_hearing_library_monitor() to service_role;
grant execute on function public.de_exam_v8_hearing_delivery_reserve(bigint) to service_role;
grant execute on function public.de_exam_v8_hearing_delivery_release(bigint) to service_role;
grant execute on function public.de_exam_v8_hearing_asset_for_student(text,text,integer,uuid) to authenticated;
