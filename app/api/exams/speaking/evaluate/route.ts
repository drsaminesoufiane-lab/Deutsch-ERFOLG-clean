import {NextResponse} from 'next/server'
import {verifySpeakingConsent} from '@/lib/exams/speaking-audio-server'
import {coinAccount} from '@/lib/de-coin/server'
import {assessModularB1,assessmentError,readCompletedB1Task,oneB1Assessment,type AssessmentLanguage} from '@/lib/exams/b1-assessment-server'
export const runtime='nodejs'
export const dynamic='force-dynamic'
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}})
export async function POST(req:Request) {
  const token=req.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1]
  if(!token)return reply({error:'auth'},401)
  let account:Awaited<ReturnType<typeof coinAccount>>
  try {account=await coinAccount(req)} catch{return reply({error:'auth'},401)}
  const raw=await req.text()
  if(raw.length>2000)return reply({error:'too_long'},413)
  let body:{attempt?:unknown;question?:unknown;language?:unknown;consentToken?:unknown}
  try{body=JSON.parse(raw)}catch{return reply({error:'invalid'},400)}
  if(typeof body.attempt!=='string'||!/^[0-9a-f-]{36}$/i.test(body.attempt)||
    typeof body.question!=='string'||!/^[a-z0-9][a-z0-9_-]{0,100}$/i.test(body.question)||
    !['de','fr','en','ar'].includes(String(body.language)))return reply({error:'invalid'},400)
  if(!verifySpeakingConsent(body.consentToken,{user:account.user,attempt:body.attempt,question:body.question,purpose:'transcript'}))
    return reply({error:'consent_required'},403)
  const task=await readCompletedB1Task(token,body.attempt,body.question,'sprechen')
  if(!task)return reply({error:'submit_exam_first'},409)
  if(task.task.evaluation)return reply(task.task.evaluation)
  if(!task.task.answer)return reply({error:'response_required'},422)
  try{
    const report=await oneB1Assessment(account.user,body.attempt+':'+body.question,async()=>{
      const report=await assessModularB1({skill:'sprechen',part:task.task.part,provider:task.provider,prompt:task.task.prompt,
        answer:task.task.answer!,language:body.language as AssessmentLanguage})
      await account.rpc('de_exam_v8_open_save_evaluation',{p_user:account.user,p_attempt:body.attempt,p_question:body.question,p_report:report})
      return report
    })
    return reply(report)
  }catch(e){const err=assessmentError(e);return reply({error:err.code},err.status)}
}
