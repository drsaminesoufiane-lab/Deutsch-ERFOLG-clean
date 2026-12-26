import 'server-only'
import {createHash} from 'node:crypto'
import {createClient} from '@supabase/supabase-js'
import {NextResponse} from 'next/server'
import {verifySignature,validateReceipt,matchesScript} from '@/lib/exams/hearing-sync.mjs'
import {openHearingCloudinary} from '@/lib/exams/hearing-cloudinary'
export const runtime='nodejs'
export const dynamic='force-dynamic'
export const maxDuration=60
const reply=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'no-store'}})
export async function POST(req:Request){
 const secret=process.env.DE_HEARING_SYNC_SECRET
 if(!secret||secret.length<32)return reply({error:'sync_disabled'},503)
 if(Number(req.headers.get('content-length')||0)>131072)return reply({error:'too_large'},413)
 const reader=req.body?.getReader();if(!reader)return reply({error:'invalid_body'},400)
 const chunks:Buffer[]=[];let size=0
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>131072){await reader.cancel();return reply({error:'too_large'},413)}chunks.push(Buffer.from(value))}}catch{return reply({error:'invalid_body'},400)}
 const raw=Buffer.concat(chunks)
 if(!verifySignature(raw,req.headers.get('x-de-timestamp'),req.headers.get('x-de-signature'),secret))return reply({error:'unauthorized'},401)
 let x:any
 try{x=validateReceipt(JSON.parse(raw.toString('utf8')))}catch{return reply({error:'invalid_receipt'},400)}
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY
 if(!url||!key)return reply({error:'metadata_store_unavailable'},503)
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}})
 try{
  const {data:targets,error}=await db.rpc('de_exam_v8_hearing_sync_targets',{p_links:x.links,p_level:x.generation.level,p_fingerprint:x.fingerprint})
  if(error||!Array.isArray(targets)||targets.length!==x.links.length)return reply({error:'targets_unavailable'},409)
  if(targets.some(t=>!matchesScript(x.generation,t.script)))return reply({error:'script_mismatch'},409)
  if(targets.every(t=>t.bound===true))return reply({already_bound:true})
  // Authenticated delivery and checksum verification also detects a replaced Cloudinary asset.
  const remote=await openHearingCloudinary(x.reference.public_id,x.reference.version)
  const bytes=Buffer.from(await remote.arrayBuffer())
  if(bytes.length!==x.reference.bytes||createHash('sha256').update(bytes).digest('hex')!==x.reference.sha256)return reply({error:'cloudinary_integrity_mismatch'},409)
  const {data,error:saveError}=await db.rpc('de_exam_v8_hearing_sync_commit',{
   p_receipt:{fingerprint:x.fingerprint,reference:x.reference,generation:x.generation,quality:x.quality},
   p_targets:targets.map(t=>({revision:t.revision,part:t.part,script:t.script}))
  })
  if(saveError)return reply({error:'metadata_commit_rejected'},409)
  return reply(data)
 }catch{return reply({error:'sync_temporarily_unavailable'},503)}
}
