import { triggerAdlerScore } from '@/lib/adler/reactions'

// Legacy call sites report completed scores to the central ADLER result window.
export function celebratePerfectScore(correct: number, total: number) {
  triggerAdlerScore(correct, total)
}

export default function ExerciseCelebration() { return null }
