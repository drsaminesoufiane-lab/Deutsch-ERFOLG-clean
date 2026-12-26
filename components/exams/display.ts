import {modelltestNumber} from '../../lib/exams/model-navigation'
export {modelltestNumber} from '../../lib/exams/model-navigation'

/** Stable catalogue order based on the displayed test number, then title. */
export function compareModelltests<T extends { title: string }>(a: T, b: T): number {
  const aNumber = modelltestNumber(a.title)
  const bNumber = modelltestNumber(b.title)
  if (aNumber !== null && bNumber !== null && aNumber !== bNumber) return aNumber - bNumber
  if (aNumber !== null && bNumber === null) return -1
  if (aNumber === null && bNumber !== null) return 1
  return a.title.localeCompare(b.title, undefined, { numeric: true, sensitivity: 'base' })
}
