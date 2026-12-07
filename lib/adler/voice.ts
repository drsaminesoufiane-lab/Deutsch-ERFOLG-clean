import { speakFadwaAI } from '@/lib/fadwa/voice'

export function speakAdlerScoreWithAI(correct: number, total: number, scorePercent: number) {
  const correctSafe = Math.max(0, Math.round(correct))
  const totalSafe = Math.max(1, Math.round(total))
  const percentSafe = Math.max(0, Math.min(100, Math.round(scorePercent)))
  const praise = percentSafe === 100 ? 'Ausgezeichnet, eine perfekte Leistung!' : percentSafe >= 70 ? 'Gut gemacht, du hast die Übung abgeschlossen.' : 'Danke für deine Arbeit. Übung macht dich sicherer.'
  const speech = `Du hast ${correctSafe} von ${totalSafe} Aufgaben richtig. Dein Ergebnis: ${percentSafe} von 100 Punkten. ${praise}`

  void speakFadwaAI(speech, async signal => {
    const { supabase } = await import('@/lib/supabase')
    const { data, error } = await supabase.auth.getSession()
    const token = data.session?.access_token
    if (error || !token) throw new Error('unauthorized')
    const response = await fetch('/api/fadwa/voice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ text: speech, consent: true }),
      signal,
    })
    if (!response.ok) throw new Error('voice_unavailable')
    return response.blob()
  }, { kind: 'reading', rate: 1, caption: `ADLER AI · ${percentSafe}/100` })
}
