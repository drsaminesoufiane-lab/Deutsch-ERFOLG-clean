'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type {CoachLevel,CoachMode} from './scenarios'
import {
  GoogleGenAI,
  Modality,
  type LiveServerMessage,
  type Session,
} from '@google/genai'

export type LiveStatus = 'idle' | 'connecting' | 'live' | 'ended' | 'error'
export type TranscriptLine = { role: 'examiner' | 'student'; text: string }
export type LiveError = '' | 'mic' | 'connection' | 'quota' | 'disabled' | 'unauthorized'

type StartOptions = {
  level: CoachLevel
  chapter: string
  lang: 'fr' | 'de' | 'en' | 'ar'
  mode: CoachMode
  accessToken: string
  voiceGender: 'male' | 'female'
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

export function useCoachLive() {
  const [status, setStatus] = useState<LiveStatus>('idle')
  const [error, setError] = useState<LiveError>('')
  const [transcript, setTranscript] = useState<TranscriptLine[]>([])

  const generation = useRef(0)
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
    generation.current++
    const oldSession=sessionRef.current
    sessionRef.current=null
    try {
      oldSession?.close()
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
    async ({ level, chapter, lang, mode, voiceGender, accessToken }: StartOptions): Promise<string | false> => {
      cleanup()
      const attempt=generation.current
      const current=()=>generation.current===attempt
      setError('')
      setTranscript([])
      lastRoleRef.current = null
      setStatus('connecting')

      try {
        // 1) Ask our server for a one-time token (API key never reaches the browser).
        const response = await fetch('/espace-etudiant/apprentissage/grundlagen/coach/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
          body: JSON.stringify({ level, chapter, lang, mode, voiceGender }),
        })
        if(!current())return false
        if (!response.ok) {
          const error=response.status===429?'quota':response.status===503?'disabled':response.status===401?'unauthorized':'connection'
          cleanup(); setError(error); setStatus('error'); return false
        }
        const { token, model, historyId } = (await response.json()) as { token: string; model: string; historyId: string }
        if(!current())return false
        if(!token||!model||!historyId)throw new Error('Invalid token response')

        // 2) Microphone.
        let stream: MediaStream
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: {
              channelCount: 1,
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          })
        } catch {
          if(!current())return false
          cleanup(); setError('mic')
          setStatus('error')
          return false
        }
        if(!current()){stream.getTracks().forEach(t=>t.stop());return false}
        streamRef.current = stream

        const playCtx = new AudioContext({ sampleRate: 24000 })
        playCtxRef.current = playCtx
        await playCtx.resume()
        if(!current())return false
        nextTimeRef.current = 0

        // 3) Connect directly to Gemini Live with the ephemeral token.
        const ai = new GoogleGenAI({
          apiKey: token,
          httpOptions: { apiVersion: 'v1alpha' },
        })

        const session = await ai.live.connect({
          model,
          // Prompt and voice are locked inside the token on the server.
          config: { responseModalities: [Modality.AUDIO] },
          callbacks: {
            onmessage: message=>{if(current())handleMessage(message)},
            onerror: () => {
              if(!current())return
              cleanup();setError('connection')
              setStatus('error')
            },
            onclose: () => {if(current()){cleanup();setStatus('ended')}},
          },
        })
        if(!current()){session.close();return false}
        sessionRef.current = session

        // 4) Stream the microphone at 16 kHz PCM.
        const micCtx = new AudioContext({ sampleRate: 16000 })
        micCtxRef.current = micCtx
        await micCtx.resume()
        if(!current())return false

        const workletUrl = URL.createObjectURL(
          new Blob([WORKLET_CODE], { type: 'application/javascript' }),
        )
        try {await micCtx.audioWorklet.addModule(workletUrl)} finally {URL.revokeObjectURL(workletUrl)}
        if(!current())return false

        const source = micCtx.createMediaStreamSource(stream)
        const worklet = new AudioWorkletNode(micCtx, 'pcm-capture')
        worklet.port.onmessage = (event: MessageEvent<ArrayBuffer>) => {
          if(!current())return
          try {sessionRef.current?.sendRealtimeInput({
            audio: { data: toBase64(event.data), mimeType: 'audio/pcm;rate=16000' },
          })} catch {if(current()){cleanup();setError('connection');setStatus('error')}}
        }

        // Keep the worklet running without playing the mic back to the speakers.
        const silent = micCtx.createGain()
        silent.gain.value = 0
        source.connect(worklet)
        worklet.connect(silent)
        silent.connect(micCtx.destination)

        // 5) Let the examiner speak first.
        session.sendRealtimeInput({
          text: 'Bitte beginne jetzt mit der kurzen Deutschübung.',
        })

        if(!current())return false
        setStatus('live')
        return historyId
      } catch (err) {
        if(!current())return false
        cleanup()
        setError('connection')
        setStatus('error')
        return false
      }
    },
    [cleanup, handleMessage],
  )

  const sendText = useCallback((text: string) => {
    const session=sessionRef.current; if(!session)return false; try { session.sendRealtimeInput({text});return true } catch { return false }
  }, [])

  const stop = useCallback(() => {
    cleanup()
    setStatus((current) => (current === 'idle' || current === 'error' ? current : 'ended'))
  }, [cleanup])

  const reset = useCallback(() => { cleanup(); setTranscript([]); lastRoleRef.current=null; setError(''); setStatus('idle') }, [cleanup])

  // Close everything when the student leaves the page.
  useEffect(() => cleanup, [cleanup])

  return { status, error, transcript, start, stop, reset, sendText }
}