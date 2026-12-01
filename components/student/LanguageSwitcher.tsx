'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/contexts/LanguageContext'

// DE_COMPACT_LANGUAGE_V1
const languages = [
  { code: 'de', flag: '🇩🇪', name: 'Deutsch' },
  { code: 'fr', flag: '🇫🇷', name: 'Français' },
  { code: 'en', flag: '🇬🇧', name: 'English' },
  { code: 'ar', flag: '🇲🇦', name: 'العربية' },
] as const

const labels = { de: 'Sprache auswählen', fr: 'Choisir la langue', en: 'Select language', ar: 'اختر اللغة' }

export default function LanguageSwitcher({ routeLanguage }: { routeLanguage?: 'de' | 'fr' | 'en' | 'ar' } = {}) {
  const { language: preferredLanguage, saveLanguage } = useLanguage()
  const language = routeLanguage ?? preferredLanguage
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [syncError, setSyncError] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const menuId = useId()
  const selected = languages.find(item => item.code === language) ?? languages[0]

  useEffect(() => {
    if (!open) return
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false)
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') { setOpen(false); trigger.current?.focus() }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <div ref={root} className="language-switcher de-compact-language" onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }}>
      <button ref={trigger} type="button" className="language-switcher-trigger" dir="ltr"
        aria-label={`${labels[selected.code]}: ${selected.name}`} title={selected.name}
        aria-expanded={open} aria-controls={open ? menuId : undefined} onClick={() => setOpen(value => !value)}>
        <span className="language-switcher-flag" aria-hidden="true">{selected.flag}</span>
        <span>{selected.code.toUpperCase()}</span>
      </button>
      {syncError && <span role="status" style={{position:'absolute',insetInlineEnd:0,bottom:'100%',width:180,padding:8,background:'#fff',color:"var(--de-school-c-172b4d,#172b4d)",border:"1px solid var(--de-school-c-d6b56d,#d6b56d)",borderRadius:6,fontSize:12}}>{({fr:'Langue locale enregistrée. Synchronisation indisponible.',de:'Lokal gespeichert. Synchronisierung nicht verfügbar.',en:'Saved locally. Sync unavailable.',ar:'تم الحفظ محليًا. المزامنة غير متاحة.'})[language]}</span>}
      {open && <div id={menuId} className="language-switcher-menu" role="group" aria-label={labels[selected.code]}>
        {languages.map(item => (
          <button key={item.code} type="button" dir="ltr" lang={item.code}
            className={`language-switcher-option${item.code === language ? ' active' : ''}`}
            aria-label={item.name} title={item.name} aria-pressed={item.code === language}
            onClick={() => {
              setOpen(false); trigger.current?.focus()
              if (routeLanguage) {
                if (item.code !== routeLanguage) router.push(`/apprendre-allemand/${item.code}`)
              } else {
                setSyncError(false)
                void saveLanguage(item.code).then(ok => setSyncError(!ok))
              }
            }}>
            <span className="language-switcher-flag" aria-hidden="true">{item.flag}</span>
            <span>{item.code.toUpperCase()}</span>
          </button>
        ))}
      </div>}
    </div>
  )
}
