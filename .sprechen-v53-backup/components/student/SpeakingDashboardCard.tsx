
'use client'

import Link from 'next/link'
import { Mic, ChevronLeft, ChevronRight } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'

const translations = {
  fr: {
    dash: 'Entraînement oral Goethe',
    dashSub: 'Entraînez-vous à parler allemand',
    offline: 'Entraînement B1 · B2',
  },
  de: {
    dash: 'Goethe Sprechtraining',
    dashSub: 'Übe deine Deutschkenntnisse',
    offline: 'B1 · B2 Training',
  },
  en: {
    dash: 'Goethe Speaking Training',
    dashSub: 'Practice your German speaking skills',
    offline: 'B1 · B2 Training',
  },
  ar: {
    dash: 'التدريب على المحادثة Goethe',
    dashSub: 'طوّر مهاراتك في التحدث بالألمانية',
    offline: 'تدريب B1 · B2',
  },
}

export default function SpeakingDashboardCard() {
  const { language, isRTL } = useLanguage()
  const t = translations[language as keyof typeof translations] || translations.de

  return (
    <Link
      className="de-speak-dash-card"
      href="/espace-etudiant/speaking-training"
    >
      <span className="ds-dash-icon">
        <Mic size={30} />
      </span>

      <div className="ds-dash-text">
        <strong>{t.dash}</strong>
        <small>{t.dashSub}</small>
        <span className="ds-dash-level">B1 · B2</span>
        <span className="ds-dash-state">{t.offline}</span>
      </div>

      {isRTL ? <ChevronLeft size={23} /> : <ChevronRight size={23} />}

      <style jsx global>{`
        .de-speak-dash-card {
          display: flex;
          align-items: center;
          gap: 16px;
          margin: 16px 0;
          padding: 20px;
          background: var(--de-school-c-142743, #142743);
          border: 1px solid var(--de-school-c-d6b56d66, #d6b56d66);
          border-radius: 15px;
          color: #fff;
          text-decoration: none;
          min-width: 0;
          transition: background .18s, transform .18s;
        }
        .de-speak-dash-card:hover,
        .de-speak-dash-card:active {
          background: var(--de-school-c-203b60, #203b60);
          color: #fff;
        }
        .de-speak-dash-card:active {
          transform: scale(.99);
        }
        .de-speak-dash-card:focus-visible {
          outline: 2px solid var(--de-school-c-b49760, #b49760);
          outline-offset: 3px;
        }
        .de-speak-dash-card .ds-dash-icon {
          display: grid;
          place-items: center;
          flex: 0 0 58px;
          height: 58px;
          background: var(--de-school-c-d6b56d, #d6b56d);
          border-radius: 12px;
          color: var(--de-school-c-142743, #142743);
        }
        .de-speak-dash-card .ds-dash-text {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 6px 12px;
          flex: 1;
          min-width: 0;
        }
        .de-speak-dash-card strong {
          font-size: 20px;
          flex-basis: 100%;
          color: #fff;
        }
        .de-speak-dash-card small {
          font-size: 13px;
          color: var(--de-school-c-dbe2ee, #dbe2ee);
          flex-basis: 100%;
        }
        .de-speak-dash-card .ds-dash-level {
          font-size: 11px;
          padding: 4px 8px;
          border: 1px solid var(--de-school-c-d6b56d80, #d6b56d80);
          border-radius: 5px;
          color: var(--de-school-c-e6c77f, #e6c77f);
        }
        .de-speak-dash-card .ds-dash-state {
          font-size: 11px;
          color: var(--de-school-c-e6c77f, #e6c77f);
        }
        .de-speak-dash-card > svg {
          color: var(--de-school-c-d6b56d, #d6b56d);
          flex-shrink: 0;
        }
        @media (max-width: 600px) {
          .de-speak-dash-card {
            padding: 14px;
            gap: 11px;
          }
          .de-speak-dash-card .ds-dash-icon {
            flex-basis: 48px;
            height: 48px;
          }
          .de-speak-dash-card strong {
            font-size: 17px;
          }
          .de-speak-dash-card small {
            font-size: 12px;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .de-speak-dash-card {
            transition: none;
            transform: none !important;
          }
        }
      `}</style>
    </Link>
  )
}
