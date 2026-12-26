create schema auth; create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.uid',true),'')::uuid$$;
create function auth.role() returns text language sql stable as $$select 'service_role'::text$$;
create table public.profiles(id uuid primary key,role text);
create table public.admin_access(user_id uuid primary key,is_owner boolean);
create function public.admin_my_access() returns jsonb language sql stable as $$select '{"owner":true}'::jsonb$$;
create schema de_exam_v8;
create table de_exam_v8.revisions(id uuid primary key default gen_random_uuid(),model text,revision int,providers text[],level text,free_access boolean default false,content jsonb,published boolean default false,archived boolean default false);
create table de_exam_v8.attempts(id uuid primary key default gen_random_uuid(),revision uuid);
create table de_exam_v8.hearing_assets(id uuid primary key default gen_random_uuid(),fingerprint text,generation int,object_key text unique,cloudinary_version bigint,cloudinary_asset_id text,model text,level text,voice_config jsonb,content_hash text,audio_checksum text,byte_size bigint,duration_ms int, sample_rate int default 24000,bitrate_kbps int default 64,channels int default 1,mime_type text default 'audio/mpeg',state text,generated_at timestamptz,reviewed_at timestamptz,review_note text,reviewed_by uuid);
create table de_exam_v8.hearing_asset_links(revision uuid references de_exam_v8.revisions(id),part int,asset uuid references de_exam_v8.hearing_assets(id),created_at timestamptz default now(),primary key(revision,part));
-- Simulate the pre-repair function contract so the migration checks the fix.
create function public.de_exam_v8(text,jsonb) returns jsonb language plpgsql as $$
declare previous_best integer; u uuid; r record;
begin
 select coalesce(max(points),-1) into previous_best from de_exam_v8.rewards where student=u and model=r.model;
 return '[]'::jsonb;
end $$;
create function public.de_exam_v8_skill_catalog(text,text,text) returns jsonb language sql as $$select '[]'::jsonb$$;



create function public.de_exam_v8_hearing_asset_for_student(text,text,integer,uuid) returns jsonb language sql as $$select '{}'::jsonb$$;
