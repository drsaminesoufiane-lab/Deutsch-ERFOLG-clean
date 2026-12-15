-- Draft; do not apply in production until the migration plan is approved.
-- This adds metadata-only manual MP3 import and an admin missing-audio queue query.

create or replace function public.de_exam_v8_hearing_import_reserve(
 p_fingerprint text,p_object_key text,p_level text,p_content_hash text,p_checksum text,
 p_byte_size bigint,p_duration_ms integer,p_sample_rate integer,p_bitrate_kbps integer,
 p_channels integer,p_links jsonb,p_requester uuid
) returns jsonb language plpgsql security definer set search_path='' as $$
declare prior de_exam_v8.hearing_assets; row_data de_exam_v8.hearing_assets; link jsonb; src de_exam_v8.revisions; part_doc jsonb; next_gen integer;
begin
 if p_fingerprint !~ '^[a-f0-9]{64}$' or p_checksum !~ '^[a-f0-9]{64}$' or p_content_hash !~ '^[a-f0-9]{64}$'
    or p_object_key !~ '^deutsch-erfolg/hoeren/[a-f0-9]{64}$' or p_level not in ('b1','b2')
    or p_byte_size<1024 or p_byte_size>20971520 or p_duration_ms<1000 or p_sample_rate<>24000
    or p_bitrate_kbps<>64 or p_channels<>1 or jsonb_typeof(p_links)<>'array' or jsonb_array_length(p_links)<>1 then
  raise exception 'invalid_hearing_import';
 end if;
 select * into prior from de_exam_v8.hearing_assets where fingerprint=p_fingerprint and state in ('review','approved','generating') order by generation desc limit 1;
 if found then
  if prior.audio_checksum<>p_checksum or prior.byte_size<>p_byte_size then raise exception 'hearing_fingerprint_collision'; end if;
  return jsonb_build_object('existing',true,'id',prior.id,'state',prior.state);
 end if;
 for link in select value from jsonb_array_elements(p_links) loop
  select * into strict src from de_exam_v8.revisions where id=(link->>'revision')::uuid and coalesce(content->>'skill','')='hoeren';
  if src.level<>p_level then raise exception 'source_level_mismatch'; end if;
  select value into strict part_doc from jsonb_array_elements(src.content->'parts') with ordinality x(value,n) where (x.n-1)=(link->>'part')::integer;
  if jsonb_typeof(part_doc->'audio_script')<>'object' then raise exception 'hearing_script_missing'; end if;
 end loop;
 select coalesce(max(generation),0)+1 into next_gen from de_exam_v8.hearing_assets where fingerprint=p_fingerprint;
 insert into de_exam_v8.hearing_assets(fingerprint,generation,object_key,model,level,voice_config,content_hash,audio_checksum,byte_size,duration_ms,sample_rate,bitrate_kbps,channels,mime_type,state)
 values(p_fingerprint,next_gen,p_object_key,'manual-import',p_level,jsonb_build_object('source','manual','importedBy',p_requester),p_content_hash,p_checksum,p_byte_size,p_duration_ms,p_sample_rate,p_bitrate_kbps,p_channels,'audio/mpeg','generating') returning * into row_data;
 insert into de_exam_v8.hearing_production_queue(requested_by,revision,part,fingerprint,model,state,asset)
 select p_requester,(link.value->>'revision')::uuid,(link.value->>'part')::integer,p_fingerprint,'manual-import','generating',row_data.id from jsonb_array_elements(p_links) as link(value);
 return jsonb_build_object('existing',false,'id',row_data.id,'state',row_data.state);
end $$;

create or replace function public.de_exam_v8_hearing_missing() returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); access_doc jsonb; role_name text; result jsonb;
begin
 if u is null then raise exception 'authentication_required' using errcode='42501'; end if;
 select role into role_name from public.profiles where id=u; access_doc:=public.admin_my_access();
 if coalesce(role_name,'')<>'admin' or access_doc is null or (not coalesce((access_doc->>'owner')::boolean,false) and not coalesce(access_doc->'permissions' ? 'courses',false)) then raise exception 'admin_required' using errcode='42501'; end if;
 select coalesce(jsonb_agg(jsonb_build_object('revision',r.id,'title',r.content->>'title','level',r.level,'part',x.n-1,'script',x.value->'audio_script') order by r.model,r.revision,x.n),'[]'::jsonb)
 into result
 from de_exam_v8.revisions r cross join lateral jsonb_array_elements(r.content->'parts') with ordinality x(value,n)
 where coalesce(r.content->>'skill','')='hoeren' and jsonb_typeof(x.value->'audio_script')='object'
 and not exists(select 1 from de_exam_v8.hearing_asset_links l join de_exam_v8.hearing_assets a on a.id=l.asset and a.state='approved' where l.revision=r.id and l.part=x.n-1)
 and not exists(select 1 from de_exam_v8.hearing_production_queue q where q.revision=r.id and q.part=x.n-1 and q.state in ('generating','review','approved'));
 return result;
end $$;

revoke all on function public.de_exam_v8_hearing_import_reserve(text,text,text,text,text,bigint,integer,integer,integer,integer,jsonb,uuid) from public,anon,authenticated;
revoke all on function public.de_exam_v8_hearing_missing() from public,anon,authenticated;
grant execute on function public.de_exam_v8_hearing_import_reserve(text,text,text,text,text,bigint,integer,integer,integer,integer,jsonb,uuid) to service_role;
grant execute on function public.de_exam_v8_hearing_missing() to authenticated;
