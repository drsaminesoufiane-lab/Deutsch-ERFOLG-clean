import {NextResponse} from 'next/server'
import {coinAccount} from '@/lib/de-coin/server'
import {readCompletedB1Task} from '@/lib/exams/b1-assessment-server'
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
  let body:{attempt?:unknown;question?:unknown;language?:unknown}
  try{body=JSON.parse(raw)}catch{return reply({error:'invalid'},400)}
  if(typeof body.attempt!=='string'||typeof body.question!=='string'||!['de','fr','en','ar'].includes(String(body.language)))return reply({error:'invalid'},400)
  const task=await readCompletedB1Task(token,body.attempt,body.question,'sprechen')
  if(!task)return reply({error:'submit_exam_first'},409)
  // B1 speaking now requires the consented acoustic evidence. Never overwrite
  // an acoustic report with the legacy transcript-only estimate.
  return reply({error:'audio_evidence_required'},409)
}
