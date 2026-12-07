import { createHash } from 'node:crypto'

/** Stable identity for one script, model, speaker set, and TTS configuration. */
export function audioFingerprint({ text, model, speakers, generation }) {
  const canonical = JSON.stringify({
    text: (typeof text === 'string' ? text : JSON.stringify(text)).normalize('NFC').replace(/\s+/g, ' ').trim(),
    model: String(model),
    speakers: [...speakers].sort((a, b) => String(a.id ?? a.speaker).localeCompare(String(b.id ?? b.speaker))),
    generation: Object.fromEntries(Object.entries(generation).sort(([a], [b]) => a.localeCompare(b))),
  })
  return createHash('sha256').update(canonical).digest('hex')
}
