'use client'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useLanguage } from '@/contexts/LanguageContext'
import { Check, Sparkles, Volume2, X } from 'lucide-react'
import { ADLER_REACTION_EVENT, ADLER_REACTION_PREF_EVENT, isAdlerReactionsEnabled, setAdlerReactionsEnabled, setAdlerLearnerLevel, type AdlerLevel, type AdlerReactionKind, type AdlerReactionPayload } from '@/lib/adler/reactions'
import { playAdlerScoreVoice, prepareAdlerScoreVoice, preloadAdlerVoice, stopAdlerScoreVoice, unlockAdlerVoice } from '@/lib/adler/voice'
import '@/components/student/adler/adler-reactions.css'
import { supabase } from '@/lib/supabase'

type Notice = AdlerReactionPayload & { id: number; kind: AdlerReactionKind; text: string }
type VoiceState = { id: number; blob: Blob | null; phase: 'loading' | 'ready' | 'playing' | 'played' | 'error' }
export default function AdlerReactionEngine() {
  const path = usePathname()
  const { language } = useLanguage()
  const [notice, setNotice] = useState<Notice | null>(null)
  const [enabled, setEnabled] = useState(true)
  const [voiceState, setVoiceState] = useState<VoiceState | null>(null)
  const scoreDialog = useRef<HTMLDialogElement>(null)
  const reactionSequence = useRef(0)
  const activePriority = useRef(0)
  const activeScore = useRef<number | null>(null)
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
      const id = ++reactionSequence.current
      const hasScore = payload.scorePercent !== undefined && payload.correct !== undefined && payload.total !== undefined
      if (hasScore) {
        activeScore.current = id
        // Unlock Safari's audio context in the same gesture as the final answer, and
        // start the original Gemini voice request immediately without delaying UI.
        unlockAdlerVoice()
        setVoiceState({ id, blob: null, phase: 'loading' })
        void prepareAdlerScoreVoice(payload.correct!, payload.total!, payload.scorePercent!).then(blob => {
          if (activeScore.current !== id) return
          setVoiceState({ id, blob, phase: 'playing' })
          return playAdlerScoreVoice(blob).then(played => {
            if (activeScore.current === id) setVoiceState({ id, blob, phase: played ? 'played' : 'ready' })
          })
        }).catch(() => {
          if (activeScore.current === id) setVoiceState({ id, blob: null, phase: 'error' })
        })
      } else {
        activeScore.current = null
        setVoiceState(null)
      }
      setNotice({ ...payload, id, kind: payload.kind, text: payload.text })
    }

    const preference = (event: Event) => {
      const next = (event as CustomEvent<boolean>).detail
      setEnabled(next)
      if (!next) {
        activeScore.current = null
        setNotice(null)
        setVoiceState(null)
        stopAdlerScoreVoice()
        if (scoreDialog.current?.open) scoreDialog.current.close()
      }
    }
    window.addEventListener(ADLER_REACTION_EVENT, reaction)
    window.addEventListener(ADLER_REACTION_PREF_EVENT, preference)
    return () => { subscription.unsubscribe(); window.removeEventListener(ADLER_REACTION_EVENT, reaction); window.removeEventListener(ADLER_REACTION_PREF_EVENT, preference); stopAdlerScoreVoice() }
  }, [])

  useEffect(() => {
    const inRestrictedExam = !!path?.includes('/examens/session/') || !!path?.includes('/speaking-training/session/')
    if (inRestrictedExam) {
      activeScore.current = null
      setNotice(null)
      setVoiceState(null)
      stopAdlerScoreVoice()
      scoreDialog.current?.close()
      return
    }
    // Keep a calculated result visible until its explicit close control is used.
    setNotice(current => current?.scorePercent === undefined ? null : current)
  }, [path])
  useEffect(() => { if (!notice) activePriority.current = 0 }, [notice])
  useEffect(() => {
    if (suppressReactions.current || notice?.scorePercent === undefined || notice.correct === undefined || notice.total === undefined) {
      if (scoreDialog.current?.open) scoreDialog.current.close()
      return
    }
    if (!scoreDialog.current?.open) scoreDialog.current?.showModal()
  }, [notice])
  useEffect(() => {
    if (!notice || notice.scorePercent !== undefined) return
    const duration = ['perfect', 'unlock', 'reward'].includes(notice.kind) ? 2800 : 1500
    const timer = window.setTimeout(() => setNotice(current => current?.id === notice.id ? null : current), duration)
    return () => window.clearTimeout(timer)
  }, [notice])

  function closeScoreDialog() {
    activeScore.current = null
    stopAdlerScoreVoice()
    setVoiceState(null)
    scoreDialog.current?.close()
  }

  async function playScoreAgain() {
    if (!notice || notice.scorePercent === undefined || notice.correct === undefined || notice.total === undefined) return
    const current = voiceState?.id === notice.id ? voiceState : null
    if (current?.phase === 'loading' || current?.phase === 'playing') return
    activeScore.current = notice.id
    unlockAdlerVoice()
    try {
      const blob = current?.blob || await prepareAdlerScoreVoice(notice.correct, notice.total, notice.scorePercent)
      if (activeScore.current !== notice.id) return
      setVoiceState({ id: notice.id, blob, phase: 'playing' })
      const played = await playAdlerScoreVoice(blob)
      if (activeScore.current === notice.id) setVoiceState({ id: notice.id, blob, phase: played ? 'played' : 'ready' })
    } catch {
      if (activeScore.current === notice.id) setVoiceState({ id: notice.id, blob: null, phase: 'error' })
    }
  }

  if (path?.includes('/examens/session/') || path?.includes('/speaking-training/session/')) return null
  const labels = { fr: ['Désactiver les réactions ADLER', 'Activer les réactions ADLER', 'Fermer', 'Écouter de nouveau', 'Résultat de l’exercice', 'Préparation de la voix…', 'Lecture…', 'La voix est indisponible'], de: ['ADLER-Reaktionen ausschalten', 'ADLER-Reaktionen einschalten', 'Schließen', 'Noch einmal anhören', 'Übungsergebnis', 'Stimme wird vorbereitet…', 'Wiedergabe…', 'Stimme nicht verfügbar'], en: ['Turn off ADLER reactions', 'Turn on ADLER reactions', 'Close', 'Listen again', 'Exercise result', 'Preparing voice…', 'Playing…', 'Voice unavailable'], ar: ['إيقاف تفاعلات أدلر', 'تشغيل تفاعلات أدلر', 'إغلاق', 'استمع مرة أخرى', 'نتيجة التمرين', 'جارٍ إعداد الصوت…', 'جارٍ التشغيل…', 'الصوت غير متاح'] }[language as 'fr'|'de'|'en'|'ar'] || ['ADLER-Reaktionen ausschalten', 'ADLER-Reaktionen einschalten', 'Schließen', 'Noch einmal anhören', 'Übungsergebnis', 'Stimme wird vorbereitet…', 'Wiedergabe…', 'Stimme nicht verfügbar']
  const celebratory = notice && ['perfect', 'unlock', 'reward'].includes(notice.kind)
  const hasScore = notice?.scorePercent !== undefined && notice.correct !== undefined && notice.total !== undefined
  return <div className="adler-reaction-dock" aria-live="polite" aria-atomic="true">
    {notice && hasScore && <dialog ref={scoreDialog} className="adler-score-dialog" aria-labelledby="adler-score-title" aria-live="polite" dir={language === 'ar' ? 'rtl' : 'ltr'} lang={language} onCancel={event => event.preventDefault()} onClose={() => { if (activeScore.current === notice.id) { activeScore.current = null; stopAdlerScoreVoice(); setVoiceState(null) }; setNotice(current => current?.scorePercent === undefined ? current : null) }}>
      <div className="adler-score-card" key={notice.id}>
        <button type="button" className="adler-score-close" aria-label={labels[2]} onClick={closeScoreDialog}><X size={17}/></button>
        <div className="adler-score-top"><span className="adler-score-eagle"><img src="/adler/adler-ai.webp" width="54" height="54" alt=""/><i><Check size={14}/></i></span><div><small>ADLER AI · {labels[4]}</small><h2 id="adler-score-title">{notice.scorePercent === 100 ? 'Herzlichen Glückwunsch!' : notice.text}</h2></div></div>
        <div className={`adler-score-value${notice.scorePercent === 100 ? ' is-perfect' : ''}`} aria-label={`${notice.scorePercent} von 100 Punkten`} dir="ltr"><strong>{notice.scorePercent}</strong><span>/100</span></div>
        <p className="adler-score-count" dir="ltr">{notice.correct} / {notice.total} <span>·</span> {language === 'fr' ? 'bonnes réponses' : language === 'en' ? 'correct answers' : language === 'ar' ? 'إجابات صحيحة' : 'richtige Antworten'}</p>
        <div className="adler-score-actions"><button type="button" className="adler-score-listen" disabled={voiceState?.id === notice.id && (voiceState.phase === 'loading' || voiceState.phase === 'playing')} onClick={() => void playScoreAgain()}><Volume2 size={16}/>{voiceState?.id === notice.id ? voiceState.phase === 'loading' ? labels[5] : voiceState.phase === 'playing' ? labels[6] : voiceState.phase === 'error' ? labels[7] : labels[3] : labels[3]}</button><button type="button" className="adler-score-dismiss" onClick={closeScoreDialog}>{labels[2]}</button></div>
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
