import 'server-only'
import {NextResponse} from 'next/server'
import {createClient} from '@supabase/supabase-js'
import {openHearingCloudinary,hearingCloudinaryConfigured} from '@/lib/exams/hearing-cloudinary'
export const runtime='nodejs'
export const dynamic='force-dynamic'
export const maxDuration=30
const reply=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'private, no-store'}})
const valid=(v:unknown)=>typeof v==='string'&&/^[a-z0-9][a-z0-9-]{2,100}$/i.test(v)
export async function POST(req:Request){
 const token=req.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1],url=process.env.NEXT_PUBLIC_SUPABASE_URL,pub=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
 if(!token||!url||!pub)return reply({error:'auth_required'},401)
 if(!hearingCloudinaryConfigured())return reply({error:'audio_library_unavailable'},503)
 let body:{revision?:unknown;provider?:unknown;part?:unknown;attempt?:unknown}
 try{body=await req.json()}catch{return reply({error:'invalid_json'},400)}
 if(!valid(body.revision)||!['goethe','telc','oesd'].includes(String(body.provider))||!Number.isInteger(body.part)||Number(body.part)<0)return reply({error:'invalid_exercise'},400)
 const db=createClient(url,pub,{global:{headers:{Authorization:`Bearer ${token}`}},auth:{persistSession:false,autoRefreshToken:false}})
 const {data,error}=await db.rpc('de_exam_v8_hearing_asset_for_student',{p_revision:body.revision,p_provider:body.provider,p_part:Number(body.part),p_attempt:valid(body.attempt)?body.attempt:null})
 if(error||!data||typeof data!=='object')return reply({error:error?.code==='42501'?'audio_not_available':'audio_library_unavailable'},error?.code==='42501'?403:503)
 const serviceKey=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!serviceKey)return reply({error:'audio_library_unavailable'},503)
 const meter=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}}),meta=data as {byte_size:number;object_key:string;version:number;fingerprint:string}
 const requestedRange=req.headers.get('range'),total=Number(meta.byte_size||0)
 let budgetBytes=total,range=requestedRange||undefined
 if(requestedRange){const match=requestedRange.match(/^bytes=(\d+)-(\d*)$/);if(!match||!total)return reply({error:'invalid_range'},416);const start=Number(match[1]),end=match[2]?Math.min(Number(match[2]),total-1):total-1;if(start>=total||end<start)return reply({error:'invalid_range'},416);budgetBytes=end-start+1;range=`bytes=${start}-${end}`}
 const {error:budgetError}=await meter.rpc('de_exam_v8_hearing_delivery_reserve',{p_bytes:budgetBytes})
 if(budgetError)return reply({error:budgetError.message.includes('budget_exhausted')?'audio_free_quota_reached':'audio_budget_unavailable'},budgetError.message.includes('budget_exhausted')?429:503)
 try{const upstream=await openHearingCloudinary(meta.object_key,meta.version,range);if((range&&upstream.status!==206)||(upstream.status===206&&!upstream.headers.get('content-range')))throw new Error('cloudinary_range_mismatch');const headers=new Headers({'Content-Type':'audio/mpeg','Cache-Control':'private, max-age=3600','Accept-Ranges':'bytes','X-Audio-Fingerprint':meta.fingerprint,'X-Content-Type-Options':'nosniff'});for(const name of ['content-length','content-range','accept-ranges']){const value=upstream.headers.get(name);if(value)headers.set(name,value)}return new Response(upstream.body,{status:upstream.status,headers})}catch(e){await meter.rpc('de_exam_v8_hearing_delivery_release',{p_bytes:budgetBytes});console.warn('[hearing/audio] storage read failed',e instanceof Error?e.message.slice(0,80):'unknown');return reply({error:'audio_temporarily_unavailable'},503)}
}
