'use client'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useLanguage } from '@/contexts/LanguageContext'
import { Check, Sparkles, X } from 'lucide-react'
import { ADLER_REACTION_EVENT, ADLER_REACTION_PREF_EVENT, isAdlerReactionsEnabled, setAdlerReactionsEnabled, setAdlerLearnerLevel, type AdlerLevel, type AdlerReactionKind, type AdlerReactionPayload } from '@/lib/adler/reactions'
import { playAdlerScoreVoice, preloadAdlerVoice, stopAdlerScoreVoice } from '@/lib/adler/voice'
import '@/components/student/adler/adler-reactions.css'
import { supabase } from '@/lib/supabase'

type Notice = AdlerReactionPayload & { id: number; kind: AdlerReactionKind; text: string }
export default function AdlerReactionEngine() {
  const path = usePathname()
  const { language } = useLanguage()
  const [notice, setNotice] = useState<Notice | null>(null)
  const [enabled, setEnabled] = useState(true)
  const scoreDialog = useRef<HTMLDialogElement>(null)
  const reactionSequence = useRef(0)
  const activePriority = useRef(0)
  const announcedSequences = useRef(new Set<number>())
  const suppressReactions = useRef(false)
  suppressReactions.current = !!path?.includes('/examens/session/') || !!path?.includes('/speaking-training/session/')
  useEffect(() => {
    setEnabled(isAdlerReactionsEnabled())
    const mascot = new Image()
    mascot.src = '/adler/adler-ai.webp'
    preloadAdlerVoice()
    const syncLevel = (user: { user_metadata?: Record<string, unknown> } | null) => { setAdlerLearnerLevel(user?.user_metadata?.niveau ?? user?.user_metadata?.level) }
    void supabase.auth.getSession().then(({ data }) => syncLevel(data.session?.user ?? null))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => syncLevel(session?.user ?? null))
    const reaction = (event: Event) => {
      const payload = (event as CustomEvent<AdlerReactionPayload>).detail
      if (!payload?.text || suppressReactions.current || !isAdlerReactionsEnabled()) return
      const priority = ({ correct: 1, incorrect: 1, dictionary: 1, help: 2, streak: 3, reward: 4, unlock: 4, result: 5, perfect: 6 } as const)[payload.kind]
      if (priority < activePriority.current) return
      activePriority.current = priority
      stopAdlerScoreVoice()
      if (payload.scorePercent !== undefined && payload.correct !== undefined && payload.total !== undefined) {
        const sequence = payload.sequence ?? reactionSequence.current + 1
        if (!announcedSequences.current.has(sequence)) {
          announcedSequences.current.add(sequence)
          if (announcedSequences.current.size > 20) announcedSequences.current.clear()
          // Speak inside the synchronous result event. This avoids an async Gemini
          // request and preserves Safari/iOS user-activation for speech playback.
          playAdlerScoreVoice(payload.correct, payload.total, payload.scorePercent, sequence)
        }
      }
      reactionSequence.current += 1
      setNotice({ ...payload, id: reactionSequence.current, kind: payload.kind, text: payload.text })
      if (payload.scorePercent !== undefined && payload.sequence !== undefined) {
        const sequence = payload.sequence
        requestAnimationFrame(() => {
          const visibleMark = `adler-score-${sequence}-visible`
          performance.mark(visibleMark)
          try { performance.measure(`adler-score-${sequence}-visual-ms`, `adler-score-${sequence}-trigger`, visibleMark) } catch { /* Measurement is optional. */ }
        })
      }
    }
    const preference = (event: Event) => {
      const next = (event as CustomEvent<boolean>).detail
      setEnabled(next)
      if (!next) {
        setNotice(null)
        stopAdlerScoreVoice()
        if (scoreDialog.current?.open) scoreDialog.current.close()
      }
    }
    window.addEventListener(ADLER_REACTION_EVENT, reaction)
    window.addEventListener(ADLER_REACTION_PREF_EVENT, preference)
    return () => { subscription.unsubscribe(); window.removeEventListener(ADLER_REACTION_EVENT, reaction); window.removeEventListener(ADLER_REACTION_PREF_EVENT, preference) }
  }, [])
  useEffect(() => { setNotice(null); stopAdlerScoreVoice(); scoreDialog.current?.close() }, [path])
  useEffect(() => { if (!notice) activePriority.current = 0 }, [notice])
  useEffect(() => {
    if (suppressReactions.current || notice?.scorePercent === undefined || notice.correct === undefined || notice.total === undefined) {
      if (scoreDialog.current?.open) scoreDialog.current.close()
      return
    }
    if (!scoreDialog.current?.open) scoreDialog.current?.show()
  }, [notice])
  useEffect(() => {
    if (!notice) return
    const duration = notice.scorePercent !== undefined ? 3000 : ['perfect', 'unlock', 'reward'].includes(notice.kind) ? 2800 : 1500
    const timer = window.setTimeout(() => {
      if (notice.scorePercent !== undefined) scoreDialog.current?.close()
      setNotice(current => current?.id === notice.id ? null : current)
    }, duration)
    return () => window.clearTimeout(timer)
  }, [notice])
  if (path?.includes('/examens/session/') || path?.includes('/speaking-training/session/')) return null
  const labels = { fr: ['Désactiver les réactions ADLER', 'Activer les réactions ADLER', 'Fermer', 'Résultat de l’exercice'], de: ['ADLER-Reaktionen ausschalten', 'ADLER-Reaktionen einschalten', 'Schließen', 'Übungsergebnis'], en: ['Turn off ADLER reactions', 'Turn on ADLER reactions', 'Close', 'Exercise result'], ar: ['إيقاف تفاعلات أدلر', 'تشغيل تفاعلات أدلر', 'إغلاق', 'نتيجة التمرين'] }[language as 'fr'|'de'|'en'|'ar'] || ['ADLER-Reaktionen ausschalten', 'ADLER-Reaktionen einschalten', 'Schließen', 'Übungsergebnis']
  const celebratory = notice && ['perfect', 'unlock', 'reward'].includes(notice.kind)
  const hasScore = notice?.scorePercent !== undefined && notice.correct !== undefined && notice.total !== undefined
  return <div className="adler-reaction-dock" aria-live="polite" aria-atomic="true">
    {notice && hasScore && <dialog ref={scoreDialog} className="adler-score-dialog" aria-labelledby="adler-score-title" aria-live="polite" dir={language === 'ar' ? 'rtl' : 'ltr'} lang={language} onClose={() => { stopAdlerScoreVoice(); setNotice(current => current?.scorePercent === undefined ? current : null) }}>
      <div className="adler-score-card" key={notice.id}>
        <button type="button" className="adler-score-close" aria-label={labels[2]} onClick={() => scoreDialog.current?.close()}><X size={17}/></button>
        <div className="adler-score-top"><span className="adler-score-eagle"><img src="/adler/adler-ai.webp" width="54" height="54" alt=""/><i><Check size={14}/></i></span><div><small>ADLER AI · {labels[3]}</small><h2 id="adler-score-title">{notice.scorePercent === 100 ? 'Perfekt!' : notice.text}</h2></div></div>
        <p className="adler-score-points-label">{language === 'fr' ? 'Points' : language === 'en' ? 'Points' : language === 'ar' ? 'النقاط' : 'Punkte'}</p>
        <div className={`adler-score-value${notice.scorePercent === 100 ? ' is-perfect' : ''}`} aria-label={`${notice.scorePercent} von 100 Punkten`} dir="ltr"><strong>{notice.scorePercent}</strong><span>/100</span></div>
        <p className="adler-score-count" dir="ltr"><strong>{notice.correct} / {notice.total}</strong> <span>·</span> {language === 'fr' ? 'bonnes réponses' : language === 'en' ? 'correct answers' : language === 'ar' ? 'إجابات صحيحة' : 'richtige Antworten'}</p>
        <div className="adler-score-actions"><button type="button" className="adler-score-dismiss" onClick={() => scoreDialog.current?.close()}>{labels[2]}</button></div>
      </div>
    </dialog>}
    {notice && !hasScore && <aside key={notice.id} className={`adler-reaction-toast${celebratory ? ' celebratory' : ''}`} role="status">
      {celebratory && <span className="adler-reaction-sparkles" aria-hidden="true">✦　✧　✦</span>}
      <img src="/adler/adler-ai.webp" width="42" height="42" alt="" />
      <p>{notice.text}</p>
      {notice.kind === 'help' && <button type="button" className="adler-reaction-help" onClick={() => window.dispatchEvent(new Event('de-adler-open-chat'))}>ADLER AI</button>}
      <button type="button" className="adler-reaction-close" aria-label={labels[2]} onClick={() => setNotice(null)}><X size={15}/></button>
    </aside>}
    <button type="button" className="adler-reaction-setting" aria-pressed={enabled} title={enabled ? labels[0] : labels[1]} onClick={() => setAdlerReactionsEnabled(!enabled)}><Sparkles size={14}/><span>ADLER</span></button>
  </div>
}
