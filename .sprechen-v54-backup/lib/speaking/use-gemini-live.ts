'use client'

import { supabase } from '@/lib/supabase'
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
    async ({ level, topic, voiceGender,mode }: StartOptions): Promise<boolean> => {
      cleanup()
      setError('')
      setTranscript([])
      lastRoleRef.current = null
      setStatus('connecting')

      try {
        // 1) Ask our server for a one-time token (API key never reaches the browser).
        const {data}=await supabase.auth.getSession()
        if(!data.session?.access_token)throw new Error('authentication required')
        const response = await fetch('/api/speaking/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json',Authorization:`Bearer ${data.session.access_token}` },
          body: JSON.stringify({ level, topic, voiceGender,mode }),
        })
        if (!response.ok) throw new Error(`token:${response.status}`)
        const { token, model } = (await response.json()) as { token: string; model: string }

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
          setError('mic')
          setStatus('error')
          return false
        }
        streamRef.current = stream

        const playCtx = new AudioContext({ sampleRate: 24000 })
        playCtxRef.current = playCtx
        await playCtx.resume()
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
            onmessage: handleMessage,
            onerror: () => {
              setError('connection')
              setStatus('error')
            },
            onclose: () => {streamRef.current?.getTracks().forEach(track=>track.stop());setStatus((current) => (current === 'error' ? current : 'ended'))},
          },
        })
        sessionRef.current = session

        // 4) Stream the microphone at 16 kHz PCM.
        const micCtx = new AudioContext({ sampleRate: 16000 })
        micCtxRef.current = micCtx
        await micCtx.resume()

        const workletUrl = URL.createObjectURL(
          new Blob([WORKLET_CODE], { type: 'application/javascript' }),
        )
        await micCtx.audioWorklet.addModule(workletUrl)
        URL.revokeObjectURL(workletUrl)

        const source = micCtx.createMediaStreamSource(stream)
        const worklet = new AudioWorkletNode(micCtx, 'pcm-capture')
        worklet.port.onmessage = (event: MessageEvent<ArrayBuffer>) => {
          sessionRef.current?.sendRealtimeInput({
            audio: { data: toBase64(event.data), mimeType: 'audio/pcm;rate=16000' },
          })
        }

        // Keep the worklet running without playing the mic back to the speakers.
        const silent = micCtx.createGain()
        silent.gain.value = 0
        source.connect(worklet)
        worklet.connect(silent)
        silent.connect(micCtx.destination)

        // 5) Let the examiner speak first.
        session.sendRealtimeInput({
          text: 'Die Prüfung beginnt jetzt. Erkläre kurz die gewählte Übung und beginne.',
        })

        setStatus('live')
        return true
      } catch (err) {
        console.error('[useGeminiLive]', err)
        cleanup()
        setError('connection')
        setStatus('error')
        return false
      }
    },
    [cleanup, handleMessage],
  )

  const sendText = useCallback((text: string) => {
    sessionRef.current?.sendRealtimeInput({ text })
  }, [])

  const stop = useCallback(() => {
    cleanup()
    setStatus((current) => (current === 'idle' || current === 'error' ? current : 'ended'))
  }, [cleanup])

  // Close everything when the student leaves the page.
  useEffect(() => cleanup, [cleanup])

  return { status, error, transcript, start, stop, sendText }
}