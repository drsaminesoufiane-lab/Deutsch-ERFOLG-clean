-- Isolated fixture for the pedagogy migration; never run against Supabase.
create role anon;
create role authenticated;
create role service_role;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
 select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
$$;
grant usage on schema auth to authenticated,anon;
create table public.profiles(id uuid primary key references auth.users,role text not null);
create table public.admin_access(user_id uuid primary key references auth.users,is_owner boolean not null default false,permissions text[] not null,
 constraint admin_access_permissions_check check(permissions <@ array['students','edit_students','finance','activate_pro','cancel_pro','revoke_pro','courses','tasks','stats','notifications','appoint','edit_admins','revoke_admins','audit','results','exam_drafts']::text[]));
create function public.admin_has_permission(p_permission text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.admin_access a join public.profiles p on p.id=a.user_id
 where a.user_id=auth.uid() and p.role='admin' and (a.is_owner or p_permission=any(a.permissions)))
$$;
create function public.admin_manage_access(text,uuid,text,text[]) returns void language plpgsql as $$
begin
 if not $4 <@ array['students','edit_students','finance','activate_pro','cancel_pro','revoke_pro','courses','tasks','stats','notifications','appoint','edit_admins','revoke_admins','audit','results']::text[] then raise exception 'invalid'; end if;
end $$;
create schema de_exam_v8;
create table de_exam_v8.revisions(id uuid primary key default gen_random_uuid(),model text not null,revision integer not null,providers text[] not null,
 level text not null,free_access boolean not null,content jsonb not null,published boolean not null default false,archived boolean not null default false,unique(model,revision));
create table de_exam_v8.hearing_assets(id uuid primary key default gen_random_uuid(),fingerprint text,generation integer,model text,level text,byte_size bigint,state text,created_at timestamptz default now());
create table de_exam_v8.hearing_asset_links(revision uuid references de_exam_v8.revisions,part integer,asset uuid references de_exam_v8.hearing_assets,primary key(revision,part));
create table de_exam_v8.hearing_production_queue(revision uuid references de_exam_v8.revisions,part integer,asset uuid references de_exam_v8.hearing_assets,state text);
create function public.de_exam_v8_catalog_manage(action text,arg jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare r de_exam_v8.revisions;
begin
 if not exists(select 1 from public.admin_access where user_id=auth.uid() and is_owner) then raise exception 'owner required'; end if;
 select * into strict r from de_exam_v8.revisions where id=(arg->>'id')::uuid;
 update de_exam_v8.revisions set published=false where model=r.model and published;
 update de_exam_v8.revisions set published=true where id=r.id;
 return '{}';
end $$;

create or replace function de_exam_v8.validate_catalog_number()
returns trigger language plpgsql set search_path='' as $number_guard$
declare n integer; p text; s text; remainder text; conflict_model text;
begin
 n:=coalesce(nullif(new.content->>'catalog_number','')::integer,
   nullif((regexp_match(coalesce(new.content->>'title',''),'(?i)modelltest[[:space:]]*(nr\.?[[:space:]]*)?0*([0-9]+)'))[2],'')::integer);
 if n is null or n not between 1 and 999 then raise exception 'exam_v8_catalog_number_required'; end if;
 if coalesce(cardinality(new.providers),0)<>1 then raise exception 'one_certification_per_modelltest_required'; end if;
 p:=new.providers[1]; s:=coalesce(nullif(new.content->>'skill',''),'lesen');
 if p not in ('goethe','telc','oesd') or s not in ('lesen','hoeren','schreiben','sprechen','sprachbausteine') then raise exception 'invalid_exam_catalog_key'; end if;
 if new.level not in ('b1','b2') then raise exception 'invalid_exam_level'; end if;
 perform pg_advisory_xact_lock(hashtextextended('de-exam-v8-number:'||p||':'||new.level||':'||n,0));
 select r.model into conflict_model
 from de_exam_v8.revisions r cross join lateral unnest(r.providers) rp(provider)
 where r.model<>new.model and rp.provider=p and r.level=new.level
   and coalesce(nullif(r.content->>'catalog_number','')::integer,
     nullif((regexp_match(coalesce(r.content->>'title',''),'(?i)modelltest[[:space:]]*(nr\.?[[:space:]]*)?0*([0-9]+)'))[2],'')::integer)=n limit 1;
 if conflict_model is not null then raise exception 'exam_v8_catalog_number_conflict:%',conflict_model; end if;
 remainder:=regexp_replace(coalesce(new.content->>'title',''),
   '^[[:space:]]*Modelltest[[:space:]]*(Nr\.?[[:space:]]*)?0*[0-9]+([[:space:]]*[-–—:·][[:space:]]*|[[:space:]]*)','', 'i');
 new.content:=jsonb_set(new.content,'{catalog_number}',to_jsonb(n),true);
 new.content:=jsonb_set(new.content,'{title}',to_jsonb('Modelltest '||lpad(n::text,2,'0')||case when btrim(remainder)='' then '' else ' · '||btrim(remainder) end),true);
 return new;
end $number_guard$;

drop trigger if exists exam_v8_catalog_number_guard on de_exam_v8.revisions;
create trigger exam_v8_catalog_number_guard before insert or update of content,providers,level
on de_exam_v8.revisions for each row execute function de_exam_v8.validate_catalog_number();
