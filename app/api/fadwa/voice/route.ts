import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

// ADLER result voice: authenticated student playback, bounded by the existing free Gemini quota.
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
const model = 'gemini-3.8-flash-lite-tts'
const reply = (code:string,status:number) => { console.warn('[Fadwa V41] route',status,code); return NextResponse.json({code},{status,headers:{'Cache-Control':'no-store','X-Fadwa-Version':'V41'}}) }
let lastCall = 0
let windowDay = ''
let dailyCalls = 0
let inFlight = false
// Log only a fixed stage and allow-listed technical codes; never exception messages,
// stack traces, credentials, profile data, prompts or provider response bodies.
function safeFailure(stage:string,error:unknown){
 const e=error as {name?:string;code?:string;status?:number;cause?:{code?:string}}|null
 const known=['ENOTFOUND','EAI_AGAIN','ECONNREFUSED','ECONNRESET','ETIMEDOUT','UND_ERR_CONNECT_TIMEOUT','UND_ERR_SOCKET','UND_ERR_HEADERS_TIMEOUT','CERT_HAS_EXPIRED','UNABLE_TO_VERIFY_LEAF_SIGNATURE','SELF_SIGNED_CERT_IN_CHAIN']
 const cause=e?.cause?.code||e?.code||''
 const timeout=e?.name==='TimeoutError'||e?.name==='AbortError'||cause==='ETIMEDOUT'||cause==='UND_ERR_CONNECT_TIMEOUT'||cause==='UND_ERR_HEADERS_TIMEOUT'
 console.warn('[Fadwa V41]',stage,timeout?'timeout':known.includes(cause)?cause:'error',typeof e?.status==='number'?e.status:'')
 return timeout?'timeout':'network'
}
export async function POST(req:Request){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL
 const anon=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
 const service=process.env.SUPABASE_SERVICE_ROLE_KEY
 const key=(process.env.FADWA_API_KEY||process.env.GEMINI_API_KEY||process.env.GOOGLE_API_KEY||process.env.GOOGLE_GENERATIVE_AI_API_KEY)?.trim()
 if(!key?.trim()) return reply('missing_key',503)
 if(!url||!anon||!service) return reply('missing_supabase',503)
 const bearer=req.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1]
 if(!bearer) return reply('unauthorized',401)
 let stage='supabase_config'
 try{
  const auth=createClient(url,anon,{auth:{persistSession:false,autoRefreshToken:false}})
  stage='supabase_auth'
  const {data:{user},error}=await auth.auth.getUser(bearer)
  if(error){
   if(error.status===0||error.status===undefined||error.status>=500||error.name==='AuthRetryableFetchError'){safeFailure(stage,error);return reply('supabase_auth_network',503)}
   return reply('unauthorized',401)
  }
  if(!user)return reply('unauthorized',401)
  stage='supabase_profile' 
  const server=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}})
  const {data:profile,error:profileError}=await server.from('profiles').select('role').eq('id',user.id).maybeSingle()
  if(profileError){console.warn('[Fadwa V41] supabase_profile',/^[A-Z0-9]{5}$/.test(profileError.code||'')?profileError.code:'error');return reply('supabase_profile_error',503)}
  if(profile?.role!=='admin'&&profile?.role!=='student') return reply('student_only',403)
  const raw=await req.text()
  if(raw.length>6000)return reply('too_long',413)
  let body:unknown;try{body=JSON.parse(raw)}catch{return reply('invalid',400)}
  if(!body||typeof body!=='object')return reply('invalid',400)
  const {text,consent}=body as {text?:unknown;consent?:unknown}
  if(consent!==true||typeof text!=='string'||!text.trim()||text.length>1200)return reply('invalid',400)
  if(/[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+?\d[\d ().-]{7,}\d)|(?:AIza[\w-]{30,})/i.test(text))return reply('personal_data',400)
  const now=Date.now(),day=new Date(now).toISOString().slice(0,10)
  if(day!==windowDay){windowDay=day;dailyCalls=0}
  // Keep local traffic below the owner's free quota (3 RPM / 10 RPD). Google enforces the project-wide quota.
  if(inFlight||now-lastCall<20000||dailyCalls>=10)return reply('voice_limit',429)
  inFlight=true;lastCall=now;dailyCalls++
  try{
   stage='voice_fetch'
   const response=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,{
    method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},
    body:JSON.stringify({
     contents:[{role:'user',parts:[{text:text.trim(),speechMetadata:{style:'Speak as a friendly eagle mascot: give the voice a playful, lightly avian character with a few subtle chirpy inflections, while keeping every German word and the score crisp and easy to understand. Do not add words or sound effects.'}}]}],
     generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:'Puck'}}}},
    }),
    cache:'no-store',signal:AbortSignal.timeout(90000)
   })
   console.info('[Fadwa V41 voice] Google HTTP',response.status)
   if(!response.ok)return reply(response.status===429?'voice_quota':response.status===503?'voice_overloaded':'voice_provider_error',response.status===429?429:502)
   const result=await response.json()
   const audio=result.candidates?.flatMap((c:{content?:{parts?:unknown[]}})=>c.content?.parts||[]).map((p:{inlineData?:{data?:string;mimeType?:string}})=>p.inlineData).find((item:{data?:string;mimeType?:string}|undefined)=>typeof item?.data==='string'&&item.data.length>0)
   if(!audio?.data)return reply('voice_empty',502)
   const bytes=Buffer.from(audio.data,'base64')
   if(bytes.length<=44||bytes.length>12000000||bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WAVE')return reply('voice_invalid_audio',502)
   return new Response(Uint8Array.from(bytes),{headers:{'Content-Type':'audio/wav','Cache-Control':'no-store','X-Fadwa-Version':'V41'}})
  }finally{inFlight=false}
 }catch(error){safeFailure(stage,error);return reply('voice_unavailable',503)}
}
