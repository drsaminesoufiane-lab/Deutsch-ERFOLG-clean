export type AdlerReactionKind = 'correct' | 'incorrect' | 'streak' | 'perfect' | 'result' | 'unlock' | 'reward' | 'help' | 'dictionary'
export type AdlerLevel = 'A1' | 'A2' | 'B1' | 'B2'

export const ADLER_REACTION_EVENT = 'de-adler-reaction'
export const ADLER_REACTION_PREF_EVENT = 'de-adler-reaction-preference'
const PREF_KEY = 'de-adler-reactions-v1'

export type AdlerReactionPayload = { kind: AdlerReactionKind; level?: AdlerLevel; text?: string; correct?: number; total?: number; scorePercent?: number }

const messages: Record<AdlerLevel, Record<AdlerReactionKind, readonly string[]>> = {
  A1: {
    correct: ['Sehr gut!', 'Richtig! Weiter so.', 'Klasse gemacht!'], incorrect: ['Macht nichts. Versuch es noch einmal.', 'Fast! Du schaffst das.', 'Weiterüben hilft.'], streak: ['Drei richtige Antworten! Stark!', 'Du bist heute richtig gut dabei.'], perfect: ['100 von 100! Fantastisch!', 'Alles richtig – du hast es geschafft!'], result: ['Gut gemacht! Sieh dir dein Ergebnis an.', 'Du hast die Übung geschafft. Weiter so!'], unlock: ['Meistertraining ist jetzt bereit!', 'Extra-Kick freigeschaltet! Los geht’s!'], reward: ['Du hast XP und DE Coins gesammelt. Super!'], help: ['Sollen wir das zusammen Schritt für Schritt üben?', 'Eine kleine Erklärung kann helfen.'], dictionary: ['Ein neues Wort gelernt – sehr gut!']
  },
  A2: {
    correct: ['Sehr gut gelöst!', 'Genau richtig. Weiter so!', 'Das hast du gut gemacht.'], incorrect: ['Kein Problem – aus Fehlern lernt man.', 'Fast richtig. Probier es noch einmal.', 'Bleib dran, du wirst sicherer.'], streak: ['Drei Treffer in Folge – klasse!', 'Du findest gerade richtig gut in den Rhythmus.'], perfect: ['100 von 100! Eine starke Leistung!', 'Alles richtig – du kannst stolz auf dich sein!'], result: ['Gut gemacht! Sieh dir dein Ergebnis an.', 'Du bist mit der Übung fertig. Bleib dran!'], unlock: ['Meistertraining ist freigeschaltet!', 'Extra-Kick ist bereit für dich!'], reward: ['Neue XP und DE Coins – weiter so!'], help: ['Möchtest du einen Tipp oder eine kurze Erklärung?', 'Wir können diese Aufgabe gemeinsam wiederholen.'], dictionary: ['Wortschatz erweitert! Ein Wort mehr sitzt.']
  },
  B1: {
    correct: ['Richtig erkannt – sehr gut!', 'Genau, deine Lösung stimmt.', 'Stark gelöst. Mach weiter so!'], incorrect: ['Das war knapp. Der nächste Versuch zählt.', 'Fehler gehören dazu – prüf den Satz noch einmal.', 'Bleib dran, du machst Fortschritte.'], streak: ['Drei richtige Antworten nacheinander – beeindruckend!', 'Du arbeitest gerade sehr konzentriert.'], perfect: ['100/100 – eine hervorragende Leistung!', 'Perfekt gelöst. Das hast du dir erarbeitet!'], result: ['Gut gemacht! Dein Ergebnis ist bereit.', 'Du hast die Übung abgeschlossen. Weiter so!'], unlock: ['Meistertraining ist jetzt offen. Viel Erfolg!', 'Extra-Kick freigeschaltet – bereit für die nächste Runde?'], reward: ['XP und DE Coins erhalten – dein Einsatz zahlt sich aus!'], help: ['Sollen wir die Regel kurz gemeinsam wiederholen?', 'Ein kleiner Hinweis könnte jetzt helfen. Möchtest du ihn?'], dictionary: ['Gutes neues Wort für deinen aktiven Wortschatz!']
  },
  B2: {
    correct: ['Sehr präzise gelöst!', 'Richtig – deine Analyse war überzeugend.', 'Ausgezeichnet, das passt genau.'], incorrect: ['Noch nicht ganz. Prüfe die Feinheiten im Kontext.', 'Guter Ansatz – schau dir die Formulierung noch einmal an.', 'Das ist ein sinnvoller Lernschritt. Versuch es erneut.'], streak: ['Drei richtige Antworten am Stück – starke Konzentration!', 'Deine Trefferquote ist gerade ausgezeichnet.'], perfect: ['100/100 – souverän gemeistert!', 'Eine perfekte Runde. Großartige Arbeit!'], result: ['Gut gemacht! Hier ist dein Ergebnis.', 'Du hast die Übung abgeschlossen. Bleib weiter so konzentriert!'], unlock: ['Meistertraining freigeschaltet – auf zur Vertiefung!', 'Extra-Kick verfügbar. Zeig, was du kannst!'], reward: ['Deine Leistung bringt XP und DE Coins. Glückwunsch!'], help: ['Möchtest du die zugrunde liegende Regel kurz auffrischen?', 'Ich kann dir einen gezielten Hinweis anbieten.'], dictionary: ['Ein präziser Begriff mehr für deinen Wortschatz.']
  }
}

const lastIndex = new Map<string, number>()
let lastAt = 0
let activeLevel: AdlerLevel = 'B1'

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
  const now = Date.now()
  const priority = kind === 'perfect'
  if (!priority && now - lastAt < 1500) return
  const choices = messages[level][kind]
  const key = `${level}:${kind}`
  let index = Math.floor(Math.random() * choices.length)
  const previous = lastIndex.get(key)
  if (choices.length > 1 && index === previous) index = (index + 1) % choices.length
  lastIndex.set(key, index)
  lastAt = now
  window.dispatchEvent(new CustomEvent<AdlerReactionPayload>(ADLER_REACTION_EVENT, { detail: { kind, level, text: choices[index] } }))
}

export function triggerAdlerScore(correct: number, total: number, level: AdlerLevel = activeLevel): void {
  if (typeof window === 'undefined' || !isAdlerReactionsEnabled() || !Number.isFinite(correct) || !Number.isFinite(total) || total <= 0) return
  const safeTotal = Math.max(1, Math.round(total))
  const safeCorrect = Math.max(0, Math.min(safeTotal, Math.round(correct)))
  const scorePercent = Math.round(safeCorrect / safeTotal * 100)
  const kind: AdlerReactionKind = scorePercent === 100 ? 'perfect' : 'result'
  const choices = messages[level][kind]
  const key = `${level}:${kind}`
  let index = Math.floor(Math.random() * choices.length)
  const previous = lastIndex.get(key)
  if (choices.length > 1 && index === previous) index = (index + 1) % choices.length
  lastIndex.set(key, index)
  lastAt = Date.now()
  window.dispatchEvent(new CustomEvent<AdlerReactionPayload>(ADLER_REACTION_EVENT, {
    detail: { kind, level, text: choices[index], correct: safeCorrect, total: safeTotal, scorePercent },
  }))
}
