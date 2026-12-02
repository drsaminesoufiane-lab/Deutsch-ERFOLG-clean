'use client'

import { supabase } from '@/lib/supabase'
import {notifyCoinPayment,COIN_CHANGE} from '@/lib/de-coin/client'
import type { SpeakingMode } from './topics'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  GoogleGenAI,
  Modality,
  type LiveServerMessage,
  type Session,
} from '@google/genai'

export type LiveStatus = 'idle' | 'connecting' | 'live' | 'ended' | 'error'
export type TranscriptLine = { role: 'examiner' | 'student'; text: string }
export type LiveError = '' | 'mic' | 'connection'

type StartOptions = {
  level: 'B1' | 'B2'
  topic: string
  voiceGender: 'male' | 'female'
  mode: SpeakingMode
  expectedCost: number
}

// Runs in an AudioWorklet: converts mic samples to 16-bit PCM chunks (2048 samples).
const WORKLET_CODE = `
class PcmCapture extends AudioWorkletProcessor {
  constructor() {
    super()
    this.buffer = new Float32Array(2048)
    this.length = 0
  }
  process(inputs) {
    const channel = inputs[0] && inputs[0][0]
    if (!channel) return true
    for (let i = 0; i < channel.length; i++) {
      this.buffer[this.length++] = channel[i]
      if (this.length === 2048) {
        const out = new Int16Array(2048)
        for (let j = 0; j < 2048; j++) {
          const s = Math.max(-1, Math.min(1, this.buffer[j]))
          out[j] = s < 0 ? s * 0x8000 : s * 0x7fff
        }
        this.port.postMessage(out.buffer, [out.buffer])
        this.length = 0
      }
    }
    return true
  }
}
registerProcessor('pcm-capture', PcmCapture)
`

function toBase64(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  }
  return btoa(binary)
}

function fromBase64(base64: string) {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

export function useGeminiLive() {
  const [status, setStatus] = useState<LiveStatus>('idle')
  const [error, setError] = useState<LiveError>('')
  const [diagnostic,setDiagnostic]=useState('')
  const attemptRef=useRef(0)
  const startingRef=useRef(false)
  const [transcript, setTranscript] = useState<TranscriptLine[]>([])

  const sessionRef = useRef<Session | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const micCtxRef = useRef<AudioContext | null>(null)
  const playCtxRef = useRef<AudioContext | null>(null)
  const nextTimeRef = useRef(0)
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set())
  const lastRoleRef = useRef<TranscriptLine['role'] | null>(null)

  const stopPlayback = useCallback(() => {
    sourcesRef.current.forEach((source) => {
      try {
        source.stop()
      } catch {}
    })
    sourcesRef.current.clear()
    nextTimeRef.current = 0
  }, [])

  const cleanup = useCallback(() => {
    attemptRef.current++
    startingRef.current=false
    try {
      sessionRef.current?.close()
    } catch {}
    sessionRef.current = null

    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null

    micCtxRef.current?.close().catch(() => {})
    micCtxRef.current = null

    stopPlayback()
    playCtxRef.current?.close().catch(() => {})
    playCtxRef.current = null
  }, [stopPlayback])

  const playChunk = useCallback((base64: string) => {
    const ctx = playCtxRef.current
    if (!ctx) return

    const bytes = fromBase64(base64)
    const pcm = new Int16Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.byteLength / 2))
    const audioBuffer = ctx.createBuffer(1, pcm.length, 24000)
    const channel = audioBuffer.getChannelData(0)
    for (let i = 0; i < pcm.length; i++) channel[i] = pcm[i] / 32768

    const source = ctx.createBufferSource()
    source.buffer = audioBuffer
    source.connect(ctx.destination)

    const startAt = Math.max(ctx.currentTime, nextTimeRef.current)
    source.start(startAt)
    nextTimeRef.current = startAt + audioBuffer.duration

    sourcesRef.current.add(source)
    source.onended = () => sourcesRef.current.delete(source)
  }, [])

  const appendTranscript = useCallback((role: TranscriptLine['role'], text: string) => {
    const continuing = lastRoleRef.current === role
    lastRoleRef.current = role

    setTranscript((previous) => {
      if (continuing && previous.length > 0) {
        const last = previous[previous.length - 1]
        return [...previous.slice(0, -1), { role, text: last.text + text }]
      }
      return [...previous, { role, text }]
    })
  }, [])

  const handleMessage = useCallback(
    (message: LiveServerMessage) => {
      const content = message.serverContent
      if (!content) return

      // The student started talking over the examiner: drop queued audio.
      if (content.interrupted) stopPlayback()

      for (const part of content.modelTurn?.parts ?? []) {
        if (part.inlineData?.data) playChunk(part.inlineData.data)
      }

      if (content.inputTranscription?.text) {
        appendTranscript('student', content.inputTranscription.text)
      }
      if (content.outputTranscription?.text) {
        appendTranscript('examiner', content.outputTranscription.text)
      }
      if (content.turnComplete) lastRoleRef.current = null
    },
    [appendTranscript, playChunk, stopPlayback],
  )

  const start = useCallback(
    async ({ level, topic, voiceGender,mode,expectedCost }: StartOptions): Promise<boolean> => {
      // DE_SPEAKING_START_V54 — keep the user gesture for Safari, request token after mic readiness.
      if(startingRef.current||sessionRef.current)return false
      cleanup()
      const attempt=attemptRef.current
      startingRef.current=true
      const active=()=>attempt===attemptRef.current
      const check=()=>{if(!active())throw new Error('CANCELLED')}
      setError('');setDiagnostic('');setTranscript([])
      lastRoleRef.current=null;setStatus('connecting')
      let stage='AUDIO_CONTEXT'
      let setupTimer:ReturnType<typeof setTimeout>|undefined
      let connectTimer:ReturnType<typeof setTimeout>|undefined
      try {
        if(!navigator.mediaDevices?.getUserMedia){stage='MIC_UNAVAILABLE';throw new Error(stage)}
        // Create and resume both contexts directly from the click, before network requests.
        const playCtx=new AudioContext({sampleRate:24000});playCtxRef.current=playCtx
        const micCtx=new AudioContext({sampleRate:16000});micCtxRef.current=micCtx
        const resumes=Promise.all([playCtx.resume(),micCtx.resume()]).then(()=>true,()=>false)
        stage='MIC_PERMISSION'
        const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}})
        if(!active()){stream.getTracks().forEach(t=>t.stop());return false}
        streamRef.current=stream
        stage='AUDIO_CONTEXT'
        const resumed=await Promise.race([resumes,new Promise<false>(resolve=>setTimeout(()=>resolve(false),8000))])
        check();if(!resumed)throw new Error(stage)
        stage='MIC_WORKLET'
        const url=URL.createObjectURL(new Blob([WORKLET_CODE],{type:'application/javascript'}))
        try{await micCtx.audioWorklet.addModule(url)}finally{URL.revokeObjectURL(url)}
        check()
        if(micCtx.sampleRate!==16000){stage='MIC_SAMPLE_RATE';throw new Error(stage)}
        nextTimeRef.current=0
        stage='AUTH_SESSION'
        const {data}=await supabase.auth.getSession();check()
        if(!data.session?.access_token)throw new Error(stage)
        stage='TOKEN_REQUEST'
        const response=await fetch('/api/speaking/token',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${data.session.access_token}`},body:JSON.stringify({level,topic,voiceGender,mode,expectedCost}),signal:AbortSignal.timeout(25000),cache:'no-store'})
        check()
        const payload=await response.json().catch(()=>null);check()
        if(!response.ok){
          stage=payload?.error==='insufficient_coins'?'COIN_LOW':payload?.error==='price_changed'?'COIN_PRICE':response.status===401?'AUTH_SESSION':payload?.error==='missing_gemini_key'?'MISSING_GEMINI_KEY':response.status===429?'GEMINI_QUOTA':payload?.error==='provider_token'?'TOKEN_PROVIDER_'+(Number.isInteger(payload.providerStatus)?payload.providerStatus:0):'TOKEN_HTTP_'+response.status
          throw new Error(stage)
        }
        const {token,model}=payload||{}
        if(typeof token!=='string'||!token||typeof model!=='string'||!model){stage='INVALID_TOKEN';throw new Error(stage)}
        if(payload.payment&&typeof payload.payment.charged==='number'&&payload.payment.charged>0)notifyCoinPayment(payload.payment)
        else window.dispatchEvent(new Event(COIN_CHANGE))
        stage='LIVE_CONNECT'
        const ai=new GoogleGenAI({apiKey:token,httpOptions:{apiVersion:'v1beta'}})
        let ready:(ok:boolean)=>void=()=>{}
        const setup=new Promise<boolean>(resolve=>{ready=resolve;setupTimer=setTimeout(()=>resolve(false),18000)})
        let failed=false
        const failSocket=(code:string)=>{
          if(!active())return
          failed=true;ready(false)
          if(!startingRef.current){cleanup();setDiagnostic(code);setError('connection');setStatus('error')}
        }
        const pending=ai.live.connect({model,config:{responseModalities:[Modality.AUDIO]},callbacks:{
          onmessage:(msg)=>{if(!active())return;if(msg.setupComplete!==undefined)ready(true);handleMessage(msg)},
          onerror:()=>failSocket('LIVE_SOCKET_ERROR'),
          onclose:()=>failSocket('LIVE_SOCKET_CLOSED'),
        }}).then(session=>{if(!active()){try{session.close()}catch{}}return session})
        const session=await Promise.race([pending,new Promise<never>((_,reject)=>{connectTimer=setTimeout(()=>reject(new Error('timeout')),18000)})])
        check();sessionRef.current=session
        stage='LIVE_SETUP'
        const setupOk=await setup;check();if(!setupOk||failed)throw new Error(stage)
        stage='MIC_STREAM'
        const source=micCtx.createMediaStreamSource(stream)
        const worklet=new AudioWorkletNode(micCtx,'pcm-capture')
        worklet.port.onmessage=(event:MessageEvent<ArrayBuffer>)=>{
          if(!active()||failed)return
          try{sessionRef.current?.sendRealtimeInput({audio:{data:toBase64(event.data),mimeType:'audio/pcm;rate=16000'}})}catch{failSocket('LIVE_STREAM_ERROR')}
        }
        const silent=micCtx.createGain();silent.gain.value=0
        source.connect(worklet);worklet.connect(silent);silent.connect(micCtx.destination)
        stage='LIVE_GREETING'
        session.sendRealtimeInput({text:'Die mündliche Prüfungssimulation beginnt jetzt. Begrüße mich als Prüfer oder Prüferin mit deinem festgelegten Namen. Bitte mich zuerst, mich kurz vorzustellen, und warte auf meine Antwort. Erst danach leite zum ausgewählten Thema und ersten Schritt über.'})
        startingRef.current=false;setStatus('live');return true
      }catch{
        if(!active())return false
        cleanup();setDiagnostic(stage)
        setError(stage.startsWith('MIC_PERMISSION')||stage==='MIC_UNAVAILABLE'?'mic':'connection');setStatus('error')
        // Log only fixed diagnostic codes; never the API key, temporary token or student transcript.
        console.warn('[Sprechen V54]',stage)
        return false
      }finally{if(setupTimer)clearTimeout(setupTimer);if(connectTimer)clearTimeout(connectTimer)}
    },
    [cleanup, handleMessage],
  )

  const sendText = useCallback((text: string) => {
    try { sessionRef.current?.sendRealtimeInput({ text }) } catch { cleanup(); setDiagnostic('LIVE_SOCKET_CLOSED'); setError('connection'); setStatus('error') }
  }, [cleanup])

  const stop = useCallback(() => {
    cleanup()
    setStatus((current) => (current === 'idle' || current === 'error' ? current : 'ended'))
  }, [cleanup])

  // Close everything when the student leaves the page.
  useEffect(() => cleanup, [cleanup])

  return { status, error, diagnostic, transcript, start, stop, sendText }
}
// DE_V65_PRUEFER
