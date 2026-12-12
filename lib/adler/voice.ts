import { supabase } from '@/lib/supabase'

const prepared = new Map<string, Promise<Blob>>()
const objectUrls = new WeakMap<Blob, string>()
const players = new WeakMap<Blob, HTMLAudioElement>()
let activePlayer: HTMLAudioElement | null = null

export function adlerScoreSpeech(correct: number, total: number, scorePercent: number) {
  const correctSafe = Math.max(0, Math.round(correct))
  const totalSafe = Math.max(1, Math.round(total))
  const percentSafe = Math.max(0, Math.min(100, Math.round(scorePercent)))
  const praise = percentSafe === 100 ? 'Alles richtig. Ausgezeichnet!' : percentSafe >= 70 ? 'Gut gemacht!' : 'Weiter üben. Du schaffst das!'
  return `${correctSafe} von ${totalSafe} richtig. ${percentSafe} Punkte. ${praise}`
}

export async function prepareAdlerScoreVoice(correct: number, total: number, scorePercent: number): Promise<Blob> {
  const text = adlerScoreSpeech(correct, total, scorePercent)
  const cached = prepared.get(text)
  if (cached) return cached

  const request = (async () => {
    const { data, error } = await supabase.auth.getSession()
    const token = data.session?.access_token
    if (error || !token) throw new Error('unauthorized')
    const response = await fetch('/api/fadwa/voice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ text, consent: true }),
    })
    if (!response.ok) throw new Error(`voice_${response.status}`)
    const blob = await response.blob()
    if (blob.size <= 44) throw new Error('voice_empty')
    return blob
  })()
  prepared.set(text, request)
  try { return await request } catch (error) { prepared.delete(text); throw error }
}

// Call directly from the replay button: audio.play() runs inside that user gesture,
// which is required by mobile browser autoplay policies.
export function playAdlerScoreVoice(blob: Blob): Promise<boolean> {
  try {
    let player = players.get(blob)
    if (!player) {
      let url = objectUrls.get(blob)
      if (!url) { url = URL.createObjectURL(blob); objectUrls.set(blob, url) }
      player = new Audio(url)
      players.set(blob, player)
    }
    if (activePlayer && activePlayer !== player) { activePlayer.pause(); activePlayer.currentTime = 0 }
    activePlayer = player
    player.currentTime = 0
    return player.play().then(() => true).catch(() => false)
  } catch { return Promise.resolve(false) }
}

export function stopAdlerScoreVoice(): void {
  if (!activePlayer) return
  activePlayer.pause()
  activePlayer.currentTime = 0
  activePlayer = null
}
