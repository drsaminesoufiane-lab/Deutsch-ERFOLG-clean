import {NextResponse} from 'next/server'
import {createClient} from '@supabase/supabase-js'
import {coinAccount} from '@/lib/de-coin/server'
import {readCompletedB1Task} from '@/lib/exams/b1-assessment-server'
import {isModularB1} from '@/lib/exams/productive-b1'
import {issueSpeakingConsent,speakingAudioPolicyReady} from '@/lib/exams/speaking-audio-server'

export const runtime='nodejs'
export const dynamic='force-dynamic'
const reply=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'no-store'}})
export async function POST(req:Request){
  let account:Awaited<ReturnType<typeof coinAccount>>
  try{account=await coinAccount(req)}catch{return reply({error:'auth'},401)}
  if(!speakingAudioPolicyReady())return reply({error:'audio_policy_unavailable'},503)
  const bearer=req.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1]
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL,pub=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if(!bearer||!url||!pub)return reply({error:'auth'},401)
  let body:{attempt?:unknown;question?:unknown;consent?:unknown;purpose?:unknown}
  try{body=await req.json()}catch{return reply({error:'invalid'},400)}
  if(body.consent!==true||typeof body.attempt!=='string'||!/^[0-9a-f-]{36}$/i.test(body.attempt)||
    typeof body.question!=='string'||!/^[a-z0-9][a-z0-9_-]{0,100}$/i.test(body.question))return reply({error:'consent_required'},400)
  if(body.purpose==='transcript'){
    const task=await readCompletedB1Task(bearer,body.attempt,body.question,'sprechen')
    if(!task)return reply({error:'submit_exam_first'},409)
    return reply({consentToken:issueSpeakingConsent({user:account.user,attempt:body.attempt,question:body.question,purpose:'transcript'})})
  }
  if(body.purpose!==undefined&&body.purpose!=='live')return reply({error:'invalid'},400)
  const db=createClient(url,pub,{global:{headers:{Authorization:'Bearer '+bearer}},auth:{persistSession:false,autoRefreshToken:false}})
  const {data,error}=await db.rpc('de_exam_v8_open_context',{p_attempt:body.attempt,p_question:body.question})
  if(error||!data||data.finished||data.skill!=='sprechen'||!isModularB1(data.provider,data.level))return reply({error:'task_unavailable'},403)
  return reply({consentToken:issueSpeakingConsent({user:account.user,attempt:body.attempt,question:body.question})})
}
