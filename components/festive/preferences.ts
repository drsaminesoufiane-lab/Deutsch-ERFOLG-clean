export type FestivePreferences = {
  international: boolean
  germany: boolean
  morocco: boolean
  islamic: boolean
  christian: boolean
  motion: boolean
}

export const FESTIVE_PREFERENCES_KEY = 'de_festive_preferences_v1'
export const FESTIVE_PREFERENCES_EVENT = 'de-festive-preferences-change'
export const FESTIVE_DEFAULTS: FestivePreferences = {
  international: true,
  germany: true,
  morocco: true,
  islamic: false,
  christian: false,
  motion: true,
}

export function readFestivePreferences(): FestivePreferences {
  try {
    const stored = JSON.parse(localStorage.getItem(FESTIVE_PREFERENCES_KEY) || '{}')
    return Object.fromEntries(
      (Object.keys(FESTIVE_DEFAULTS) as (keyof FestivePreferences)[]).map(key => [
        key,
        typeof stored[key] === 'boolean' ? stored[key] : FESTIVE_DEFAULTS[key],
      ]),
    ) as FestivePreferences
  } catch {
    return FESTIVE_DEFAULTS
  }
}

export function saveFestivePreferences(preferences: FestivePreferences) {
  try {
    localStorage.setItem(FESTIVE_PREFERENCES_KEY, JSON.stringify(preferences))
    window.dispatchEvent(new Event(FESTIVE_PREFERENCES_EVENT))
  } catch {
    // Keep the current page usable when browser storage is unavailable.
  }
}
