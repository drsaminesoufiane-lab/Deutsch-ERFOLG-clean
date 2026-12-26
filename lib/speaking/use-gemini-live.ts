'use client'

import {isExamOverride,examRefocusMessage} from './exam-guard'
import { supabase } from '@/lib/supabase'
import {notifyCoinPayment,COIN_CHANGE} from '@/lib/de-coin/client'
import type { SpeakingMode } from './topics'
import {pcm16ToExamWav,MAX_AUDIO_SECONDS} from '@/lib/exams/speaking-audio'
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
  level: 'A1' | 'A2' | 'B1' | 'B2'
  topic: string
  voiceGender: 'male' | 'female'
  mode: SpeakingMode
  expectedCost: number
  examContext?:{attempt:string;question:string;consentToken?:string}
  captureExamAudio?:boolean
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

// DE_V70_IMMERSION — tonalités originales, sans fichier audio ni service tiers.
function de70Tone(ctx: AudioContext, ending: boolean) {
  const notes = ending ? [620, 420] : [440, 660]
  const begin = ctx.currentTime + .015
  notes.forEach((hz,i)=>{
    const o=ctx.createOscillator(),g=ctx.createGain(),t=begin+i*.12
    o.type='sine';o.frequency.value=hz;g.gain.setValueAtTime(.0001,t)
    g.gain.exponentialRampToValueAtTime(.075,t+.012)
    g.gain.exponentialRampToValueAtTime(.0001,t+.105)
    o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.11)
    o.onended=()=>{o.disconnect();g.disconnect()}
  })
  return begin+.25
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
  const coachRef=useRef({started:0,lastActivity:0,pending:false,stage:0,final:0})
  const coachTimer=useRef<ReturnType<typeof setInterval>|null>(null)
  const [examSettings,setExamSettings]=useState<{part:number;seconds:number;mode:string}|null>(null)
  const examGuard=useRef({enabled:false,buffer:'',pending:false,lastSent:0})
  const audioCapture=useRef<{chunks:Int16Array[];samples:number;enabled:boolean}>({chunks:[],samples:0,enabled:false})
  const rewardRef=useRef({ticket:"",started:0,duration:0,voice:0})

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
    const reward=rewardRef.current;if(reward.started){reward.duration=Math.max(0,Math.min(600,(Date.now()-reward.started)/1000));reward.started=0}
    if(coachTimer.current!==null){clearInterval(coachTimer.current);coachTimer.current=null}
    coachRef.current={started:0,lastActivity:0,pending:false,stage:0,final:0}
    attemptRef.current++
    examGuard.current={enabled:false,buffer:'',pending:false,lastSent:0}
    audioCapture.current={chunks:[],samples:0,enabled:false}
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
      const coach=coachRef.current
      if (content.interrupted) { stopPlayback(); coach.pending=false;coach.lastActivity=Date.now() }
      if(content.modelTurn?.parts?.length){coach.pending=true;coach.lastActivity=Date.now()}

      for (const part of content.modelTurn?.parts ?? []) {
        if (part.inlineData?.data && !examGuard.current.pending) playChunk(part.inlineData.data)
      }

      if (content.inputTranscription?.text) {
        coach.lastActivity=Date.now();coach.stage=0
        const guard=examGuard.current
        if(guard.enabled){
          guard.buffer=(guard.buffer+' '+content.inputTranscription.text).slice(-500)
          if(isExamOverride(guard.buffer)&&Date.now()-guard.lastSent>5000){
            guard.pending=true
            stopPlayback()
          }
        }
        appendTranscript('student', content.inputTranscription.text)
      }
      if (content.outputTranscription?.text && !examGuard.current.pending) {
        appendTranscript('examiner', content.outputTranscription.text)
      }
      if (content.turnComplete) {
        lastRoleRef.current = null;coach.pending=false;coach.lastActivity=Date.now()
        const guard=examGuard.current
        if(guard.enabled&&guard.pending){
          guard.pending=false;guard.buffer='';guard.lastSent=Date.now()
          try{sessionRef.current?.sendRealtimeInput({text:examRefocusMessage})}catch{}
        }else guard.buffer=''
      }
    },
    [appendTranscript, playChunk, stopPlayback],
  )

  const start = useCallback(
    async ({ level, topic, voiceGender,mode,expectedCost,examContext,captureExamAudio }: StartOptions): Promise<boolean> => {
      // DE_SPEAKING_START_V54 — keep the user gesture for Safari, request token after mic readiness.
      if(startingRef.current||sessionRef.current)return false
      cleanup()
      audioCapture.current={chunks:[],samples:0,enabled:Boolean(captureExamAudio&&examContext?.consentToken)}
      rewardRef.current={ticket:"",started:0,duration:0,voice:0}
      const attempt=attemptRef.current
      startingRef.current=true
      const active=()=>attempt===attemptRef.current
      const check=()=>{if(!active())throw new Error('CANCELLED')}
      setError('');setDiagnostic('');setTranscript([]);setExamSettings(null)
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
        const response=await fetch('/api/speaking/token',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${data.session.access_token}`},body:JSON.stringify({level,topic,voiceGender,mode,expectedCost,...examContext}),signal:AbortSignal.timeout(25000),cache:'no-store'})
        check()
        const payload=await response.json().catch(()=>null);check()
        if(!response.ok){
          stage=payload?.error==='insufficient_coins'?'COIN_LOW':payload?.error==='price_changed'?'COIN_PRICE':response.status===401?'AUTH_SESSION':payload?.error==='missing_gemini_key'?'MISSING_GEMINI_KEY':response.status===429?'GEMINI_QUOTA':payload?.error==='provider_token'?'TOKEN_PROVIDER_'+(Number.isInteger(payload.providerStatus)?payload.providerStatus:0):'TOKEN_HTTP_'+response.status
          throw new Error(stage)
        }
        const {token,model}=payload||{}
        if(payload?.examSettings)setExamSettings(payload.examSettings)
        examGuard.current.enabled=Boolean(payload?.examSettings)
        rewardRef.current.ticket=typeof payload?.rewardTicket==='string'?payload.rewardTicket:''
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
          // Conservative local voice activity estimate: do not nudge while the learner speaks.
          const samples=new Int16Array(event.data);let energy=0
          const capture=audioCapture.current
          if(capture.enabled&&capture.samples<16000*MAX_AUDIO_SECONDS){
            const chunk=samples.slice(0,16000*MAX_AUDIO_SECONDS-capture.samples)
            capture.chunks.push(chunk);capture.samples+=chunk.length
          }
          for(let i=0;i<samples.length;i+=4){const x=samples[i]/32768;energy+=x*x}
          if(samples.length&&Math.sqrt(energy/Math.ceil(samples.length/4))>.022){coachRef.current.lastActivity=Date.now();if(rewardRef.current.started&&playCtx.currentTime>=nextTimeRef.current)rewardRef.current.voice=Math.min(600,rewardRef.current.voice+samples.length/16000)}
          try{sessionRef.current?.sendRealtimeInput({audio:{data:toBase64(event.data),mimeType:'audio/pcm;rate=16000'}})}catch{failSocket('LIVE_STREAM_ERROR')}
        }
        const silent=micCtx.createGain();silent.gain.value=0
        source.connect(worklet);worklet.connect(silent);silent.connect(micCtx.destination)
        stage='LIVE_GREETING'
        const now=Date.now();rewardRef.current.started=now;coachRef.current={started:now,lastActivity:now,pending:true,stage:0,final:0}
        try{nextTimeRef.current=de70Tone(playCtx,false)}catch{}
        if(payload?.examSettings)session.sendRealtimeInput({text:'Die Prüfungsaufgabe beginnt jetzt. Führen Sie den im System vorgegebenen Prüfungsteil durch.'})
        else session.sendRealtimeInput({text:'Die mündliche Prüfungssimulation beginnt jetzt. Begrüße mich als Prüfer oder Prüferin mit deinem festgelegten Namen. Bitte mich zuerst, mich kurz vorzustellen, und warte auf meine Antwort. Erst danach leite zum ausgewählten Thema und ersten Schritt über.'})
        coachTimer.current=setInterval(()=>{
          if(!active()||failed||startingRef.current||payload?.examSettings)return
          const c=coachRef.current, now=Date.now(), elapsed=now-c.started
          if(!c.started||elapsed>=600000)return
          // Never talk over queued examiner audio or recently detected student audio.
          if(c.pending||sourcesRef.current.size>0||now-c.lastActivity<2500)return
          let hint=''
          if(elapsed>=575000&&c.final<2){c.final=2;hint='ENDE_BALD'}
          else if(elapsed>=540000&&c.final===0){c.final=1;hint='ABSCHLUSSPHASE'}
          else if(elapsed<540000&&now-c.lastActivity>=[12000,15000,18000,22000][Math.min(c.stage,3)]){
            hint=['PAUSE_1','PAUSE_2','PAUSE_3','WEITERE_PAUSE'][Math.min(c.stage,3)];c.stage=Math.min(3,c.stage+1)
          }
          if(!hint)return
          c.pending=true;c.lastActivity=now
          try{sessionRef.current?.sendRealtimeInput({text:'[DE_V70] '+hint+'. Verbleibende Sekunden: '+Math.max(0,Math.ceil((600000-elapsed)/1000))+'.'})}
          catch{failSocket('LIVE_STREAM_ERROR')}
        },1000)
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
    try { if(sessionRef.current){coachRef.current.pending=true;coachRef.current.lastActivity=Date.now();sessionRef.current.sendRealtimeInput({ text })} } catch { cleanup(); setDiagnostic('LIVE_SOCKET_CLOSED'); setError('connection'); setStatus('error') }
  }, [cleanup])

  const stop = useCallback(() => {
    // Detach the existing unlocked playback context only for the final sound.
    // Cleanup closes the socket and microphone immediately; no additional AI audio.
    const ctx=sessionRef.current&&!startingRef.current?playCtxRef.current:null
    if(ctx&&ctx.state==='running'){
      playCtxRef.current=null
      cleanup()
      try{de70Tone(ctx,true);setTimeout(()=>{void ctx.close().catch(()=>{})},360)}catch{void ctx.close().catch(()=>{})}
    }else cleanup()
    setStatus((current) => (current === 'idle' || current === 'error' ? current : 'ended'))
  }, [cleanup])

  // Close everything when the student leaves the page.
  useEffect(() => cleanup, [cleanup])

  const takeExamAudio=useCallback(()=>{
    const capture=audioCapture.current
    audioCapture.current={chunks:[],samples:0,enabled:false}
    return capture.samples>=4000?pcm16ToExamWav(capture.chunks):null
  },[])
  const getRewardEvidence=useCallback(()=>({ticket:rewardRef.current.ticket,duration:Math.floor(rewardRef.current.duration),voice:Math.floor(rewardRef.current.voice)}),[])
  return { status, error, diagnostic, transcript, start, stop, sendText,getRewardEvidence,examSettings,takeExamAudio }
}
// DE_V65_PRUEFER

// DE_V70_IMMERSION

// DE_SPEAKING_V71

// DE_SPEAKING_XP_V72
