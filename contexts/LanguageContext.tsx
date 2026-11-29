'use client'

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import type { Session } from '@supabase/supabase-js'
import fr from '@/translations/fr'
import de from '@/translations/de'
import en from '@/translations/en'
import ar from '@/translations/ar'

// DE_SMART_LANGUAGE_V1
export type Language = 'fr' | 'de' | 'en' | 'ar'
const LANGUAGE_KEY = 'deutsch_erfolg_language'
const VISITOR_KEY = 'deutsch_erfolg_visitor_language_v1'
const META_KEY = 'deutsch_erfolg_language'
const accountKey = (id: string) => 'deutsch_erfolg_account_language_v1:' + id
export function isLanguage(value: unknown): value is Language {
  return value === 'de' || value === 'fr' || value === 'en' || value === 'ar'
}
function read(key: string): Language | null {
  try { const value = localStorage.getItem(key); return isLanguage(value) ? value : null } catch { return null }
}
function write(key: string, value: Language) {
  try { localStorage.setItem(key, value) } catch { /* optional storage */ }
}
function browserLanguage(): Language {
  for (const code of navigator.languages?.length ? navigator.languages : [navigator.language]) {
    const base = code.toLowerCase().split(/[-_]/)[0]
    if (isLanguage(base)) return base
  }
  return 'en'
}
function visitorLanguage(): Language { return read(VISITOR_KEY) ?? browserLanguage() }
function persistEffective(value: Language) {
  write(LANGUAGE_KEY, value) // compatibility with legacy learning pages
  try { document.cookie = LANGUAGE_KEY + '=' + value + '; Path=/; Max-Age=31536000; SameSite=Lax' + (window.location.protocol === 'https:' ? '; Secure' : '') } catch { /* optional */ }
}
const translations = { fr, de, en, ar }
type Translation = typeof fr
type LanguageContextType = {
  language: Language
  preferredLanguage: Language
  setLanguage: (language: Language) => void
  saveLanguage: (language: Language) => Promise<boolean>
  isRTL: boolean
  t: Translation
}
const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Stable initial value for SSR/hydration. Explicit SEO pages have static translations.
  const [preferredLanguage, setPreferred] = useState<Language>('de')
  const pathname = usePathname() || '/'
  const match = pathname.match(/^\/apprendre-allemand\/(fr|de|en|ar)\/?$/)
  const routeLanguage = match && isLanguage(match[1]) ? match[1] : null
  const language = routeLanguage ?? preferredLanguage
  const current = useRef<string | null | undefined>(undefined)
  const generation = useRef(0)
  const queue = useRef<Promise<boolean>>(Promise.resolve(true))
  const legacy = useRef<Language | null>(null)

  function apply(value: Language) {
    persistEffective(value)
    setPreferred(value)
  }

  useEffect(() => {
    let alive = true
    let timer: ReturnType<typeof setTimeout> | undefined
    legacy.current = read(LANGUAGE_KEY)
    current.current = undefined
    const resolveSession = async (session: Session | null) => {
      if (!alive) return
      const id = session?.user.id ?? null
      if (id === current.current) return
      const initial = current.current === undefined
      current.current = id
      const revision = ++generation.current
      if (!id) { apply(visitorLanguage()); return }
      const metadata: unknown = session?.user.user_metadata?.[META_KEY]
      if (isLanguage(metadata)) { write(accountKey(id), metadata); apply(metadata); return }
      const cached = read(accountKey(id))
      if (cached) { apply(cached); return }
      // Read the old profile preference if present; not required by the new implementation.
      try {
        const { data, error } = await supabase.from('profiles').select('language').eq('id', id).maybeSingle()
        if (!alive || revision !== generation.current || current.current !== id) return
        const value: unknown = !error ? data?.language : null
        const fallback = isLanguage(value) ? value : (initial ? legacy.current : null) ?? visitorLanguage()
        apply(fallback)
      } catch {
        if (alive && revision === generation.current && current.current === id) apply((initial ? legacy.current : null) ?? visitorLanguage())
      }
    }
    // Defer Supabase queries outside the auth callback to avoid auth-lock deadlocks.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => { void resolveSession(session) }, 0)
    })
    const onStorage = (event: StorageEvent) => {
      const id = current.current
      if ((id && event.key === accountKey(id)) || (!id && event.key === VISITOR_KEY)) {
        if (isLanguage(event.newValue)) { ++generation.current; apply(event.newValue) }
      }
    }
    const onBrowserLanguage = () => { if (current.current === null && !read(VISITOR_KEY)) apply(browserLanguage()) }
    window.addEventListener('storage', onStorage)
    window.addEventListener('languagechange', onBrowserLanguage)
    return () => { alive = false; ++generation.current; if (timer) clearTimeout(timer); subscription.unsubscribe(); window.removeEventListener('storage', onStorage); window.removeEventListener('languagechange', onBrowserLanguage) }
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
  }, [language])

  async function saveLanguage(value: Language): Promise<boolean> {
    if (!isLanguage(value)) return false
    ++generation.current
    const id = current.current
    apply(value)
    if (!id) { write(VISITOR_KEY, value); return true }
    write(accountKey(id), value)
    // Serialize writes; the preference is display-only, never an authorization input.
    const task = queue.current.catch(() => false).then(async () => {
      if (current.current !== id) return false
      try {
        const { data, error } = await supabase.auth.getUser()
        if (error || data.user?.id !== id || current.current !== id) return false
        const result = await supabase.auth.updateUser({ data: { [META_KEY]: value } })
        return !result.error
      } catch { return false }
    })
    queue.current = task
    return task
  }
  const setLanguage = (value: Language) => { void saveLanguage(value) }
  return <LanguageContext.Provider value={{ language, preferredLanguage, setLanguage, saveLanguage, isRTL: language === 'ar', t: translations[language] as Translation }}>{children}</LanguageContext.Provider>
}
export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) throw new Error('useLanguage doit être utilisé dans LanguageProvider')
  return context
}
