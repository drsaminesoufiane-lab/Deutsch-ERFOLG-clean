import { triggerAdlerReaction } from '@/lib/adler/reactions'

// Compatibility adapter: existing score call sites now feed the lightweight ADLER Reaction Engine.
export function celebratePerfectScore(correct: number, total: number) {
  if (typeof window === 'undefined' || !Number.isFinite(total) || total <= 0 || correct !== total) return
  triggerAdlerReaction('perfect')
}

export default function ExerciseCelebration() { return null }
