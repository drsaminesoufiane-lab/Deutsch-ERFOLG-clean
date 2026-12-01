'use client'

import { celebratePerfectScore } from '@/components/student/ExerciseCelebration'
import ExamNavigation from './ExamNavigation'

import DeutschErfolgBrandLogo from '@/components/DeutschErfolgBrandLogo'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
  GraduationCap,
  Languages,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff
} from 'lucide-react'

type Lang = 'fr' | 'ar' | 'en'

type Ad = {
  id: string
  title: string
  text: string
  fr: string
  ar: string
  en: string
}

type Situation = {
  id: number
  de: string
  fr: string
  ar: string
  en: string
}









export type Lesen3Content={title:string;ads:Ad[];situations:Situation[];correct:Record<number,string>;explanations?:Record<number,Record<Lang,string>>}
export default function LesenTeil3({content,number}:{content:Lesen3Content;number:number}) {
  const {title,ads,situations,correct,explanations={}}=content
  const options=['X',...ads.map(ad=>ad.id)]
  const [lang, setLang] = useState<Lang>('fr')
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [checked, setChecked] = useState<Record<number, boolean>>({})
  const [finished, setFinished] = useState(false)
  const [openAds, setOpenAds] = useState<string[]>([])
  const [openSituations, setOpenSituations] = useState<string[]>([])
  const [showSituations, setShowSituations] = useState(true)

  const score = useMemo(
    () =>
      situations.reduce(
        (sum, item) => sum + (answers[item.id] === correct[item.id] ? 1 : 0),
        0
      ),
    [answers]
  )

  function toggle(
    list: string[],
    setList: (value: string[]) => void,
    id: string
  ) {
    setList(
      list.includes(id)
        ? list.filter(item => item !== id)
        : [...list, id]
    )
  }

  function restart() {
    setAnswers({})
    setChecked({})
    setFinished(false)
    setOpenAds([])
    setOpenSituations([])
  }

  return (
    <main className="exercise-page">
      <header className="exercise-header">
        <Link href="/espace-etudiant/examens/b1/lesen" className="back-link">
          <ArrowLeft size={17} />
          Zurück zu Lesen B1
        </Link>

        <Link href="/espace-etudiant" className="header-brand">
          <DeutschErfolgBrandLogo size={35}/>
          <span>
            <span>Deutsch</span>
            <span>Erfolg</span>
          </span>
        </Link>
      </header>

      <div className="exercise-content">
        <div className="breadcrumb">
          B1 <span>›</span> Lesen <span>›</span> Teil 3 <span>›</span> {title}
        </div>

        <section className="exercise-hero">
          <div className="hero-label">B1 · LESEVERSTEHEN</div>
          <h1>{title}</h1>
          <p>
            Lesen Teil 3 – Ordnen Sie jeder Situation die passende Anzeige zu.
            Wenn es keine passende Anzeige gibt, wählen Sie X.
          </p>

          <div className="progress-area">
            <div className="progress-label">
              <span>Fortschritt</span>
              <strong>{Object.keys(answers).length}/{situations.length}</strong>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${Object.keys(answers).length / situations.length * 100}%`
                }}
              />
            </div>
          </div>
        </section>

        <div className="language-bar">
          <div className="language-label">
            <Languages size={18} />
            Langue de traduction
          </div>

          <select
            value={lang}
            onChange={e => setLang(e.target.value as Lang)}
          >
            <option value="fr">🇫🇷 Français</option>
            <option value="ar">🇲🇦 العربية</option>
            <option value="en">🇬🇧 English</option>
          </select>

          <span className="language-hint">
            Les traductions et explications s’affichent dans la langue choisie.
          </span>
        </div>

        <div className="instructions">
          <strong>Aufgabe:</strong> Lesen Sie die Situationen 1–10 und die
          Anzeigen A–L. Welche Anzeige passt zu welcher Situation? Für einige
          Situationen gibt es keine passende Anzeige. Markieren Sie in diesem
          Fall X.
        </div>

        <div className="layout-toolbar">
          <span className="layout-description">
            {showSituations
              ? 'Annonces et situations affichées'
              : 'Mode annonces : espace maximal'}
          </span>

          <button
            type="button"
            className="sidebar-toggle"
            onClick={() => setShowSituations(prev => !prev)}
            aria-expanded={showSituations}
            aria-controls="situations-panel"
          >
            {showSituations ? <EyeOff size={17} /> : <Eye size={17} />}
            {showSituations
              ? 'Masquer les situations'
              : 'Afficher les situations'}
          </button>
        </div>

        <div
          className={`exercise-columns ${
            showSituations ? '' : 'situations-hidden'
          }`}
        >
          <section className="ads-section">
            <div className="section-title">
              <h2>Anzeigen A–L</h2>
              <span>{ads.length} Anzeigen</span>
            </div>

            <div className="ads-scroll">
              <div className="ads-grid">
                {ads.map(ad => {
                  const opened = openAds.includes(ad.id)

                  return (
                    <article className="ad-card" key={ad.id}>
                      <div className="ad-heading">
                        <span className="ad-letter">{ad.id}</span>
                        <h3>{ad.title}</h3>
                      </div>

                      <p>{ad.text}</p>

                      <button
                        type="button"
                        className={`help-button ${opened ? 'active' : ''}`}
                        onClick={() => toggle(openAds, setOpenAds, ad.id)}
                      >
                        <Languages size={15} />
                        Traduction
                        {opened
                          ? <ChevronUp size={15} />
                          : <ChevronDown size={15} />}
                      </button>

                      {opened && (
                        <div
                          className={`translation-panel ${
                            lang === 'ar' ? 'arabic' : ''
                          }`}
                          dir={lang === 'ar' ? 'rtl' : 'ltr'}
                        >
                          {ad[lang]}
                        </div>
                      )}
                    </article>
                  )
                })}
              </div>
            </div>
          </section>

          {showSituations && (
            <aside className="situations-section" id="situations-panel">
              <div className="section-title">
                <h2>Situationen 1–10</h2>
                <span>{situations.length} questions</span>
              </div>

              <p className="section-hint">
                Choisissez l’annonce qui correspond à chaque situation.
              </p>

              <div className="situations-list">
                {situations.map(item => {
                  const answer = answers[item.id] || ''
                  const isChecked = !!checked[item.id] || finished
                  const isCorrect = answer === correct[item.id]
                  const translationOpened =
                    openSituations.includes(String(item.id))
                  const explanationOpened =
                    openSituations.includes(`exp-${item.id}`)

                  return (
                    <article
                      className={`situation-card ${
                        isChecked && answer
                          ? isCorrect
                            ? 'correct'
                            : 'incorrect'
                          : ''
                      }`}
                      key={item.id}
                    >
                      <div className="situation-top">
                        <span className="question-number">{item.id}</span>
                        <p>{item.de}</p>
                      </div>

                      <div className="answer-row">
                        <select
                          aria-label={`Réponse à la situation ${item.id}`}
                          value={answer}
                          disabled={finished}
                          onChange={e => {
                            const value=e.target.value
                            setAnswers(prev => {const next={...prev};if(value)next[item.id]=value;else delete next[item.id];return next})

                            setChecked(prev => ({
                              ...prev,
                              [item.id]: false
                            }))
                          }}
                        >
                          <option value="">Anzeige wählen…</option>

                          {options.map(option => (
                            <option value={option} key={option}>
                              {option === 'X'
                                ? 'X – keine Anzeige'
                                : `${option} – ${
                                    ads.find(ad => ad.id === option)?.title
                                  }`}
                            </option>
                          ))}
                        </select>

                        {!finished && (
                          <button
                            type="button"
                            className="individual-check-button"
                            disabled={!answer}
                            onClick={() =>
                              setChecked(prev => ({
                                ...prev,
                                [item.id]: true
                              }))
                            }
                            title="Réponse prüfen"
                          >
                            <CheckCircle2 size={15} />
                            Prüfen
                          </button>
                        )}
                      </div>

                      {isChecked && answer && (
                        <div
                          className={`feedback ${
                            isCorrect ? 'right' : 'wrong'
                          }`}
                        >
                          {isCorrect
                            ? '✓ Richtig! Sehr gut!'
                            : `✕ Leider falsch. Richtige Antwort: ${correct[item.id]}`}
                        </div>
                      )}

                      <div className="help-actions">
                        <button
                          type="button"
                          className={`help-button ${
                            translationOpened ? 'active' : ''
                          }`}
                          onClick={() =>
                            toggle(
                              openSituations,
                              setOpenSituations,
                              String(item.id)
                            )
                          }
                        >
                          <Languages size={14} />
                          Traduction
                          {translationOpened
                            ? <ChevronUp size={14} />
                            : <ChevronDown size={14} />}
                        </button>

                        <button
                          type="button"
                          className={`help-button ${
                            explanationOpened ? 'active' : ''
                          }`}
                          onClick={() =>
                            toggle(
                              openSituations,
                              setOpenSituations,
                              `exp-${item.id}`
                            )
                          }
                        >
                          <Lightbulb size={14} />
                          Explication
                        </button>
                      </div>

                      {translationOpened && (
                        <div
                          className={`translation-panel ${
                            lang === 'ar' ? 'arabic' : ''
                          }`}
                          dir={lang === 'ar' ? 'rtl' : 'ltr'}
                        >
                          {item[lang]}
                        </div>
                      )}

                      {explanationOpened && (
                        <div
                          className={`explanation-panel ${
                            lang === 'ar' ? 'arabic' : ''
                          }`}
                          dir={lang === 'ar' ? 'rtl' : 'ltr'}
                        >
                          {explanations[item.id]?.[lang] || ({fr:'Explication non disponible dans le contenu original.',en:'Explanation not available in the original content.',ar:'لا يوجد شرح في المحتوى الأصلي.'}[lang])}
                        </div>
                      )}
                    </article>
                  )
                })}
              </div>
            </aside>
          )}
        </div>

        <section className="exercise-actions">
          {!finished ? (
            <button
              type="button"
              className="check-button"
              onClick={() => {if(!finished && Object.keys(answers).length===situations.length){celebratePerfectScore(score,situations.length);setFinished(true)}}}
              disabled={Object.keys(answers).length !== situations.length}
            >
              Antworten überprüfen
            </button>
          ) : (
            <>
              <div className="score-result">
                Ergebnis: <strong>{Math.round(score/situations.length*100)}/100</strong> <span>({score}/{situations.length})</span>
                <span>
                  {score === situations.length
                    ? 'Ausgezeichnet!'
                    : score >= Math.ceil(situations.length*.6)
                      ? 'Gut gemacht!'
                      : 'Weiter üben!'}
                </span>
              </div>

              <button
                type="button"
                className="restart-button"
                onClick={restart}
              >
                <RotateCcw size={17} />
                Noch einmal versuchen
              </button>
            </>
          )}
        </section>
      </div>

      <style jsx global>{`
        .exercise-page {
          min-height: 100vh;
          background: var(--de-school-c-f7f5f0,#f7f5f0);
          color: var(--de-school-c-192b43,#192b43);
          font-family: Arial, sans-serif;
        }

        .exercise-header {
          height: 68px;
          background: var(--de-school-c-192b43,#192b43);
          padding: 0 7%;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .back-link {
          color: #fff !important;
          text-decoration: none;
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 13px;
        }

        .header-brand {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #fff !important;
          text-decoration: none;
          font-size: 20px;
          font-weight: 700;
        }

        .header-brand svg {
          color: var(--de-school-c-b49760,#b49760);
          flex-shrink: 0;
        }

        .header-brand > span {
          display: flex;
          gap: 5px;
        }

        .header-brand > span span:last-child {
          color: var(--de-school-c-b49760,#b49760);
        }

        .exercise-content {
          max-width: 1800px;
          margin: auto;
          padding: 25px 24px 50px;
        }

        .breadcrumb {
          font-size: 12px;
          color: #626a75;
          margin-bottom: 18px;
        }

        .breadcrumb span {
          margin: 0 8px;
          color: var(--de-school-c-b49760,#b49760);
        }

        .exercise-hero {
          background: var(--de-school-c-192b43,#192b43);
          border-radius: 17px;
          color: white;
          padding: 25px 30px;
          margin-bottom: 18px;
        }

        .hero-label {
          color: var(--de-school-c-b49760,#b49760);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1.5px;
        }

        .exercise-hero h1 {
          font-size: 27px;
          margin: 10px 0 7px;
        }

        .exercise-hero p {
          color: var(--de-school-c-d2dae5,#D2DAE5);
          font-size: 14px;
          line-height: 1.6;
        }

        .progress-area {
          max-width: 400px;
          margin-top: 18px;
        }

        .progress-label {
          display: flex;
          justify-content: space-between;
          font-size: 12px;
          margin-bottom: 9px;
        }

        .progress-label strong {
          color: var(--de-school-c-b49760,#b49760);
        }

        .progress-track {
          height: 7px;
          background: #ffffff30;
          border-radius: 10px;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          background: var(--de-school-c-b49760,#b49760);
          border-radius: 10px;
          transition: width .2s;
        }

        .language-bar {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
          background: white;
          border: 1px solid var(--de-school-c-e3ded3,#e3ded3);
          border-radius: 12px;
          padding: 11px 16px;
          margin-bottom: 14px;
        }

        .language-label {
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 13px;
          font-weight: 700;
        }

        .language-label svg {
          color: var(--de-school-c-806337,#806337);
        }

        .language-bar select,
        .answer-row select {
          border: 1px solid var(--de-school-c-d9dfe8,#D9DFE8);
          border-radius: 8px;
          padding: 9px 11px;
          background: var(--de-school-c-f9fafc,#F9FAFC);
          color: var(--de-school-c-192b43,#192b43);
          font-size: 13px;
          max-width: 100%;
        }

        .language-hint,
        .section-hint {
          font-size: 12px;
          color: #626a75;
        }

        .instructions {
          padding: 12px 16px;
          background: #FFF8EA;
          border-left: 4px solid var(--de-school-c-b49760,#b49760);
          border-radius: 8px;
          font-size: 12px;
          line-height: 1.7;
          margin-bottom: 14px;
        }

        .layout-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 13px;
        }

        .layout-description {
          font-size: 12px;
          color: #626a75;
        }

        .sidebar-toggle {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 10px 15px;
          border: 1px solid var(--de-school-c-b49760,#b49760);
          border-radius: 8px;
          background: #fff;
          color: #765C2B;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: background .2s, color .2s;
        }

        .sidebar-toggle:hover {
          background: #FFF8EA;
        }

        .exercise-columns {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(440px, 0.85fr);
          gap: 18px;
          align-items: start;
        }

        .exercise-columns.situations-hidden {
          grid-template-columns: minmax(0, 1fr);
        }

        .ads-section {
          min-width: 0;
          display: flex;
          flex-direction: column;
        }

        .section-title {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 12px;
        }

        .section-title h2 {
          font-size: 18px;
          margin: 0;
        }

        .section-title span {
          font-size: 11px;
          color: var(--de-school-c-806337,#806337);
          background: #F8F1E3;
          padding: 6px 10px;
          border-radius: 20px;
          white-space: nowrap;
        }

        .ads-scroll {
          height: calc(100vh - 310px);
          min-height: 600px;
          max-height: 1000px;
          overflow-y: auto;
          overflow-x: hidden;
          padding: 3px 9px 3px 2px;
          scrollbar-width: thin;
          scrollbar-color: var(--de-school-c-c5ceda,#C5CEDA) var(--de-school-c-e3ded3,#e3ded3);
        }

        .ads-scroll::-webkit-scrollbar {
          width: 9px;
        }

        .ads-scroll::-webkit-scrollbar-track {
          background: var(--de-school-c-e3ded3,#e3ded3);
          border-radius: 10px;
        }

        .ads-scroll::-webkit-scrollbar-thumb {
          background: var(--de-school-c-c5ceda,#C5CEDA);
          border-radius: 10px;
        }

        .ads-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 13px;
          align-items: start;
        }

        .ad-card {
          background: #fff;
          border: 1px solid var(--de-school-c-e3ded3,#e3ded3);
          border-radius: 12px;
          padding: 17px 18px;
          margin: 0;
          box-shadow: 0 2px 7px var(--de-school-c-172b4d09,rgba(23, 43, 77, 0.035));
          min-width: 0;
        }

        .ad-heading {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .ad-heading h3 {
          font-size: 16px;
          margin: 0;
          color: var(--de-school-c-24466e,#24466E);
          line-height: 1.4;
        }

        .ad-letter,
        .question-number {
          width: 34px;
          height: 34px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          background: var(--de-school-c-192b43,#192b43);
          color: var(--de-school-c-b49760,#b49760);
          border-radius: 8px;
          font-weight: 700;
        }

        .ad-card > p {
          font-size: 14px;
          line-height: 1.7;
          color: var(--de-school-c-46556a,#46556A);
          margin: 12px 0;
          white-space: pre-line;
        }

        .situations-section {
          background: var(--de-school-c-eef1f5,#EEF1F5);
          border: 1px solid var(--de-school-c-e3ded3,#e3ded3);
          border-radius: 13px;
          padding: 13px;
          min-width: 0;
        }

        .situations-section .section-title {
          margin-bottom: 8px;
        }

        .situations-section .section-title h2 {
          font-size: 17px;
        }

        .situations-section .section-hint {
          line-height: 1.5;
          margin: 0 0 10px;
          font-size: 11px;
        }

        .situations-list {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 9px;
          align-items: start;
        }

        .situation-card {
          background: #fff;
          border: 1px solid var(--de-school-c-e2e7ee,#E2E7EE);
          border-radius: 9px;
          padding: 10px;
          margin: 0;
          min-width: 0;
        }

        .situation-top {
          display: flex;
          align-items: flex-start;
          gap: 7px;
        }

        .situation-top .question-number {
          width: 24px;
          height: 24px;
          min-width: 24px;
          border-radius: 6px;
          font-size: 11px;
        }

        .situation-top p {
          font-size: 11px;
          line-height: 1.5;
          margin: 2px 0 8px;
          color: var(--de-school-c-344258,#344258);
        }

        .answer-row {
          display: flex;
          flex-direction: column;
          align-items: stretch;
          gap: 6px;
          padding: 0;
          background: transparent;
        }

        .answer-row select {
          width: 100%;
          min-width: 0;
          padding: 7px 6px;
          font-size: 10px;
        }

        .individual-check-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          padding: 7px 9px;
          border: 0;
          border-radius: 7px;
          background: var(--de-school-c-192b43,#192b43);
          color: #fff;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
        }

        .individual-check-button:disabled {
          opacity: .4;
          cursor: not-allowed;
        }

        .feedback {
          font-size: 11px;
          font-weight: 700;
          margin-top: 7px;
          padding: 7px 9px;
          border-radius: 7px;
        }

        .feedback.right {
          background: #EAF7EF;
          color: #21804E;
        }

        .feedback.wrong {
          background: #FFF0F0;
          color: #B43B3B;
        }

        .correct {
          border-color: #45A477;
        }

        .incorrect {
          border-color: #D66B6B;
        }

        .help-actions {
          display: flex;
          gap: 5px;
          flex-wrap: wrap;
          margin-top: 7px;
        }

        .help-button {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 6px 8px;
          border: 1px solid var(--de-school-c-e0e5ed,#E0E5ED);
          border-radius: 7px;
          background: var(--de-school-c-f7f5f0,#f7f5f0);
          color: var(--de-school-c-53647a,#53647A);
          font-size: 10px;
          cursor: pointer;
        }

        .help-button:hover,
        .help-button.active {
          border-color: var(--de-school-c-b49760,#b49760);
          background: #FFFCF5;
          color: #8B6C31;
        }

        .translation-panel,
        .explanation-panel {
          margin-top: 8px;
          padding: 9px 10px;
          border-radius: 8px;
          font-size: 11px;
          line-height: 1.7;
        }

        .translation-panel {
          background: var(--de-school-c-eef5fc,#EEF5FC);
          border-left: 3px solid var(--de-school-c-628db9,#628DB9);
          color: var(--de-school-c-294b70,#294B70);
        }

        .explanation-panel {
          background: #FFF8EA;
          border-left: 3px solid var(--de-school-c-b49760,#b49760);
          color: #6D572D;
        }

        .arabic {
          text-align: right;
          font-size: 13px;
          line-height: 2;
        }

        .exercise-actions {
          margin-top: 25px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 20px;
          flex-wrap: wrap;
        }

        .check-button,
        .restart-button {
          border: 0;
          border-radius: 9px;
          padding: 15px 27px;
          font-weight: 700;
          font-size: 13px;
          cursor: pointer;
        }

        .check-button {
          background: var(--de-school-c-192b43,#192b43);
          color: white;
        }

        .check-button:disabled {
          opacity: .4;
          cursor: not-allowed;
        }

        .restart-button {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #F2EBDD;
          color: #765C2B;
        }

        .score-result {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 16px;
        }

        .score-result strong {
          color: var(--de-school-c-806337,#806337);
          font-size: 22px;
        }

        .score-result span {
          color: var(--de-school-c-64748b,#64748B);
          font-size: 13px;
        }

        @media (max-width: 1100px) {
          .exercise-columns {
            grid-template-columns: minmax(0, 1fr) minmax(360px, 0.9fr);
            gap: 13px;
          }

          .ad-card {
            padding: 14px;
          }

          .ad-heading h3 {
            font-size: 14px;
          }

          .ad-card > p {
            font-size: 13px;
          }
        }

        @media (max-width: 850px) {
          .exercise-columns,
          .exercise-columns.situations-hidden {
            grid-template-columns: minmax(0, 1fr);
          }

          .situations-section {
            order: 2;
          }

          .ads-section {
            order: 1;
          }

          .ads-scroll {
            height: 650px;
            min-height: 450px;
            max-height: 750px;
          }

          .situations-list {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 600px) {
          .exercise-content {
            padding: 18px 12px 35px;
          }

          .exercise-hero {
            padding: 22px 17px;
          }

          .exercise-hero h1 {
            font-size: 23px;
          }

          .exercise-header {
            padding: 0 14px;
          }

          .header-brand {
            font-size: 17px;
          }

          .layout-toolbar {
            align-items: flex-start;
            flex-direction: column;
          }

          .sidebar-toggle {
            width: 100%;
          }

          .ads-scroll {
            height: 600px;
            min-height: 400px;
          }

          .ads-grid {
            grid-template-columns: 1fr;
          }

          .ad-card {
            padding: 15px;
          }

          .ad-heading h3 {
            font-size: 15px;
          }

          .ad-card > p {
            font-size: 13px;
            line-height: 1.7;
          }

          .situations-list {
            grid-template-columns: 1fr;
          }

          .situation-card {
            padding: 11px;
          }

          .situation-top p {
            font-size: 12px;
          }

          .answer-row {
            flex-direction: row;
          }

          .answer-row select {
            min-width: 0;
          }
        }
      
        /* Deutsch Erfolg — Premium exams */
        .exercise-page { background: var(--de-school-c-f7f5f0,#f7f5f0); font-family: 'Plus Jakarta Sans', Arial, sans-serif; }
        [dir="rtl"] .exercise-page, .exercise-page[dir="rtl"] { font-family: 'Tajawal', Arial, sans-serif; }
        .exercise-page .exercise-hero { background: var(--de-school-c-192b43,#192b43); border: 1px solid var(--de-school-c-314359,#314359); border-radius: 12px; box-shadow: none; text-align: start; }
        .exercise-page .exercise-hero h1 { font-family: Georgia, 'Times New Roman', serif; font-weight: 400; letter-spacing: -.025em; line-height: 1.24; overflow-wrap: anywhere; }
        [dir="rtl"] .exercise-page .exercise-hero h1, .exercise-page[dir="rtl"] .exercise-hero h1 { font-family: 'Tajawal', Arial, sans-serif; }
        .exercise-page a:focus-visible, .exercise-page button:focus-visible, .exercise-page select:focus-visible { outline: 2px solid var(--de-school-c-b49760,#b49760); outline-offset: 3px; }
        .exercise-page .ad-card,
        .exercise-page .situation-card { border-radius: 10px; box-shadow: none; }
        @media (prefers-reduced-motion: reduce) {
          .exercise-page *, .exercise-page *::before, .exercise-page *::after { transition-duration: .01ms !important; animation-duration: .01ms !important; }
        }
      `}</style>
    <ExamNavigation group="lesen-3" number={number} />
    </main>
  )
}