import 'server-only'
import {NextResponse} from 'next/server'
import {createHash,randomUUID} from 'node:crypto'
import {createClient} from '@supabase/supabase-js'
import {examAdmin,ExamAdminError} from '@/lib/exams/admin-access'
import {inspectMonoMp3} from '@/lib/exams/hearing-audio'
import {hearingCloudinaryConfigured,uploadHearingCloudinary} from '@/lib/exams/hearing-cloudinary'
export const runtime='nodejs'
export const dynamic='force-dynamic'
export const maxDuration=60
const reply=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'private, no-store'}})
export async function POST(req:Request){
 try{
  const admin=await examAdmin(req,'exam_editor')
  if(!hearingCloudinaryConfigured())return reply({error:'cloudinary_not_configured'},503)
  const form=await req.formData(),file=form.get('audio'),revision=String(form.get('revision')||''),part=Number(form.get('part')),level=String(form.get('level')||'')
  if(!(file instanceof File)||!revision||!Number.isInteger(part)||part<0||!['b1','b2'].includes(level))return reply({error:'invalid_import'},400)
  if(file.size<1024||file.size>20*1024*1024)return reply({error:'audio_file_size_limit'},413)
  const {error:scopeError}=await admin.db.rpc('de_exam_v8_pedagogy_hearing_scope',{p_links:[{revision,part}]})
  if(scopeError)return reply({error:'editable_draft_required'},403)
  const {data:source,error:sourceError}=await admin.db.rpc('de_exam_v8_pedagogy_hearing_script',{p_revision:revision,p_part:part})
  if(sourceError||!source?.script)return reply({error:'source_script_unavailable'},400)
  if(source.level!==level)return reply({error:'source_level_mismatch'},409)
  const bytes=Buffer.from(await file.arrayBuffer())
  let meta
  try{meta=inspectMonoMp3(bytes)}catch(e){return reply({error:e instanceof Error?e.message:'invalid_mp3'},422)}
  if(meta.version!==2||meta.sampleRate!==24000||meta.bitrate!==64||!meta.mono)return reply({error:'mp3_must_be_mono_64kbps_24khz'},422)
  const checksum=createHash('sha256').update(bytes).digest('hex'),contentHash=createHash('sha256').update(JSON.stringify(source.script)).digest('hex'),words=(source.script.turns as {text:string}[]).reduce((total,turn)=>total+turn.text.trim().split(/\s+/).filter(Boolean).length,0),measuredWpm=meta.durationMs?Math.round(words*60_000/meta.durationMs*100)/100:null
  const envUrl=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY
  if(!envUrl||!key)return reply({error:'metadata_store_unavailable'},503)
  const db=createClient(envUrl,key,{auth:{persistSession:false,autoRefreshToken:false}}),objectKey=`deutsch-erfolg/hoeren/${checksum}`
  const {data:reservation,error:reserveError}=await db.rpc('de_exam_v8_hearing_import_reserve',{p_fingerprint:checksum,p_object_key:objectKey,p_level:level,p_content_hash:contentHash,p_checksum:checksum,p_byte_size:bytes.length,p_duration_ms:meta.durationMs,p_sample_rate:meta.sampleRate,p_bitrate_kbps:meta.bitrate,p_channels:1,p_links:[{revision,part}],p_requester:admin.user})
  if(reserveError)return reply({error:reserveError.message.includes('duplicate')?'audio_already_registered':'import_reservation_failed'},409)
  const row=reservation as {id:string;existing?:boolean;state?:string}
  if(row.existing)return reply({id:row.id,state:row.state,deduplicated:true})
  try{
   const uploaded=await uploadHearingCloudinary(objectKey,bytes)
   if(uploaded.publicId!==objectKey||uploaded.bytes!==bytes.length)throw new Error('cloudinary_upload_integrity_mismatch')
   const {error}=await db.rpc('de_exam_v8_hearing_production_finish',{p_asset:row.id,p_success:true,p_byte_size:bytes.length,p_duration_ms:meta.durationMs,p_checksum:checksum,p_error:null,p_cloudinary_version:uploaded.version,p_cloudinary_asset_id:uploaded.assetId,p_measured_wpm:measuredWpm})
   if(error)throw new Error('metadata_finalize_failed')
   return reply({id:row.id,state:'review',byteSize:bytes.length,durationMs:meta.durationMs,measuredWpm,checksum,format:{mimeType:'audio/mpeg',sampleRate:24000,channels:1,bitrateKbps:64}})
  }catch(e){await db.rpc('de_exam_v8_hearing_production_finish',{p_asset:row.id,p_success:false,p_error:e instanceof Error?e.message.slice(0,100):'import_failed'});return reply({error:'cloudinary_import_failed'},502)}
 }catch(e){if(e instanceof ExamAdminError)return reply({error:e.code},e.status);return reply({error:'import_failed'},500)}
}
