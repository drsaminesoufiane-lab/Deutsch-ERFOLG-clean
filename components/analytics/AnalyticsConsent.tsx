'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useLanguage } from '@/contexts/LanguageContext'

const KEY = 'deutsch_erfolg_analytics_consent_v1'
const GTM = 'GTM-MV93WWNZ'
const GA = 'G-LRHS96TV6Y'
type Choice = 'accepted' | 'declined'
const copy = {
  de: { title: 'Deine Cookie-Einstellungen', desc: 'Mit deiner Zustimmung nutzen wir Google Analytics über Google Tag Manager, um die Nutzung unserer Plattform zu verstehen. Du kannst ablehnen oder deine Entscheidung jederzeit ändern.', accept: 'Statistik erlauben', reject: 'Ablehnen', settings: 'Cookies', close: 'Schließen' },
  fr: { title: 'Vos préférences de cookies', desc: 'Avec votre accord, nous utilisons Google Analytics via Google Tag Manager pour comprendre l’utilisation de notre plateforme. Vous pouvez refuser ou modifier votre choix à tout moment.', accept: 'Accepter les statistiques', reject: 'Refuser', settings: 'Cookies', close: 'Fermer' },
  en: { title: 'Your cookie preferences', desc: 'With your permission, we use Google Analytics through Google Tag Manager to understand how our platform is used. You can decline or change your choice at any time.', accept: 'Allow analytics', reject: 'Decline', settings: 'Cookies', close: 'Close' },
  ar: { title: 'تفضيلات ملفات تعريف الارتباط', desc: 'بموافقتك نستخدم Google Analytics عبر Google Tag Manager لفهم استخدام المنصة. يمكنك الرفض أو تغيير اختيارك في أي وقت.', accept: 'قبول الإحصائيات', reject: 'رفض', settings: 'ملفات الارتباط', close: 'إغلاق' },
}
type TagWindow = Window & { dataLayer?: unknown[]; [key: string]: unknown }
function readChoice(): Choice | null {
  try { const v = localStorage.getItem(KEY); return v === 'accepted' || v === 'declined' ? v : null } catch { return null }
}
function startTags() {
  if (!['deutsch-erfolg.com', 'www.deutsch-erfolg.com'].includes(location.hostname)) return
  if (document.getElementById('de-consented-gtm')) return
  const w = window as unknown as TagWindow
  const layer = w.dataLayer = w.dataLayer || []
  function gtag(..._args: unknown[]) { layer.push(arguments) }
  w['ga-disable-' + GA] = false
  gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
  gtag('consent', 'update', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
  layer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
  const script = document.createElement('script')
  script.id = 'de-consented-gtm'; script.async = true
  script.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM
  document.head.appendChild(script)
}
function removeAnalyticsCookies() {
  for (const part of document.cookie.split(';')) {
    const name = part.split('=')[0].trim()
    if (!/^(_ga(?:_|$)|_gid$|_gat(?:_|$))/.test(name)) continue
    for (const domain of ['', '; Domain=deutsch-erfolg.com', '; Domain=' + location.hostname]) {
      document.cookie = name + '=; Max-Age=0; Path=/' + domain + '; SameSite=Lax; Secure'
    }
  }
}
export default function AnalyticsConsent() {
  const { language } = useLanguage()
  const path = usePathname() || ""
  const student = path.startsWith("/espace-etudiant")
  const settings = path === "/espace-etudiant/parametres"
  const t = copy[language] || copy.de
  const [choice, setChoice] = useState<Choice | null>(null)
  const [ready, setReady] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const saved = readChoice()
    setChoice(saved); setOpen(!saved); setReady(true)
    if (saved === 'accepted') startTags()
    const sync = (event: StorageEvent) => {
      if (event.key !== KEY) return
      const next = readChoice()
      if (next !== 'accepted' && document.getElementById('de-consented-gtm')) {
        ;(window as unknown as TagWindow)['ga-disable-' + GA] = true
        location.reload(); return
      }
      setChoice(next); setOpen(!next)
      if (next === 'accepted') startTags()
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  function choose(next: Choice) {
    try { localStorage.setItem(KEY, next) } catch { /* choice applies for this document */ }
    setChoice(next); setOpen(false)
    if (next === 'accepted') { startTags(); return }
    const w = window as unknown as TagWindow
    w['ga-disable-' + GA] = true
    removeAnalyticsCookies()
    if (document.getElementById('de-consented-gtm')) location.reload()
  }
  if (!ready || (!open && choice && student && !settings)) return null
  return <div className="de-analytics-consent" lang={language} dir={language === 'ar' ? 'rtl' : 'ltr'}>
    {open ? <section className="de-cookie-panel" role="region" aria-label={t.title}>
      <div className="de-cookie-heading"><strong>{t.title}</strong>{choice && <button type="button" className="de-cookie-close" onClick={() => setOpen(false)} aria-label={t.close}>×</button>}</div>
      <p>{t.desc}</p>
      <div className="de-cookie-actions"><button type="button" onClick={() => choose('declined')}>{t.reject}</button><button type="button" onClick={() => choose('accepted')}>{t.accept}</button></div>
    </section> : <button type="button" className="de-cookie-settings" onClick={() => setOpen(true)}>{t.settings}</button>}
    <style jsx>{`
      .de-analytics-consent {position:fixed;inset-inline-start:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:120;color:#172b4d;font-family:inherit;max-width:calc(100vw - 24px)}
      .de-cookie-panel {width:min(440px,calc(100vw - 24px));background:#faf8f3;border:1px solid #b49760;border-radius:12px;padding:16px;box-shadow:0 5px 24px #172b4d26;box-sizing:border-box}
      .de-cookie-heading {display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:15px}
      .de-cookie-panel p {font-size:13px;line-height:1.55;margin:8px 0 14px;color:#46546a}
      .de-cookie-actions {display:flex;gap:8px;flex-wrap:wrap}
      .de-cookie-actions button {flex:1 1 130px;background:#172b4d;color:#fff;border:1px solid #172b4d;border-radius:7px;padding:10px;font:inherit;font-size:13px;font-weight:600;cursor:pointer}
      .de-cookie-settings,.de-cookie-close {background:#faf8f3;color:#172b4d;border:1px solid #b49760;border-radius:7px;padding:5px 9px;font:inherit;font-size:11px;cursor:pointer}
      button:focus-visible {outline:2px solid #b49760;outline-offset:3px}
    `}</style>
  </div>
}

// DE48_PR_FADWA
