/** Read the editorial Modelltest number from its human-facing title. */
export function modelltestNumber(input: string | { title?: string; catalog_number?: number | null }): number | null {
  if (typeof input !== 'string' && Number.isInteger(input.catalog_number) && Number(input.catalog_number) > 0) return Number(input.catalog_number)
  const title = typeof input === 'string' ? input : input.title || ''
  const named = title.match(/\bmodelltest\s*(?:nr\.?\s*)?0*(\d+)\b/i)
  if (named) return Number(named[1])
  const trailing = title.match(/\b0*(\d+)\s*$/)
  return trailing ? Number(trailing[1]) : null
}

/** Stable catalogue order based on the displayed test number, then title. */
export function compareModelltests<T extends { title: string }>(a: T, b: T): number {
  const aNumber = modelltestNumber(a.title)
  const bNumber = modelltestNumber(b.title)
  if (aNumber !== null && bNumber !== null && aNumber !== bNumber) return aNumber - bNumber
  if (aNumber !== null && bNumber === null) return -1
  if (aNumber === null && bNumber !== null) return 1
  return a.title.localeCompare(b.title, undefined, { numeric: true, sensitivity: 'base' })
}
