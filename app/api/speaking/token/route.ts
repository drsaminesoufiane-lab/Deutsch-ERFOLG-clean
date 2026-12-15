import { NextResponse } from 'next/server'
import { GoogleGenAI, Modality } from '@google/genai'
import {createClient} from '@supabase/supabase-js'
import { coinAccount, CoinError } from '@/lib/de-coin/server'
import {isValidTopic,isValidMode, isValidLevel} from '@/lib/speaking/topics'
import { buildExaminerPrompt } from '@/lib/speaking/prompt'
import {speakingRewardTicket} from '@/lib/speaking/reward-server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Model names for the Live API change often. Check the current name at
// https://ai.google.dev/gemini-api/docs/live and override it in .env.local.
// DE_SPEAKING_START_V54 — current Live ephemeral token API
const MODEL = process.env.GEMINI_LIVE_MODEL?.trim() || 'gemini-3.8-live'

const VOICES = { male: 'Charon', female: 'Kore' } as const

export async function POST(req: Request) {
  let account:Awaited<ReturnType<typeof coinAccount>>
  try{account=await coinAccount(req)}catch(e){return NextResponse.json({error:e instanceof CoinError?e.code:'wallet_unavailable'},{status:e instanceof CoinError?e.status:503})}
  const apiKey = process.env.GEMINI_API_KEY?.trim()
  if (!apiKey) {
    return NextResponse.json({ error: 'missing_gemini_key' }, { status: 503 })
  }

  let body: { level?: unknown; topic?: unknown; voiceGender?: unknown; mode?:unknown; expectedCost?:unknown;attempt?:unknown;question?:unknown }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { level, topic, voiceGender } = body
  const mode=body.mode??'discussion'
  if(!isValidMode(mode))return NextResponse.json({error:'Invalid mode'},{status:400})
  if (!isValidLevel(level)) {
    return NextResponse.json({ error: 'Invalid level' }, { status: 400 })
  }
  if (typeof topic !== 'string' || !isValidTopic(level, topic, mode)) {
    return NextResponse.json({ error: 'Invalid topic' }, { status: 400 })
  }
  let examTask:string|undefined
  if(body.attempt!==undefined||body.question!==undefined){
    if(typeof body.attempt!=='string'||typeof body.question!=='string')return NextResponse.json({error:'invalid_exam_task'},{status:400})
    const bearer=req.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1]
    const url=process.env.NEXT_PUBLIC_SUPABASE_URL,pub=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if(!bearer||!url||!pub)return NextResponse.json({error:'auth'},{status:401})
    const userDb=createClient(url,pub,{global:{headers:{Authorization:`Bearer ${bearer}`}},auth:{persistSession:false,autoRefreshToken:false}})
    const {data:context,error}=await userDb.rpc('de_exam_v8_open_context',{p_attempt:body.attempt,p_question:body.question})
    if(error||context?.skill!=='sprechen'||context?.response_type!=='audio'||context?.finished||String(context.level).toLowerCase()!==String(level).toLowerCase())return NextResponse.json({error:'exam_task_unavailable'},{status:error?.code==='42501'?403:409})
    examTask=String(context.prompt||'').slice(0,4000)
  }
  const voice = voiceGender === 'female' ? VOICES.female : VOICES.male
  const expectedCost=body.expectedCost
  if(typeof expectedCost!=='number'||!Number.isInteger(expectedCost)||expectedCost<0||expectedCost>1000000)return NextResponse.json({error:'price_changed'},{status:409})
  let reservation:string
  try{
    const debit=await account.debit(expectedCost)
    if(!debit?.allowed)return NextResponse.json({error:debit?.priceChanged?'price_changed':'insufficient_coins'},{status:409,headers:{'Cache-Control':'no-store'}})
    if(typeof debit.reservation!=='string')throw new CoinError(503,'wallet_unavailable')
    reservation=debit.reservation
  }catch(e){return NextResponse.json({error:e instanceof CoinError?e.code:'wallet_unavailable'},{status:e instanceof CoinError?e.status:503})}
  let issued=false

  try {
    const client = new GoogleGenAI({
      apiKey,
      httpOptions: { apiVersion: 'v1beta' },
    })

    const now = Date.now()
    const token = await client.authTokens.create({
      config: {
        uses: 1, // one session only
        expireTime: new Date(now + 12 * 60 * 1000).toISOString(), // 10 min exam + margin
        newSessionExpireTime: new Date(now + 60 * 1000).toISOString(), // must connect within 1 min
        // The prompt, voice and modalities are locked here, so the browser
        // cannot change the examiner's instructions.
        liveConnectConstraints: {
          model: MODEL,
          config: {
            responseModalities: [Modality.AUDIO],
            systemInstruction: buildExaminerPrompt({ level, topic, mode, voiceGender: voiceGender === 'female' ? 'female' : 'male', taskPrompt:examTask }),
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } },
            },
            inputAudioTranscription: {},
            outputAudioTranscription: {},
          },
        },
        httpOptions: { apiVersion: 'v1beta' },
      },
    })

    if (!token.name) throw Error('missing_token')
    const wallet=await account.finalize(reservation,true)
    issued=true
    return NextResponse.json({token:token.name,model:MODEL,rewardTicket:speakingRewardTicket({user:account.user,session:reservation,level,mode,topic,issued:Date.now()}),payment:{charged:wallet.charged,balance:wallet.balance}},{headers:{'Cache-Control':'no-store'}})
  } catch (error) {
    if(!issued){try{await account.finalize(reservation,false)}catch{console.warn('[DE Coin] reservation recovery pending')}}
    const status = Number((error as {status?:unknown})?.status)
    const code = [400,401,403,404,429,500,503].includes(status) ? status : 0
    console.warn('[speaking/token] provider status:', code || 'unknown', 'model:', MODEL)
    return NextResponse.json({ error: 'provider_token', providerStatus: code }, { status: code===429?429:502 })
  }
}
// DE_SPEAKING_V71

// DE_SPEAKING_XP_V72
