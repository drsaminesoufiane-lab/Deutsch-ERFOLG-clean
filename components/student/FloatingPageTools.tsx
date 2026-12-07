'use client'

import { usePathname } from 'next/navigation'

import { createContext, useContext, useEffect } from 'react'
import Link from 'next/link'
import { ArrowUp, Crown, ArrowUpRight } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import LanguageSwitcher from '@/components/student/LanguageSwitcher'

export type SubscriptionStatus = 'unknown' | 'free' | 'trial' | 'paid'
export const SubscriptionContext = createContext<SubscriptionStatus>('unknown')

const labels = {
  fr: { top: 'Retour en haut', free: 'Version gratuite', trial: 'Essai gratuit', pro: 'Version PRO', upgrade: 'Passer à PRO', desc: 'Débloquez toutes les fonctionnalités.' },
  de: { top: 'Nach oben', free: 'Kostenlose Version', trial: 'Kostenlose Testphase', pro: 'PRO-Version', upgrade: 'PRO werden', desc: 'Alle Funktionen freischalten.' },
  en: { top: 'Back to top', free: 'Free version', trial: 'Free trial', pro: 'PRO version', upgrade: 'Upgrade to PRO', desc: 'Unlock all features.' },
  ar: { top: 'العودة إلى الأعلى', free: 'النسخة المجانية', trial: 'الفترة التجريبية المجانية', pro: 'نسخة PRO', upgrade: 'الترقية إلى PRO', desc: 'استفد من جميع المزايا.' },
}

export function ProNameBadge() {
  const status = useContext(SubscriptionContext)
  const { language } = useLanguage()
  if (status !== 'paid') return null
  return <span className="de-pro-name-badge"><Crown size={15} aria-hidden="true" />{labels[language].pro}</span>
}

export default function FloatingPageTools({ showOffer = false, routeLanguage, showLanguage = true }: { showOffer?: boolean; routeLanguage?: 'de' | 'fr' | 'en' | 'ar'; showLanguage?: boolean }) {
  const { language: preferredLanguage } = useLanguage()
  const language = routeLanguage ?? preferredLanguage

  // Keep the chapter shortcut attached to the moving edge of the mobile
  // navigation drawer. When the drawer is closed its exposed edge is at 0;
  // when it opens, the shortcut follows its measured edge.
  useEffect(() => {
    const sidebar = document.querySelector<HTMLElement>('.student-sidebar')
    if (!sidebar) return
    const root = document.documentElement
    const syncEdge = () => {
      const rect = sidebar.getBoundingClientRect()
      const rtl = getComputedStyle(sidebar).direction === 'rtl'
      const edge = rtl ? window.innerWidth - rect.left : rect.right
      root.style.setProperty('--de-floating-sidebar-edge', `${Math.max(0, Math.round(edge))}px`)
      const mobile = window.matchMedia('(max-width: 700px)').matches
      const back = document.querySelector<HTMLElement>('.de-floating-back')
      const label = back?.querySelector<HTMLElement>('.de-floating-back-label')
      const top = document.querySelector<HTMLElement>('.de-scroll-top')
      const help = document.querySelector<HTMLElement>('.de51-help-launch')
      if (mobile && back) {
        back.style.setProperty('width', '44px', 'important')
        back.style.setProperty('height', '154px', 'important')
        back.style.setProperty('min-height', '154px', 'important')
        back.style.setProperty('max-height', 'none', 'important')
        back.style.setProperty('display', 'flex', 'important')
        back.style.setProperty('flex-direction', 'column', 'important')
        back.style.setProperty('gap', '9px', 'important')
        back.style.setProperty('padding', '12px 5px', 'important')
        back.style.setProperty('background', 'rgba(255,253,248,.94)', 'important')
        back.style.setProperty('border-radius', rtl ? '12px 0 0 12px' : '0 12px 12px 0', 'important')
        back.style.setProperty('border-inline-start', '0', 'important')
        back.style.setProperty('border-inline-end', '1px solid #b49760', 'important')
        back.style.setProperty('left', rtl ? 'auto' : `${Math.max(0, Math.round(edge))}px`, 'important')
        back.style.setProperty('right', rtl ? `${Math.max(0, Math.round(edge))}px` : 'auto', 'important')
        if (label) {
          label.style.setProperty('display', 'block', 'important')
          label.style.setProperty('position', 'static', 'important')
          label.style.setProperty('writing-mode', 'vertical-rl', 'important')
          label.style.setProperty('text-orientation', 'sideways', 'important')
          label.style.setProperty('transform', 'none', 'important')
          label.style.setProperty('font-size', '11px', 'important')
          label.style.setProperty('white-space', 'nowrap', 'important')
        }
      }
      if (mobile) top?.style.setProperty('transform', 'translateY(-64px)', 'important')
      else top?.style.removeProperty('transform')
      if (mobile) help?.style.setProperty('display', 'none', 'important')
      if (!mobile && back) {
        ;['width','height','min-height','max-height','display','flex-direction','gap','padding','background','border-radius','border-inline-start','border-inline-end','left','right'].forEach(name => back.style.removeProperty(name))
        if (label) ['display','position','writing-mode','text-orientation','transform','font-size','white-space'].forEach(name => label.style.removeProperty(name))
      }
    }
    syncEdge()
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(syncEdge)
    resize?.observe(sidebar)
    const mutation = new MutationObserver(syncEdge)
    mutation.observe(sidebar, { attributes: true, attributeFilter: ['class', 'style'] })
    sidebar.addEventListener('transitionend', syncEdge)
    window.addEventListener('resize', syncEdge)
    return () => {
      resize?.disconnect()
      mutation.disconnect()
      sidebar.removeEventListener('transitionend', syncEdge)
      window.removeEventListener('resize', syncEdge)
      root.style.removeProperty('--de-floating-sidebar-edge')
    }
  }, [])

  // DE_FLOATING_CHAPTER_BACK_RTL_V1
  const deFloatingPath = usePathname()
  const deChapterSegment = deFloatingPath?.match(/^\/espace-etudiant\/apprentissage\/grammaire\/([^/]+)\/?$/)?.[1]
  const deChapterId = (() => {
    if (!deChapterSegment) return ''
    try { return decodeURIComponent(deChapterSegment) } catch { return deChapterSegment }
  })()
  const deBackHref = deChapterId ? `/espace-etudiant/apprentissage/grammaire#${encodeURIComponent(deChapterId)}` : ''
  const deBackLabel = ({ de: 'Zur\u00fcck zu den Kapiteln', fr: 'Retour aux chapitres', en: 'Back to chapters', ar: '\u0627\u0644\u0639\u0648\u062f\u0629 \u0625\u0644\u0649 \u0627\u0644\u0641\u0635\u0648\u0644' })[language]

  const status = useContext(SubscriptionContext)
  const t = labels[language]
  return (
    <div className="de-floating-tools" lang={language} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {showOffer && (status === 'trial' || status === 'free') && (
        <Link className="de-subscription-offer" href="/espace-etudiant/pro">
          <span className="de-offer-heading"><Crown size={23} aria-hidden="true" /><strong>{status === 'trial' ? t.trial : t.free}</strong></span>
          <span className="de-offer-desc">{t.desc}</span>
          <span className="de-offer-action">{t.upgrade}<ArrowUpRight size={15} aria-hidden="true" /></span>
        </Link>
      )}
      <div className="de-floating-controls">
        {deBackHref && (
          <Link className="de-floating-back" href={deBackHref} scroll={false} aria-label={deBackLabel} title={deBackLabel}>
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7M5 12h14" /></svg>
            <span className="de-floating-back-label">{deBackLabel}</span>
          </Link>
        )}
        <button type="button" className="de-scroll-top" title={t.top} aria-label={t.top}
          onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}>
          <ArrowUp size={20} aria-hidden="true" />
        </button>
        {showLanguage && <LanguageSwitcher routeLanguage={routeLanguage} />}
      </div>
    </div>
  )
}
