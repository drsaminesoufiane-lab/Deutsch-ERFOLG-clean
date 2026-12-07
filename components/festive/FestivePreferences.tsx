'use client'

import { useEffect, useState } from 'react'
import { CalendarDays, Sparkles } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import {
  FESTIVE_PREFERENCES_EVENT,
  type FestivePreferences,
  readFestivePreferences,
  saveFestivePreferences,
} from './preferences'

const copy = {
  fr: { title: 'Décorations festives', description: 'Choisissez les fêtes et les animations affichées dans Deutsch Erfolg.', international: 'Fêtes internationales', germany: 'Fêtes allemandes', morocco: 'Fêtes marocaines', islamic: 'Fêtes musulmanes', christian: 'Fêtes chrétiennes', motion: 'Animations festives' },
  de: { title: 'Festdekoration', description: 'Wähle die Feste und Animationen aus, die in Deutsch Erfolg angezeigt werden.', international: 'Internationale Feste', germany: 'Deutsche Feste', morocco: 'Marokkanische Feste', islamic: 'Muslimische Feste', christian: 'Christliche Feste', motion: 'Festliche Animationen' },
  en: { title: 'Festive decorations', description: 'Choose which holidays and animations appear in Deutsch Erfolg.', international: 'International holidays', germany: 'German holidays', morocco: 'Moroccan holidays', islamic: 'Muslim holidays', christian: 'Christian holidays', motion: 'Festive animations' },
  ar: { title: 'زينة المناسبات', description: 'اختر المناسبات والحركات التي تظهر في دويتش إرفولغ.', international: 'المناسبات الدولية', germany: 'الأعياد الألمانية', morocco: 'الأعياد المغربية', islamic: 'الأعياد الإسلامية', christian: 'الأعياد المسيحية', motion: 'الحركات الاحتفالية' },
} as const

const preferenceKeys = ['international', 'germany', 'morocco', 'islamic', 'christian', 'motion'] as const

export default function FestivePreferences() {
  const { language } = useLanguage()
  const t = copy[language] || copy.fr
  const [preferences, setPreferences] = useState<FestivePreferences>({ international: true, germany: true, morocco: true, islamic: false, christian: false, motion: true })

  useEffect(() => {
    const sync = () => setPreferences(readFestivePreferences())
    sync()
    window.addEventListener(FESTIVE_PREFERENCES_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(FESTIVE_PREFERENCES_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  function update(key: keyof FestivePreferences, checked: boolean) {
    const next = { ...preferences, [key]: checked }
    setPreferences(next)
    saveFestivePreferences(next)
  }

  return <section className="festive-preferences-card" lang={language} dir={language === 'ar' ? 'rtl' : 'ltr'}>
    <div className="festive-preferences-heading">
      <span className="festive-preferences-icon"><CalendarDays size={20}/></span>
      <div><h2>{t.title}</h2><p>{t.description}</p></div>
    </div>
    <div className="festive-preferences-options">
      {preferenceKeys.map(key => <label key={key} className="festive-preference-row">
        <span className="festive-preference-copy">{key === 'motion' && <Sparkles size={16}/>}<span>{t[key]}</span></span>
        <input type="checkbox" checked={preferences[key]} onChange={event => update(key, event.target.checked)} aria-label={t[key]}/>
      </label>)}
    </div>
    <style jsx>{`
      .festive-preferences-card{margin-top:18px;padding:clamp(18px,3.5vw,32px);border:1px solid var(--pe-border,#e5dfd4);border-radius:10px;background:#fff;box-shadow:var(--de-shadow,0 3px 12px rgba(25,43,67,.045));color:var(--pe-navy,#192b43)}
      .festive-preferences-heading{display:flex;align-items:flex-start;gap:12px;padding-bottom:15px;border-bottom:1px solid var(--pe-border,#e5dfd4)}
      .festive-preferences-icon{width:40px;height:40px;flex:none;display:grid;place-items:center;border:1px solid #d6b56d66;border-radius:10px;background:#f7f1e4;color:#967337}
      .festive-preferences-heading h2{margin:0;font-size:21px;font-weight:500}
      .festive-preferences-heading p{margin:5px 0 0;color:var(--pe-muted,#687589);font-size:13px;line-height:1.55}
      .festive-preferences-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 18px;padding-top:14px}
      .festive-preference-row{min-width:0;min-height:46px;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 10px;border:1px solid var(--pe-border,#e5dfd4);border-radius:8px;background:#fff;font-size:13px;font-weight:550;cursor:pointer}
      .festive-preference-row:hover{background:#fcfaf5;border-color:#d6b56d88}
      .festive-preference-copy{display:flex;align-items:center;gap:8px;min-width:0}
      .festive-preference-copy svg{flex:none;color:#98722c}
      .festive-preference-row input{width:18px;height:18px;flex:none;accent-color:#9b7738;cursor:pointer}
      .festive-preferences-card :is(input):focus-visible{outline:2px solid #a8792e;outline-offset:3px}
      @media(max-width:600px){.festive-preferences-options{grid-template-columns:minmax(0,1fr)}.festive-preferences-heading h2{font-size:18px}}
      @media(prefers-reduced-motion:reduce){.festive-preference-row{transition:none}}
    `}</style>
  </section>
}
