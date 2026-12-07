'use client'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useLanguage } from '@/contexts/LanguageContext'
import { Sparkles, X } from 'lucide-react'
import { ADLER_REACTION_EVENT, ADLER_REACTION_PREF_EVENT, isAdlerReactionsEnabled, setAdlerReactionsEnabled, setAdlerLearnerLevel, type AdlerLevel, type AdlerReactionKind } from '@/lib/adler/reactions'
import '@/components/student/adler/adler-reactions.css'
import { supabase } from '@/lib/supabase'

type Notice = { id: number; kind: AdlerReactionKind; text: string }
export default function AdlerReactionEngine() {
  const path = usePathname()
  const { language } = useLanguage()
  const [notice, setNotice] = useState<Notice | null>(null)
  const [enabled, setEnabled] = useState(true)
  useEffect(() => {
    setEnabled(isAdlerReactionsEnabled())
    const syncLevel = (user: { user_metadata?: Record<string, unknown> } | null) => { setAdlerLearnerLevel(user?.user_metadata?.niveau ?? user?.user_metadata?.level) }
    void supabase.auth.getSession().then(({ data }) => syncLevel(data.session?.user ?? null))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => syncLevel(session?.user ?? null))
    const reaction = (event: Event) => {
      const payload = (event as CustomEvent<{ kind: AdlerReactionKind; text?: string }>).detail
      if (!payload?.text || !isAdlerReactionsEnabled()) return
      setNotice({ id: Date.now(), kind: payload.kind, text: payload.text })
    }
    const preference = (event: Event) => setEnabled((event as CustomEvent<boolean>).detail)
    window.addEventListener(ADLER_REACTION_EVENT, reaction)
    window.addEventListener(ADLER_REACTION_PREF_EVENT, preference)
    return () => { subscription.unsubscribe(); window.removeEventListener(ADLER_REACTION_EVENT, reaction); window.removeEventListener(ADLER_REACTION_PREF_EVENT, preference) }
  }, [])
  useEffect(() => { setNotice(null) }, [path])
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 4200)
    return () => window.clearTimeout(timer)
  }, [notice])
  if (path?.includes('/examens/session/') || path?.includes('/speaking-training/session/')) return null
  const labels = { fr: ['Désactiver les réactions ADLER', 'Activer les réactions ADLER', 'Fermer'], de: ['ADLER-Reaktionen ausschalten', 'ADLER-Reaktionen einschalten', 'Schließen'], en: ['Turn off ADLER reactions', 'Turn on ADLER reactions', 'Close'], ar: ['إيقاف تفاعلات أدلر', 'تشغيل تفاعلات أدلر', 'إغلاق'] }[language as 'fr'|'de'|'en'|'ar'] || ['ADLER-Reaktionen ausschalten', 'ADLER-Reaktionen einschalten', 'Schließen']
  const celebratory = notice && ['perfect', 'unlock', 'reward'].includes(notice.kind)
  return <div className="adler-reaction-dock" aria-live="polite" aria-atomic="true">
    {notice && <aside key={notice.id} className={`adler-reaction-toast${celebratory ? ' celebratory' : ''}`} role="status">
      {celebratory && <span className="adler-reaction-sparkles" aria-hidden="true">✦　✧　✦</span>}
      <img src="/adler/adler-ai.webp" width="42" height="42" alt="" />
      <p>{notice.text}</p>
      {notice.kind === 'help' && <button type="button" className="adler-reaction-help" onClick={() => window.dispatchEvent(new Event('de-adler-open-chat'))}>ADLER AI</button>}
      <button type="button" className="adler-reaction-close" aria-label={labels[2]} onClick={() => setNotice(null)}><X size={15}/></button>
    </aside>}
    <button type="button" className="adler-reaction-setting" aria-pressed={enabled} title={enabled ? labels[0] : labels[1]} onClick={() => setAdlerReactionsEnabled(!enabled)}><Sparkles size={14}/><span>ADLER</span></button>
  </div>
}
