import { supabase } from '@/lib/supabase'

const prepared = new Map<string, Promise<Blob>>()
const decoded = new WeakMap<Blob, Promise<AudioBuffer>>()
const controllers = new Set<AbortController>()
let audioContext: AudioContext | null = null
let activeSource: AudioBufferSourceNode | null = null
let playbackSequence = 0

export function adlerScoreSpeech(correct: number, total: number, scorePercent: number) {
  const correctSafe = Math.max(0, Math.round(correct))
  const totalSafe = Math.max(1, Math.round(total))
  const percentSafe = Math.max(0, Math.min(100, Math.round(scorePercent)))
  const praise = percentSafe === 100 ? 'Ausgezeichnet, eine perfekte Leistung!' : percentSafe >= 70 ? 'Gut gemacht, du hast die Übung abgeschlossen.' : 'Danke für deine Arbeit. Übung macht dich sicherer.'
  return `Du hast ${correctSafe} von ${totalSafe} Aufgaben richtig. Dein Ergebnis: ${percentSafe} von 100 Punkten. ${praise}`
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  try {
    const AudioContextCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioContextCtor) return null
    audioContext ||= new AudioContextCtor()
    return audioContext
  } catch {
    return null
  }
}

/** Create and warm the Web Audio context before a result; resume is called in the answer gesture. */
export function preloadAdlerVoice(): void {
  if (typeof window === 'undefined') return
  // Supabase keeps the current session locally; reading it here avoids adding auth work
  // to the result path. No TTS request is made until a score actually exists.
  void supabase.auth.getSession()
  getAudioContext()
}

/** Must be called synchronously from the student's final answer interaction for Safari autoplay. */
export function unlockAdlerVoice(): void {
  const context = getAudioContext()
  if (!context) return
  try {
    if (context.state !== 'running') void context.resume().catch(() => undefined)
    const silent = context.createBuffer(1, 1, context.sampleRate)
    const source = context.createBufferSource()
    source.buffer = silent
    source.connect(context.destination)
    source.start(0)
  } catch {
    // The result card remains usable when the browser or device blocks audio.
  }
}

export async function prepareAdlerScoreVoice(correct: number, total: number, scorePercent: number): Promise<Blob> {
  const text = adlerScoreSpeech(correct, total, scorePercent)
  const cached = prepared.get(text)
  if (cached) return cached

  const controller = new AbortController()
  controllers.add(controller)
  const request = (async () => {
    const { data, error } = await supabase.auth.getSession()
    const token = data.session?.access_token
    if (error || !token) throw new Error('unauthorized')
    const response = await fetch('/api/fadwa/voice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ text, consent: true }),
      signal: controller.signal,
    })
    if (!response.ok) throw new Error(`voice_${response.status}`)
    const blob = await response.blob()
    if (blob.size <= 44) throw new Error('voice_empty')
    return blob
  })()
  prepared.set(text, request)
  try {
    return await request
  } catch (error) {
    if (prepared.get(text) === request) prepared.delete(text)
    throw error
  } finally {
    controllers.delete(controller)
  }
}

function decode(blob: Blob): Promise<AudioBuffer> {
  const existing = decoded.get(blob)
  if (existing) return existing
  const context = getAudioContext()
  if (!context) return Promise.reject(new Error('audio_unavailable'))
  const request = blob.arrayBuffer().then(data => context.decodeAudioData(data))
  decoded.set(blob, request)
  return request
}

/** Plays only the original Gemini recording; never falls back to browser speech synthesis. */
export async function playAdlerScoreVoice(blob: Blob): Promise<boolean> {
  const token = ++playbackSequence
  stopSource()
  const context = getAudioContext()
  if (!context) return false
  try {
    if (context.state !== 'running') await context.resume()
    const buffer = await decode(blob)
    if (token !== playbackSequence || context.state !== 'running') return false
    const source = context.createBufferSource()
    activeSource = source
    source.buffer = buffer
    source.connect(context.destination)
    source.onended = () => {
      if (activeSource === source) activeSource = null
    }
    source.start(0)
    return true
  } catch {
    return false
  }
}

function stopSource(): void {
  const source = activeSource
  activeSource = null
  if (!source) return
  source.onended = null
  try { source.stop() } catch { /* It may already have ended. */ }
  try { source.disconnect() } catch { /* Best effort cleanup. */ }
}

export function stopAdlerScoreVoice(): void {
  playbackSequence += 1
  stopSource()
  for (const controller of controllers) controller.abort()
  controllers.clear()
}
