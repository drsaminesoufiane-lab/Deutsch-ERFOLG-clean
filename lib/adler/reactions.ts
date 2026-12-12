export type AdlerReactionKind = 'correct' | 'incorrect' | 'streak' | 'perfect' | 'result' | 'unlock' | 'reward' | 'help' | 'dictionary'
export type AdlerLevel = 'A1' | 'A2' | 'B1' | 'B2'

export const ADLER_REACTION_EVENT = 'de-adler-reaction'
export const ADLER_REACTION_PREF_EVENT = 'de-adler-reaction-preference'
const PREF_KEY = 'de-adler-reactions-v1'

export type AdlerReactionPayload = { kind: AdlerReactionKind; level?: AdlerLevel; text?: string; correct?: number; total?: number; scorePercent?: number; sequence?: number }

const messages: Record<AdlerLevel, Record<AdlerReactionKind, readonly string[]>> = {
  A1: {
    correct: ['Sehr gut!', 'Richtig!', 'Klasse!'], incorrect: ['Macht nichts.', 'Fast!', 'Weiterüben hilft.'], streak: ['Drei Treffer! Stark!', 'Du bist gut dabei!'], perfect: ['100 von 100! Fantastisch!', 'Alles richtig!'], result: ['Gut gemacht!', 'Übung geschafft!'], unlock: ['Meistertraining ist bereit!', 'Extra-Kick ist frei!'], reward: ['XP und DE Coins erhalten!'], help: ['Noch einmal Schritt für Schritt?', 'Eine kurze Erklärung hilft.'], dictionary: ['Neues Wort gelernt!']
  },
  A2: {
    correct: ['Sehr gut!', 'Genau richtig!', 'Gut gelöst!'], incorrect: ['Kein Problem.', 'Fast richtig!', 'Bleib dran!'], streak: ['Drei Treffer! Klasse!', 'Du bist im Rhythmus!'], perfect: ['100 von 100! Stark!', 'Alles richtig!'], result: ['Gut gemacht!', 'Übung geschafft!'], unlock: ['Meistertraining ist frei!', 'Extra-Kick ist bereit!'], reward: ['XP und DE Coins erhalten!'], help: ['Ein Tipp könnte helfen.', 'Regel kurz wiederholen?'], dictionary: ['Wortschatz erweitert!']
  },
  B1: {
    correct: ['Richtig erkannt!', 'Genau, das stimmt.', 'Stark gelöst!'], incorrect: ['Knapp daneben.', 'Prüf den Satz noch einmal.', 'Bleib dran!'], streak: ['Drei richtige Antworten! Stark!', 'Du arbeitest konzentriert!'], perfect: ['100/100 – hervorragend!', 'Perfekt gelöst!'], result: ['Dein Ergebnis ist bereit.', 'Übung abgeschlossen!'], unlock: ['Meistertraining ist offen!', 'Extra-Kick freigeschaltet!'], reward: ['XP und DE Coins erhalten!'], help: ['Regel kurz wiederholen?', 'Ein kleiner Hinweis könnte helfen.'], dictionary: ['Wortschatz erweitert!']
  },
  B2: {
    correct: ['Präzise gelöst!', 'Richtig analysiert.', 'Ausgezeichnet!'], incorrect: ['Noch nicht ganz.', 'Prüfe den Kontext.', 'Guter Ansatz!'], streak: ['Drei Treffer in Folge!', 'Starke Konzentration!'], perfect: ['100/100 – souverän!', 'Perfekte Runde!'], result: ['Dein Ergebnis ist bereit.', 'Übung abgeschlossen!'], unlock: ['Meistertraining freigeschaltet!', 'Extra-Kick ist verfügbar!'], reward: ['XP und DE Coins erhalten!'], help: ['Regel kurz auffrischen?', 'Ein Hinweis könnte helfen.'], dictionary: ['Wortschatz erweitert!']
  }
}

const lastIndex = new Map<string, number>()
let reactionSequence = 0
let activeLevel: AdlerLevel = 'B1'
let lastScoreSignature = ''
let lastScoreAt = 0

export function setAdlerLearnerLevel(value: unknown): void {
  const normalized = typeof value === 'string' ? value.toUpperCase() : ''
  if (normalized === 'A1' || normalized === 'A2' || normalized === 'B1' || normalized === 'B2') activeLevel = normalized
}

export function isAdlerReactionsEnabled(): boolean {
  if (typeof window === 'undefined') return true
  try { return window.localStorage.getItem(PREF_KEY) !== 'off' } catch { return true }
}

export function setAdlerReactionsEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return
  try { window.localStorage.setItem(PREF_KEY, enabled ? 'on' : 'off') } catch { /* Optional preference. */ }
  window.dispatchEvent(new CustomEvent(ADLER_REACTION_PREF_EVENT, { detail: enabled }))
}

export function triggerAdlerReaction(kind: AdlerReactionKind, level: AdlerLevel = activeLevel): void {
  if (typeof window === 'undefined' || !isAdlerReactionsEnabled()) return
  const choices = messages[level][kind]
  const key = `${level}:${kind}`
  let index = Math.floor(Math.random() * choices.length)
  const previous = lastIndex.get(key)
  if (choices.length > 1 && index === previous) index = (index + 1) % choices.length
  lastIndex.set(key, index)
  reactionSequence++
  window.dispatchEvent(new CustomEvent<AdlerReactionPayload>(ADLER_REACTION_EVENT, { detail: { kind, level, text: choices[index], sequence: reactionSequence } }))
}

export function triggerAdlerScore(correct: number, total: number, level: AdlerLevel = activeLevel): void {
  if (typeof window === 'undefined' || !isAdlerReactionsEnabled() || !Number.isFinite(correct) || !Number.isFinite(total) || total <= 0) return
  const safeTotal = Math.max(1, Math.round(total))
  const safeCorrect = Math.max(0, Math.min(safeTotal, Math.round(correct)))
  const scorePercent = Math.round(safeCorrect / safeTotal * 100)
  const signature = `${safeCorrect}:${safeTotal}:${scorePercent}`
  const now = performance.now()
  if (signature === lastScoreSignature && now - lastScoreAt < 500) return
  lastScoreSignature = signature
  lastScoreAt = now
  const kind: AdlerReactionKind = scorePercent === 100 ? 'perfect' : 'result'
  const choices = messages[level][kind]
  const key = `${level}:${kind}`
  let index = Math.floor(Math.random() * choices.length)
  const previous = lastIndex.get(key)
  if (choices.length > 1 && index === previous) index = (index + 1) % choices.length
  lastIndex.set(key, index)
  reactionSequence++
  performance.mark(`adler-score-${reactionSequence}-trigger`)
  window.dispatchEvent(new CustomEvent<AdlerReactionPayload>(ADLER_REACTION_EVENT, {
    detail: { kind, level, text: choices[index], correct: safeCorrect, total: safeTotal, scorePercent, sequence: reactionSequence },
  }))
}
