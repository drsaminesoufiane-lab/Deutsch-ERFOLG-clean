import {NextResponse} from 'next/server'
import {coinAccount} from '@/lib/de-coin/server'
import {readCompletedB1Task,assessmentError,type AssessmentLanguage} from '@/lib/exams/b1-assessment-server'
import {assessSpeakingAudio,verifySpeakingConsent,speakingAudioPolicyReady,withSpeakingAudioLimit} from '@/lib/exams/speaking-audio-server'
import {studentAcousticEnabled} from '@/lib/exams/student-speaking-policy'
import {MAX_WAV_BYTES,validExamWav} from '@/lib/exams/speaking-audio'

export const runtime='nodejs'
export const dynamic='force-dynamic'
const reply=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'no-store'}})
export async function POST(req:Request){
  if(!studentAcousticEnabled())return reply({error:'student_audio_disabled'},403)
  let account:Awaited<ReturnType<typeof coinAccount>>
  try{account=await coinAccount(req)}catch{return reply({error:'auth'},401)}
  if(!speakingAudioPolicyReady())return reply({error:'audio_policy_unavailable'},503)
  // Reject large requests before parsing multipart. Also validate the actual file below.
  const size=Number(req.headers.get('content-length'))
  if(!Number.isFinite(size)||size<=0||size>MAX_WAV_BYTES+12000)return reply({error:'too_long'},413)
  const token=req.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1]
  if(!token)return reply({error:'auth'},401)
  let form:FormData
  try{form=await req.formData()}catch{return reply({error:'invalid'},400)}
  const attempt=form.get('attempt'),question=form.get('question'),consent=form.get('consentToken'),
    language=form.get('language'),audio=form.get('audio')
  if(typeof attempt!=='string'||!/^[0-9a-f-]{36}$/i.test(attempt)||typeof question!=='string'||
    !/^[a-z0-9][a-z0-9_-]{0,100}$/i.test(question)||typeof language!=='string'||
    !['de','fr','en','ar'].includes(language)||!(audio instanceof File)||audio.type!=='audio/wav'||
    audio.size>MAX_WAV_BYTES)return reply({error:'invalid'},400)
  if(!verifySpeakingConsent(consent,{user:account.user,attempt,question}))return reply({error:'consent_required'},403)
  const task=await readCompletedB1Task(token,attempt,question,'sprechen')
  if(!task||!task.task.answer)return reply({error:'submit_exam_first'},409)
  if(task.task.evaluation&&(task.task.evaluation as {acoustic?:unknown}).acoustic)return reply(task.task.evaluation)
  const bytes=new Uint8Array(await audio.arrayBuffer())
  if(!validExamWav(bytes))return reply({error:'invalid_audio'},400)
  try{
    const report=await withSpeakingAudioLimit(account.user,async()=>{
      const result=await assessSpeakingAudio({audio:bytes,part:task.task.part,provider:task.provider,
        prompt:task.task.prompt,transcript:task.task.answer!,language:language as AssessmentLanguage})
      await account.rpc('de_exam_v8_open_save_evaluation',{p_user:account.user,p_attempt:attempt,p_question:question,p_report:result})
      return result
    })
    return reply(report)
  }catch(e){const err=assessmentError(e);return reply({error:err.code},err.status)}
}
