import { NextResponse } from 'next/server'
import { GoogleGenAI, Modality } from '@google/genai'
import { speakingAuth } from '@/lib/speaking/server-auth'
import { isValidTopic,isValidMode } from '@/lib/speaking/topics'
import { buildExaminerPrompt } from '@/lib/speaking/prompt'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Model names for the Live API change often. Check the current name at
// https://ai.google.dev/gemini-api/docs/live and override it in .env.local.
const MODEL = process.env.GEMINI_LIVE_MODEL ?? 'gemini-3.1-flash-live-preview'

const VOICES = { male: 'Charon', female: 'Kore' } as const

export async function POST(req: Request) {
  const auth=await speakingAuth(req)
  if(auth!==200)return NextResponse.json({error:auth===401?'Unauthorized':'Authentication unavailable'},{status:auth})
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'Server is not configured' }, { status: 500 })
  }

  let body: { level?: unknown; topic?: unknown; voiceGender?: unknown; mode?:unknown }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { level, topic, voiceGender } = body
  const mode=body.mode??'discussion'
  if(!isValidMode(mode))return NextResponse.json({error:'Invalid mode'},{status:400})
  if (level !== 'B1' && level !== 'B2') {
    return NextResponse.json({ error: 'Invalid level' }, { status: 400 })
  }
  if (typeof topic !== 'string' || !isValidTopic(level, topic, mode)) {
    return NextResponse.json({ error: 'Invalid topic' }, { status: 400 })
  }
  const voice = voiceGender === 'female' ? VOICES.female : VOICES.male

  try {
    const client = new GoogleGenAI({
      apiKey,
      httpOptions: { apiVersion: 'v1alpha' },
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
            systemInstruction: buildExaminerPrompt({ level, topic, mode }),
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } },
            },
            inputAudioTranscription: {},
            outputAudioTranscription: {},
          },
        },
        httpOptions: { apiVersion: 'v1alpha' },
      },
    })

    return NextResponse.json({ token: token.name, model: MODEL })
  } catch (error) {
    console.error('[speaking/token] provider failure')
    return NextResponse.json({ error: 'Could not create session' }, { status: 502 })
  }
}