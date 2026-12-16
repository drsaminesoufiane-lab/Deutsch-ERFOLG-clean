import 'server-only'
import {NextResponse} from 'next/server'
import {createClient} from '@supabase/supabase-js'
import {createHash} from 'node:crypto'
import {examAdmin,ExamAdminError} from '@/lib/exams/admin-access'
import {audioFingerprint} from '@/lib/exams/hearing-fingerprint.mjs'
import {generateHearingMp3,type HearingScript} from '@/lib/exams/hearing-audio'
import {assertHearingCloudinaryFreeCapacity,hearingCloudinaryConfigured,uploadHearingCloudinary} from '@/lib/exams/hearing-cloudinary'
export const runtime='nodejs'
export const dynamic='force-dynamic'
export const maxDuration=60
const reply=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'private, no-store'}})
function db(){const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!url||!key)throw new Error('metadata_store_unavailable');return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}})}
async function guard(req:Request){try{return await examAdmin(req,'exam_editor')}catch(e){throw e}}
function normalizeScript(value:HearingScript):HearingScript{return {turns:value.turns.map(t=>({speaker:t.speaker,text:t.text,...(t.style?{style:t.style}:{})})),speakers:value.speakers.map(s=>({speaker:s.speaker,voice:s.voice})),...(value.style?{style:value.style}:{})}}
export async function GET(req:Request){try{const admin=await guard(req);const {data,error}=await admin.db.rpc('de_exam_v8_pedagogy_hearing_library');if(error)throw new Error('library_metadata_unavailable');return reply({assets:data||[],storageConfigured:hearingCloudinaryConfigured(),format:{mimeType:'audio/mpeg',sampleRate:24000,channels:1,bitrateKbps:64}})}catch(e){return reply({error:e instanceof ExamAdminError?e.code:'library_unavailable'},e instanceof ExamAdminError?e.status:503)}}
export async function POST(req:Request){
 let administrator:Awaited<ReturnType<typeof guard>>
 try{administrator=await guard(req)}catch(e){return reply({error:e instanceof ExamAdminError?e.code:'admin_only'},e instanceof ExamAdminError?e.status:403)}
 const client=db()
 let body:{action?:string;script?:HearingScript;level?:string;model?:string;targetWpm?:number;links?:{revision:string;part:number}[];asset?:string;approve?:boolean;note?:string;force?:boolean}
 try{body=await req.json()}catch{return reply({error:'invalid_json'},400)}
 if(body.action==='review'){
  if(!body.asset||typeof body.approve!=='boolean')return reply({error:'invalid_review'},400)
  const {error:scopeError}=await administrator.db.rpc('de_exam_v8_pedagogy_hearing_scope',{p_links:body.links||[],p_asset:body.asset})
  if(scopeError)return reply({error:'editable_asset_required'},403)
  const reviewer=administrator.user
  if(body.approve){
   if(!Array.isArray(body.links)||!body.links.length||body.links.some(l=>!l||typeof l.revision!=='string'||!Number.isInteger(l.part)||l.part<0))return reply({error:'invalid_audio_links'},400)
   const {data:library,error:libraryError}=await client.rpc('de_exam_v8_hearing_library')
   const asset=(library as {id:string;content_hash:string;state:string}[]|null)?.find(a=>a.id===body.asset)
   if(libraryError||!asset||asset.state!=='review')return reply({error:'asset_not_reviewable'},409)
   for(const link of body.links){
    const {data:source,error:sourceError}=await administrator.db.rpc('de_exam_v8_pedagogy_hearing_script',{p_revision:link.revision,p_part:link.part})
    if(sourceError||!source?.script)return reply({error:'source_script_unavailable'},409)
    const rawHash=createHash('sha256').update(JSON.stringify(source.script)).digest('hex')
    const normalizedHash=createHash('sha256').update(JSON.stringify(normalizeScript(source.script as HearingScript))).digest('hex')
    if(asset.content_hash!==rawHash&&asset.content_hash!==normalizedHash)return reply({error:'source_script_changed'},409)
   }
  }
  const {data,error}=await client.rpc('de_exam_v8_hearing_asset_review',{p_asset:body.asset,p_approve:body.approve,p_note:body.note||null,p_links:body.links||[],p_reviewer:reviewer})
  if(error)return reply({error:'review_failed'},409);return reply(data)
 }
 if(body.action!=='produce'||!body.script||!['b1','b2'].includes(body.level||'')||!Array.isArray(body.links)||!body.links.length)return reply({error:'invalid_production'},400)
 if(!hearingCloudinaryConfigured())return reply({error:'cloudinary_not_configured'},503)
 const apiKey=process.env.GEMINI_API_KEY?.trim();if(!apiKey)return reply({error:'tts_not_configured'},503)
 const model=body.model&&/^gemini-[a-z0-9.-]+$/i.test(body.model)?body.model:process.env.DE_HEARING_TTS_MODEL?.trim()||'gemini-3.8-flash-lite-tts'
 if(model!=='gemini-3.8-flash-lite-tts')return reply({error:'free_tts_model_only'},400)
 const level=body.level as 'b1'|'b2'
 const targetWpm=Number(body.targetWpm??(level==='b1'?132.5:147.5)),minWpm=level==='b1'?125:140,maxWpm=level==='b1'?140:155
 if(!Number.isFinite(targetWpm)||targetWpm<minWpm||targetWpm>maxWpm)return reply({error:'target_wpm_out_of_level_range'},400)
 if(body.links.some(link=>!link||typeof link.revision!=='string'||!Number.isInteger(link.part)||link.part<0))return reply({error:'invalid_audio_links'},400)
 const {error:scopeError}=await administrator.db.rpc('de_exam_v8_pedagogy_hearing_scope',{p_links:body.links})
 if(scopeError)return reply({error:'editable_draft_required'},403)
 const sources=[] as {script:HearingScript;level:'b1'|'b2'}[]
 for(const link of body.links){const {data,error}=await administrator.db.rpc('de_exam_v8_pedagogy_hearing_script',{p_revision:link.revision,p_part:link.part});if(error||!data?.script)return reply({error:'source_script_unavailable'},400);sources.push({script:normalizeScript(data.script as HearingScript),level:data.level})}
 if(sources.some(source=>source.level!==level))return reply({error:'source_level_mismatch'},400)
 const script=sources[0].script
 const selectedFingerprint=(value:HearingScript)=>audioFingerprint({text:value.turns,speakers:value.speakers,model,generation:{level,targetWpm,style:value.style||'',format:'mp3-mono-64-24k'}})
 if(sources.some(source=>selectedFingerprint(source.script)!==selectedFingerprint(script))||body.script&&selectedFingerprint(normalizeScript(body.script))!==selectedFingerprint(script))return reply({error:'source_script_mismatch'},409)
 const fingerprint=audioFingerprint({text:script.turns,speakers:script.speakers,model,generation:{level,targetWpm,style:script.style||'',format:'mp3-mono-64-24k'}})
 const scriptHash=createHash('sha256').update(JSON.stringify(script)).digest('hex'),objectKey=`deutsch-erfolg/hoeren/${fingerprint}-${Date.now()}`
 const {data:reserved,error:reserveError}=await client.rpc('de_exam_v8_hearing_production_reserve',{p_fingerprint:fingerprint,p_object_key:objectKey,p_model:model,p_level:level,p_voice_config:{speakers:script.speakers,style:script.style||'',targetWpm},p_content_hash:scriptHash,p_force:Boolean(body.force),p_links:body.links,p_requester:administrator.user})
 if(reserveError){const quota=reserveError.message.includes('rpm_limit')?'rpm_limit':reserveError.message.includes('rpd_limit')?'rpd_limit':null;return reply({error:quota||'production_reservation_failed'},quota?429:503)}
 const reservation=reserved as {existing?:boolean;id:string;state:string;object_key:string}
 if(reservation.existing){if(reservation.state==='approved'){const {data,error}=await client.rpc('de_exam_v8_hearing_asset_link',{p_asset:reservation.id,p_links:body.links});if(error)return reply({error:'asset_link_failed'},409);return reply({id:reservation.id,state:'approved',deduplicated:true,linked:true,data})}return reply({id:reservation.id,state:reservation.state,deduplicated:true})}
 try{
  const words=script.turns.reduce((sum,t)=>sum+t.text.trim().split(/\s+/).filter(Boolean).length,0),target=level==='b1'?132.5:147.5,duration=Math.round(words/target*60_000),estimatedBytes=Math.ceil(duration/1000*8_000)
  const {data:monitor,error:monitorError}=await client.rpc('de_exam_v8_hearing_library_monitor')
  if(monitorError||!monitor){await client.rpc('de_exam_v8_hearing_production_finish',{p_asset:reservation.id,p_success:false,p_error:'audio_budget_unavailable'});return reply({error:'audio_budget_unavailable'},503)}
  const budget=monitor as {deliveredBytesThisMonth?:number;hearingBudgetBytes?:number},remainingDelivery=Math.max(0,(budget.hearingBudgetBytes||0)-(budget.deliveredBytesThisMonth||0))
  try{await assertHearingCloudinaryFreeCapacity(estimatedBytes,remainingDelivery)}catch(e){const m=e instanceof Error?e.message:'';await client.rpc('de_exam_v8_hearing_production_finish',{p_asset:reservation.id,p_success:false,p_error:m});return reply({error:m==='cloudinary_free_quota_near_limit'?'cloudinary_free_quota_limit':'cloudinary_connection_unverified'},m==='cloudinary_free_quota_near_limit'?429:503)}
  const bytes=await generateHearingMp3({apiKey,model,level,script,targetWpm})
  const uploaded=await uploadHearingCloudinary(reservation.object_key,bytes),checksum=createHash('sha256').update(bytes).digest('hex')
  if(uploaded.publicId!==reservation.object_key||uploaded.bytes!==bytes.length)throw new Error('cloudinary_upload_integrity_mismatch')
  const measuredDuration=Math.round(bytes.length*8*1000/64_000),measuredWpm=measuredDuration?Math.round(words*60_000/measuredDuration*100)/100:0
  const {data:finished,error}=await client.rpc('de_exam_v8_hearing_production_finish',{p_asset:reservation.id,p_success:true,p_byte_size:bytes.length,p_duration_ms:measuredDuration,p_checksum:checksum,p_error:null,p_cloudinary_version:uploaded.version,p_cloudinary_asset_id:uploaded.assetId,p_measured_wpm:measuredWpm})
  if(error)throw new Error('metadata_finalize_failed')
  void finished
  return reply({id:reservation.id,state:'review',fingerprint,checksum,byteSize:bytes.length,durationMs:measuredDuration,measuredWpm,format:{mimeType:'audio/mpeg',sampleRate:24000,channels:1,bitrateKbps:64},links:body.links})
 }catch(e){const message=e instanceof Error?e.message:'generation_failed';await client.rpc('de_exam_v8_hearing_production_finish',{p_asset:reservation.id,p_success:false,p_error:message.slice(0,120)});console.warn('[hearing/library] production failed',message.slice(0,80));return reply({error:'production_failed'},502)}
}
