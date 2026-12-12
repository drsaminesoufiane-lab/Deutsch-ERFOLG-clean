const clips = {
  perfect: '/adler/score-perfect.wav',
  high: '/adler/score-high.wav',
  good: '/adler/score-good.wav',
  encouragement: '/adler/score-encouragement.wav',
} as const

const players = new Map<keyof typeof clips, HTMLAudioElement>()
const START_DEADLINE_MS = 250

/** Preload the short, local German clips before a result can arrive. */
export function preloadAdlerVoice(): void {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return
  for (const [key, src] of Object.entries(clips) as [keyof typeof clips, string][]) {
    if (players.has(key)) continue
    const audio = new Audio(src)
    audio.preload = 'auto'
    audio.load()
    players.set(key, audio)
  }
}

function clipForScore(scorePercent: number): keyof typeof clips {
  if (scorePercent >= 100) return 'perfect'
  if (scorePercent >= 80) return 'high'
  if (scorePercent >= 60) return 'good'
  return 'encouragement'
}

/** Start an already-preloaded local clip; abandon it if it does not start promptly. */
export function playAdlerScoreVoice(_correct: number, _total: number, scorePercent: number, sequence?: number): void {
  if (typeof window === 'undefined') return
  preloadAdlerVoice()
  const audio = players.get(clipForScore(Math.max(0, Math.min(100, scorePercent))))
  if (!audio) return

  stopAdlerScoreVoice()
  audio.currentTime = 0
  const markPrefix = sequence === undefined ? null : `adler-score-${sequence}`
  let settled = false
  const deadline = window.setTimeout(() => {
    if (settled) return
    settled = true
    audio.pause()
    audio.currentTime = 0
  }, START_DEADLINE_MS)
  const started = () => {
    if (settled) return
    settled = true
    window.clearTimeout(deadline)
    audio.removeEventListener('playing', started)
    if (markPrefix) {
      const audioMark = `${markPrefix}-audio`
      performance.mark(audioMark)
      try { performance.measure(`${markPrefix}-voice-start-ms`, `${markPrefix}-trigger`, audioMark) } catch { /* Measurement is optional. */ }
    }
  }
  audio.addEventListener('playing', started, { once: true })
  void audio.play().then(started).catch(() => {
    if (settled) return
    settled = true
    window.clearTimeout(deadline)
    audio.removeEventListener('playing', started)
    audio.pause()
    audio.currentTime = 0
  })
}

export function stopAdlerScoreVoice(): void {
  for (const audio of players.values()) {
    audio.pause()
    audio.currentTime = 0
  }
}
