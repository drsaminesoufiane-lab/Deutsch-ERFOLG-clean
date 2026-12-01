
'use client'

import { celebratePerfectScore } from '@/components/student/ExerciseCelebration'
import ExamNavigation from './ExamNavigation'

import DeutschErfolgBrandLogo from '@/components/DeutschErfolgBrandLogo'
import Link from 'next/link'
import { useState } from 'react'
import {
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
  GraduationCap,
  BookOpen,
  Lightbulb,
  Languages,
  Eye,
  EyeOff
} from 'lucide-react'

type Lang = 'fr' | 'ar' | 'en'
type Translation = Record<Lang, string>

const languages: { id: Lang; flag: string; label: string }[] = [
  { id: 'fr', flag: '🇫🇷', label: 'Français' },
  { id: 'ar', flag: '🇲🇦', label: 'العربية' },
  { id: 'en', flag: '🇬🇧', label: 'English' }
]





function LanguageButtons({
  active,
  onSelect
}: {
  active: Lang | null
  onSelect: (language: Lang | null) => void
}) {
  return (
    <div className="language-buttons">
      {languages.map((language) => (
        <button
          key={language.id}
          type="button"
          className={`language-button ${active === language.id ? 'active' : ''}`}
          onClick={() => onSelect(active === language.id ? null : language.id)}
          title={language.label}
        >
          <span>{language.flag}</span>
          <span>{language.label}</span>
        </button>
      ))}
    </div>
  )
}

type Localized = Record<Lang,string>
export type Lesen2Content = {title:string; paragraphs:{de:string;translation:Localized;explanation:Localized}[];questions:({de:string;options:({de:string}&Localized)[];answer:number;explanation:string;evidence:string;evidenceFr:string}&Localized)[]}
export default function LesenTeil2({content,number}:{content:Lesen2Content;number:number}) {
  const {title,paragraphs,questions}=content
  const [paragraphLanguages, setParagraphLanguages] = useState<Record<number, Lang | null>>({})
  const [paragraphExplanationOpen, setParagraphExplanationOpen] = useState<Record<number, boolean>>({})
  const [paragraphExplanationLanguages, setParagraphExplanationLanguages] = useState<Record<number, Lang>>({})
  const [questionLanguages, setQuestionLanguages] = useState<Record<number, Lang | null>>({})
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({})
  const [showCorrections, setShowCorrections] = useState(false)
  const [explanationsOpen, setExplanationsOpen] = useState<Record<number, boolean>>({})

  const score = questions.reduce(
    (total, question, index) =>
      total + (selectedAnswers[index] === question.answer ? 1 : 0),
    0
  )

  function resetExercise() {
    setParagraphLanguages({})
    setParagraphExplanationOpen({})
    setParagraphExplanationLanguages({})
    setQuestionLanguages({})
    setSelectedAnswers({})
    setShowCorrections(false)
    setExplanationsOpen({})
  }

  return (
    <main className="exercise-page">
      <header className="exercise-header">
        <Link href="/espace-etudiant" className="header-brand">
          <DeutschErfolgBrandLogo size={40}/>
          <span>Deutsch <strong>Erfolg</strong></span>
        </Link>

        <Link
          href="/espace-etudiant/examens/b1/lesen"
          className="back-link"
        >
          <ArrowLeft size={18} />
          <span>Zurück zu Lesen B1</span>
        </Link>
      </header>

      <section className="hero">
        <div className="hero-main">
          <div className="hero-content">
            <div className="hero-label">
              <span className="level-badge">B1</span>
              <span>LESEVERSTEHEN · TEIL 2</span>
            </div>

            <h1>{title}</h1>

            <p className="hero-description">
              Lies den Text und beantworte die Fragen.
            </p>
          </div>

          <div className="hero-info">
            <span><BookOpen size={16} /> 1 texte · {paragraphs.length} paragraphes</span>
            <span><Languages size={16} /> 3 langues</span>
            <span><CheckCircle2 size={16} /> {questions.length} questions</span>
          </div>
        </div>
      </section>

      <div className="workspace">
        <section className="text-card">
          <div className="section-heading">
            <div className="section-icon">
              <BookOpen size={21} />
            </div>
            <div>
              <span className="section-eyebrow">LESEVERSTEHEN</span>
              <h2>Lesetext</h2>
              <p>Lis le texte complet dans l’ordre.</p>
            </div>
          </div>

          <div className="reading-tip">
            <Lightbulb size={18} />
            <p>
              Les {paragraphs.length} paragraphes appartiennent au même texte.
              Clique sur les drapeaux pour afficher une traduction.
              Utilise « Comprendre » pour découvrir l’explication de chaque paragraphe.
            </p>
          </div>

          <div className="paragraphs-document">
            {paragraphs.map((paragraph, index) => {
              const language = paragraphLanguages[index]
              const explanationOpen = paragraphExplanationOpen[index]
              const explanationLanguage = paragraphExplanationLanguages[index] || 'fr'

              return (
                <article className="paragraph-unit" key={index}>
                  <p className="german-text">{paragraph.de}</p>

                  <div className="paragraph-actions">
                    <span className="action-label">
                      <Languages size={15} /> Traduction
                    </span>
                    <LanguageButtons
                      active={language || null}
                      onSelect={(lang) =>
                        setParagraphLanguages((previous) => ({
                          ...previous,
                          [index]: lang
                        }))
                      }
                    />
                  </div>

                  {language && (
                    <div className={`translation-box ${language === 'ar' ? 'arabic' : ''}`}>
                      <div className="translation-title">
                        {languages.find((item) => item.id === language)?.flag}
                        {languages.find((item) => item.id === language)?.label}
                      </div>
                      <p dir={language === 'ar' ? 'rtl' : 'ltr'}>
                        {paragraph.translation[language]}
                      </p>
                    </div>
                  )}

                  <button
                    type="button"
                    className={`understand-button ${explanationOpen ? 'opened' : ''}`}
                    onClick={() => {
                      setParagraphExplanationOpen((previous) => ({
                        ...previous,
                        [index]: !previous[index]
                      }))
                      setParagraphExplanationLanguages((previous) => ({
                        ...previous,
                        [index]: previous[index] || 'fr'
                      }))
                    }}
                  >
                    <span className="understand-label">
                      <Lightbulb size={16} />
                      {explanationOpen ? 'Masquer l’explication' : 'Comprendre ce passage'}
                    </span>
                    {explanationOpen ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>

                  {explanationOpen && (
                    <div className="explanation-box paragraph-explanation">
                      <h4>Comprendre ce passage</h4>
                      <LanguageButtons
                        active={explanationLanguage}
                        onSelect={(lang) => {
                          if (lang) {
                            setParagraphExplanationLanguages((previous) => ({
                              ...previous,
                              [index]: lang
                            }))
                          }
                        }}
                      />
                      <p
                        dir={explanationLanguage === 'ar' ? 'rtl' : 'ltr'}
                        className={explanationLanguage === 'ar' ? 'arabic-text' : ''}
                      >
                        {paragraph.explanation[explanationLanguage]}
                      </p>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        </section>

        <section className="questions-section">
          <div className="section-heading">
            <div className="section-icon question-icon">
              <CheckCircle2 size={21} />
            </div>
            <div>
              <span className="section-eyebrow">AUFGABEN</span>
              <h2>Fragen zum Text</h2>
              <p>Wähle für jede Frage nur eine Antwort aus.</p>
            </div>
          </div>

          <div className="question-progress">
            <div className="progress-info">
              <span>Réponses sélectionnées</span>
              <strong>{Object.keys(selectedAnswers).length} / {questions.length}</strong>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${Object.keys(selectedAnswers).length / questions.length * 100}%` }}
              />
            </div>
          </div>

          {questions.map((question, index) => {
            const selected = selectedAnswers[index]
            const language = questionLanguages[index]
            const explanationOpen = explanationsOpen[index]

            return (
              <article className="question-card" key={index}>
                <div className="question-top">
                  <span className="question-number">Frage {index + 1}</span>
                  {showCorrections && (
                    <span className={`result-label ${selected === question.answer ? 'correct' : 'incorrect'}`}>
                      {selected === question.answer ? 'Richtig' : 'Falsch'}
                    </span>
                  )}
                </div>

                <h3>{question.de}</h3>

                <div className="question-translation-actions">
                  <span className="action-label">
                    <Languages size={15} /> Traduction
                  </span>
                  <LanguageButtons
                    active={language || null}
                    onSelect={(lang) =>
                      setQuestionLanguages((previous) => ({
                        ...previous,
                        [index]: lang
                      }))
                    }
                  />
                </div>

                {/* TRADUCTION DES QUESTIONS : MÊME STRUCTURE QUE LESETEXT */}
                {language && (
                  <div className={`translation-box question-translation ${language === 'ar' ? 'arabic' : ''}`}>
                    <div className="translation-title">
                      {languages.find((item) => item.id === language)?.flag}
                      {languages.find((item) => item.id === language)?.label}
                    </div>
                    <p dir={language === 'ar' ? 'rtl' : 'ltr'}>
                      {question[language]}
                    </p>
                  </div>
                )}

                <div className="options-list">
                  {question.options.map((option, optionIndex) => {
                    const isSelected = selected === optionIndex
                    const isCorrect = question.answer === optionIndex

                    let optionClass = ''
                    if (showCorrections && isCorrect) optionClass = 'option-correct'
                    else if (showCorrections && isSelected && !isCorrect) optionClass = 'option-incorrect'
                    else if (isSelected) optionClass = 'option-selected'

                    return (
                      <button
                        type="button"
                        key={optionIndex}
                        disabled={showCorrections}
                        className={`option-button ${optionClass}`}
                        onClick={() =>
                          setSelectedAnswers((previous) => ({
                            ...previous,
                            [index]: optionIndex
                          }))
                        }
                      >
                        <span className="option-letter">
                          {String.fromCharCode(65 + optionIndex)}
                        </span>

                        <span className="option-content">
                          <span>{option.de}</span>
                          {language && (
                            <span
                              className={`option-translation ${language === 'ar' ? 'arabic-text' : ''}`}
                              dir={language === 'ar' ? 'rtl' : 'ltr'}
                            >
                              {option[language]}
                            </span>
                          )}
                        </span>

                        {showCorrections && isCorrect && (
                          <CheckCircle2 className="option-check" size={19} />
                        )}
                      </button>
                    )
                  })}
                </div>

                <button
                  type="button"
                  className={`explain-button ${explanationOpen ? 'opened' : ''}`}
                  onClick={() =>
                    setExplanationsOpen((previous) => ({
                      ...previous,
                      [index]: !previous[index]
                    }))
                  }
                >
                  <span className="understand-label">
                    <Lightbulb size={16} />
                    {explanationOpen ? 'Masquer l’explication' : 'Expliquer la réponse'}
                  </span>
                  {explanationOpen ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>

                {explanationOpen && (
                  <div className="explanation-box">
                    <h4>Pourquoi cette réponse ?</h4>
                    <p>{question.explanation}</p>

                    <div className="evidence-box">
                      <span>Beleg im Text · Preuve dans le texte</span>
                      <p className="evidence-german">{question.evidence}</p>
                      <p className="evidence-french">{question.evidenceFr}</p>
                    </div>
                  </div>
                )}
              </article>
            )
          })}

          <div className="correction-actions">
            {!showCorrections ? (
              <button
                type="button"
                className="correct-button"
                onClick={() => { if(!showCorrections && Object.keys(selectedAnswers).length===questions.length){celebratePerfectScore(score,questions.length);setShowCorrections(true)} }}
                disabled={Object.keys(selectedAnswers).length !== questions.length}
              >
                <CheckCircle2 size={18} />
                Corriger mes réponses
              </button>
            ) : (
              <div className="score-result">
                <div className="score-circle">
                  <strong>{score}</strong>
                  <span>/ {questions.length}</span>
                </div>
                <div className="score-text">
                  <strong>
                    {score >= Math.ceil(questions.length*.8) ? 'Sehr gut !' : score >= Math.ceil(questions.length*.6) ? 'Gut gemacht !' : 'Weiter üben !'}
                  </strong>
                  <span>Ton résultat : {score} bonne(s) réponse(s) sur {questions.length} · {Math.round(score/questions.length*100)}/100.</span>
                </div>
              </div>
            )}

            <button
              type="button"
              className="reset-button"
              onClick={resetExercise}
            >
              <RotateCcw size={17} />
              Recommencer
            </button>
          </div>
        </section>
      </div>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .exercise-page {
          min-height: 100vh;
          padding: 0 32px 40px;
          background: var(--de-school-c-f7f5f0,#f7f5f0);
          color: var(--de-school-c-192b43,#192b43);
          font-family: Arial, Helvetica, sans-serif;
        }

        .exercise-header {
          height: 68px;
          background: var(--de-school-c-192b43,#192b43);
          padding: 0 7%;
          margin: 0 -32px 28px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .header-brand {
          display: flex;
          align-items: center;
          gap: 9px;
          color: white;
          text-decoration: none;
          font-size: 20px;
          font-weight: 700;
        }

        .header-brand :global(svg) {
          color: var(--de-school-c-b49760,#b49760);
        }

        .header-brand strong {
          color: var(--de-school-c-b49760,#b49760);
        }

        .back-link {
          color: white;
          text-decoration: none;
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 13px;
        }

        .back-link :global(svg) {
          color: var(--de-school-c-b49760,#b49760);
        }

        .back-link:hover {
          color: var(--de-school-c-b49760,#b49760);
        }

        .hero {
          max-width: 1450px;
          margin: 0 auto 24px;
          padding: 22px 28px;
          border-radius: 12px;
          background: var(--de-school-c-192b43,#192b43);
          color: #FFFFFF;
        }

        .hero-main {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
        }

        .hero-content {
          min-width: 0;
        }

        .hero-label {
          display: flex;
          align-items: center;
          gap: 9px;
          color: var(--de-school-c-b49760,#b49760);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.3px;
        }

        .level-badge {
          padding: 4px 8px;
          border-radius: 4px;
          background: var(--de-school-c-b49760,#b49760);
          color: var(--de-school-c-192b43,#192b43);
          font-size: 11px;
          font-weight: 900;
        }

        .hero h1 {
          margin: 9px 0 4px;
          color: #FFFFFF;
          font-size: 25px;
          font-weight: 750;
          letter-spacing: -.4px;
        }

        .hero-description {
          margin: 0;
          color: var(--de-school-c-dce5f1,#DCE5F1);
          font-size: 12px;
          line-height: 1.5;
        }

        .hero-info {
          display: flex;
          flex-direction: column;
          gap: 11px;
          flex-shrink: 0;
          padding-left: 25px;
          border-left: 1px solid rgba(255,255,255,.2);
        }

        .hero-info span {
          display: flex;
          align-items: center;
          gap: 9px;
          color: var(--de-school-c-f0f3f8,#F0F3F8);
          font-size: 12px;
          white-space: nowrap;
        }

        .hero-info :global(svg) {
          color: var(--de-school-c-b49760,#b49760);
          flex-shrink: 0;
        }

        .workspace {
          max-width: 1450px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: minmax(0, 1.08fr) minmax(0, .92fr);
          gap: 22px;
          align-items: start;
        }

        .text-card,
        .questions-section {
          height: min(78vh, 900px);
          min-height: 650px;
          overflow-y: auto;
          overscroll-behavior: contain;
          scrollbar-width: thin;
          scrollbar-color: var(--de-school-c-c7cdd6,#C7CDD6) transparent;
          scrollbar-gutter: stable;
          padding: 25px;
          border: 1px solid var(--de-school-c-e8e9ec,#E8E9EC);
          border-radius: 13px;
          background: #fff;
          box-shadow: 0 3px 14px var(--de-school-c-172b4d09,rgba(23, 43, 77, .035));
        }

        .text-card::-webkit-scrollbar,
        .questions-section::-webkit-scrollbar {
          width: 6px;
        }

        .text-card::-webkit-scrollbar-thumb,
        .questions-section::-webkit-scrollbar-thumb {
          background: var(--de-school-c-c7cdd6,#C7CDD6);
          border-radius: 10px;
        }

        .section-heading {
          display: flex;
          align-items: center;
          gap: 14px;
          margin-bottom: 22px;
        }

        .section-icon {
          width: 43px;
          height: 43px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: var(--de-school-c-eef2f8,#EEF2F8);
          color: var(--de-school-c-294b78,#294B78);
        }

        .question-icon {
          background: #F7F1E5;
          color: #A47A35;
        }

        .section-eyebrow {
          display: block;
          margin-bottom: 5px;
          color: #B08A4A;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .section-heading h2 {
          margin: 0;
          color: var(--de-school-c-192b43,#192b43);
          font-size: 20px;
          font-weight: 800;
        }

        .section-heading p {
          margin: 5px 0 0;
          color: #626a75;
          font-size: 11px;
        }

        .reading-tip {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          margin-bottom: 20px;
          padding: 13px 14px;
          border: 1px solid #EEE6D7;
          border-radius: 9px;
          background: var(--de-school-c-fcfaf5,#FCFAF5);
          color: #80663C;
        }

        .reading-tip :global(svg) {
          flex-shrink: 0;
          margin-top: 1px;
        }

        .reading-tip p {
          margin: 0;
          font-size: 11px;
          line-height: 1.7;
        }

        .paragraphs-document {
          padding: 22px 24px;
          border: 1px solid var(--de-school-c-e3ded3,#e3ded3);
          border-radius: 12px;
          background: #FFFFFF;
          box-shadow: 0 3px 14px var(--de-school-c-172b4d09,rgba(23, 43, 77, .035));
        }

        .paragraph-unit {
          position: relative;
          padding: 0 0 24px;
          margin-bottom: 23px;
          border-bottom: 1px solid var(--de-school-c-e8ebf0,#E8EBF0);
        }

        .paragraph-unit:last-child {
          padding-bottom: 0;
          margin-bottom: 0;
          border-bottom: none;
        }

        .paragraph-heading {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 12px;
        }

        .paragraph-number {
          width: 25px;
          height: 25px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: #F5F0E5;
          color: #9A7438;
          font-size: 11px;
          font-weight: 800;
          flex-shrink: 0;
        }

        .paragraph-label {
          color: #A17B3D;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: .8px;
          text-transform: uppercase;
        }

        .german-text {
          margin: 0 0 15px;
          color: var(--de-school-c-303b4c,#303B4C);
          font-size: 13px;
          line-height: 1.9;
        }

        .paragraph-actions,
        .question-translation-actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 9px;
          padding-top: 12px;
          border-top: 1px solid var(--de-school-c-eef0f3,#EEF0F3);
        }

        .action-label {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: #626a75;
          font-size: 10px;
          font-weight: 700;
        }

        .language-buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
        }

        .language-button {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 11px;
          border: 1px solid var(--de-school-c-e3ded3,#e3ded3);
          border-radius: 20px;
          background: #FFFFFF;
          color: var(--de-school-c-66758b,#66758B);
          cursor: pointer;
          font-size: 11px;
          font-weight: 600;
          transition: all .2s ease;
        }

        .language-button:hover {
          border-color: #C4A66A;
          background: #FBF8F1;
          transform: translateY(-1px);
        }

        .language-button.active {
          border-color: #B99758;
          background: var(--de-school-c-192b43,#192b43);
          color: #FFFFFF;
          box-shadow: 0 3px 8px var(--de-school-c-172b4d29,rgba(23, 43, 77, .16));
        }

        .paragraphs-document :global(.language-buttons) {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
        }

        .paragraphs-document :global(.language-button) {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 11px;
          border: 1px solid var(--de-school-c-e3ded3,#e3ded3);
          border-radius: 20px;
          background: #FFFFFF;
          color: var(--de-school-c-66758b,#66758B);
          cursor: pointer;
          font-size: 11px;
          font-weight: 600;
          transition: all .2s ease;
        }

        .paragraphs-document :global(.language-button:hover) {
          border-color: #C4A66A;
          background: #FBF8F1;
          transform: translateY(-1px);
        }

        .paragraphs-document :global(.language-button.active) {
          border-color: #B99758;
          background: var(--de-school-c-192b43,#192b43);
          color: #FFFFFF;
          box-shadow: 0 3px 8px var(--de-school-c-172b4d29,rgba(23, 43, 77, .16));
        }

        /* Les mêmes boutons de langue dans la colonne Fragen */
        .questions-section :global(.language-buttons) {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 7px;
        }

        .questions-section :global(.language-button) {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 8px 11px;
          border: 1px solid var(--de-school-c-e3ded3,#e3ded3);
          border-radius: 20px;
          background: #FFFFFF;
          color: var(--de-school-c-66758b,#66758B);
          cursor: pointer;
          font-size: 11px;
          font-weight: 600;
          line-height: 1.2;
          white-space: nowrap;
          transition: all .2s ease;
        }

        .questions-section :global(.language-button:hover) {
          border-color: #C4A66A;
          background: #FBF8F1;
          transform: translateY(-1px);
        }

        .questions-section :global(.language-button.active) {
          border-color: #B99758;
          background: var(--de-school-c-192b43,#192b43);
          color: #FFFFFF;
          box-shadow: 0 3px 8px var(--de-school-c-172b4d29,rgba(23, 43, 77, .16));
        }

        .translation-box {
          position: relative;
          margin-top: 13px;
          padding: 17px 18px;
          border: 1px solid var(--de-school-c-e3ded3,#e3ded3);
          border-left: 4px solid #B99758;
          border-radius: 10px;
          background: linear-gradient(135deg, var(--de-school-c-f8fafd,#F8FAFD) 0%, var(--de-school-c-f1f4f9,#F1F4F9) 100%);
          color: var(--de-school-c-34445b,#34445B);
          box-shadow: 0 4px 12px var(--de-school-c-172b4d0b,rgba(23, 43, 77, .045));
          animation: translationAppear .22s ease-out;
        }

        .translation-title {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 11px;
          padding-bottom: 9px;
          border-bottom: 1px solid var(--de-school-c-e1e6ee,#E1E6EE);
          color: var(--de-school-c-192b43,#192b43);
          font-size: 11px;
          font-weight: 800;
        }

        .translation-box p {
          margin: 0;
          color: var(--de-school-c-40516a,#40516A);
          font-size: 13px;
          line-height: 1.9;
        }

        /* Même présentation pour la traduction des questions */
        .translation-box.question-translation {
          margin-top: 13px;
          margin-bottom: 14px;
        }

        .translation-box.arabic {
          border-left: 1px solid var(--de-school-c-e3ded3,#e3ded3);
          border-right: 4px solid #B99758;
        }

        .arabic-text,
        .arabic p {
          direction: rtl;
          text-align: right;
          font-size: 16px !important;
          line-height: 2.1 !important;
        }

        @keyframes translationAppear {
          from {
            opacity: 0;
            transform: translateY(-5px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .understand-button,
        .explain-button {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-top: 11px;
          padding: 10px 12px;
          border: 1px solid #E9DFC9;
          border-radius: 7px;
          background: var(--de-school-c-fcfaf5,#FCFAF5);
          color: #88672F;
          cursor: pointer;
          font-size: 11px;
          font-weight: 700;
          text-align: left;
          transition: all .18s ease;
        }

        .understand-button:hover,
        .explain-button:hover,
        .understand-button.opened,
        .explain-button.opened {
          border-color: var(--de-school-c-b49760,#b49760);
          background: #F8F1E3;
        }

        .understand-label {
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }

        .paragraph-explanation {
          margin-top: 11px;
        }

        .explanation-box {
          margin-top: 12px;
          padding: 14px;
          border: 1px solid #E9DFC9;
          border-radius: 9px;
          background: var(--de-school-c-fcfaf5,#FCFAF5);
          color: #5F513A;
        }

        .explanation-box h4 {
          margin: 0 0 10px;
          color: #80602D;
          font-size: 12px;
        }

        .explanation-box > p {
          margin: 0;
          font-size: 12px;
          line-height: 1.8;
        }

        .paragraph-explanation :global(.language-buttons) {
          margin-bottom: 11px;
        }

        .question-progress {
          margin-bottom: 20px;
          padding: 13px;
          border: 1px solid var(--de-school-c-eaecf0,#EAECF0);
          border-radius: 9px;
          background: var(--de-school-c-fafafb,#FAFAFB);
        }

        .progress-info {
          display: flex;
          justify-content: space-between;
          margin-bottom: 9px;
          color: var(--de-school-c-778295,#778295);
          font-size: 11px;
        }

        .progress-info strong {
          color: #9A7438;
        }

        .progress-track {
          height: 5px;
          overflow: hidden;
          border-radius: 10px;
          background: var(--de-school-c-e9ebef,#E9EBEF);
        }

        .progress-fill {
          height: 100%;
          border-radius: 10px;
          background: #B99758;
          transition: width .2s ease;
        }

        .question-card {
          margin-bottom: 16px;
          padding: 17px;
          border: 1px solid var(--de-school-c-eaecf0,#EAECF0);
          border-radius: 10px;
          background: #fff;
        }

        .question-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 11px;
        }

        .question-number {
          color: #A17B3D;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: .7px;
          text-transform: uppercase;
        }

        .result-label {
          padding: 5px 8px;
          border-radius: 5px;
          font-size: 9px;
          font-weight: 800;
        }

        .result-label.correct {
          background: #EAF5ED;
          color: #34764C;
        }

        .result-label.incorrect {
          background: #FBEDED;
          color: #B34B4B;
        }

        .question-card h3 {
          margin: 0 0 14px;
          color: var(--de-school-c-26364d,#26364D);
          font-size: 14px;
          line-height: 1.65;
        }

        .question-translation-actions {
          margin-bottom: 12px;
        }

        .options-list {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .option-button {
          width: 100%;
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 10px;
          border: 1px solid var(--de-school-c-e7e9ed,#E7E9ED);
          border-radius: 8px;
          background: #fff;
          color: var(--de-school-c-3b485b,#3B485B);
          cursor: pointer;
          text-align: left;
          font-size: 11px;
          line-height: 1.65;
          transition: all .18s ease;
        }

        .option-button:not(:disabled):hover {
          border-color: #C7B17F;
          background: var(--de-school-c-fcfaf5,#FCFAF5);
        }

        .option-button:disabled {
          cursor: default;
        }

        .option-letter {
          width: 23px;
          height: 23px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border: 1px solid var(--de-school-c-e0e3e8,#E0E3E8);
          border-radius: 6px;
          color: var(--de-school-c-788396,#788396);
          font-size: 10px;
          font-weight: 800;
        }

        .option-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .option-translation {
          display: block;
          margin-top: 5px;
          padding: 6px 9px;
          border-radius: 6px;
          background: var(--de-school-c-f7f5f0,#f7f5f0);
          color: var(--de-school-c-66758b,#66758B);
          font-size: 11px;
          line-height: 1.8;
        }

        .option-translation.arabic-text {
          background: var(--de-school-c-f7f5f0,#f7f5f0);
          color: var(--de-school-c-52627a,#52627A);
        }

        .option-selected {
          border-color: #B99758;
          background: #FCF8EF;
        }

        .option-selected .option-letter {
          border-color: #A98546;
          background: #A98546;
          color: white;
        }

        .option-correct {
          border-color: #75B48A;
          background: #F1F8F2;
        }

        .option-correct .option-letter {
          border-color: #43865A;
          background: #43865A;
          color: white;
        }

        .option-incorrect {
          border-color: #D99393;
          background: #FFF5F5;
        }

        .option-check {
          flex-shrink: 0;
          color: #43865A;
        }

        .explain-button {
          margin-top: 12px;
        }

        .evidence-box {
          margin-top: 12px;
          padding: 11px;
          border-left: 3px solid #B99758;
          border-radius: 5px;
          background: #F7F5EF;
        }

        .evidence-box span {
          display: block;
          margin-bottom: 7px;
          color: #8A7043;
          font-size: 9px;
          font-weight: 800;
        }

        .evidence-box p {
          margin: 0;
          font-size: 11px;
          line-height: 1.7;
        }

        .evidence-german {
          color: var(--de-school-c-34445b,#34445B);
          font-weight: 700;
        }

        .evidence-french {
          margin-top: 7px !important;
          color: var(--de-school-c-788396,#788396);
          font-style: italic;
        }

        .correction-actions {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 20px;
        }

        .correct-button,
        .reset-button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          width: 100%;
          padding: 12px 15px;
          border-radius: 8px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 700;
          transition: all .18s ease;
        }

        .correct-button {
          border: 1px solid var(--de-school-c-192b43,#192b43);
          background: var(--de-school-c-192b43,#192b43);
          color: white;
        }

        .correct-button:hover:not(:disabled) {
          border-color: var(--de-school-c-294b78,#294B78);
          background: var(--de-school-c-294b78,#294B78);
        }

        .correct-button:disabled {
          border-color: var(--de-school-c-d2d5da,#D2D5DA);
          background: var(--de-school-c-d2d5da,#D2D5DA);
          cursor: not-allowed;
        }

        .reset-button {
          border: 1px solid var(--de-school-c-e3e5e9,#E3E5E9);
          background: #fff;
          color: var(--de-school-c-778295,#778295);
        }

        .reset-button:hover {
          border-color: #CBB98F;
          background: var(--de-school-c-fcfaf5,#FCFAF5);
          color: #80602D;
        }

        .score-result {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 15px;
          border: 1px solid #D9E8DD;
          border-radius: 9px;
          background: #F5FAF6;
        }

        .score-circle {
          width: 55px;
          height: 55px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 3px solid #65A77C;
          border-radius: 50%;
          color: #34764C;
        }

        .score-circle strong {
          font-size: 21px;
        }

        .score-circle span {
          margin-top: 6px;
          font-size: 10px;
        }

        .score-text {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .score-text strong {
          color: #34764C;
          font-size: 14px;
        }

        .score-text span {
          color: #6D8273;
          font-size: 11px;
        }

        @media (max-width: 900px) {
          .exercise-page {
            padding: 0 16px 30px;
          }

          .exercise-header {
            margin-left: -16px;
            margin-right: -16px;
          }

          .workspace {
            grid-template-columns: 1fr;
          }

          .text-card,
          .questions-section {
            height: auto;
            min-height: 0;
            max-height: none;
            overflow: visible;
            scrollbar-gutter: auto;
          }
        }

        @media (max-width: 600px) {
          .exercise-page {
            padding: 0 11px 25px;
          }

          .exercise-header {
            height: 62px;
            margin: 0 -11px 19px;
            padding: 0 14px;
          }

          .header-brand {
            gap: 7px;
            font-size: 16px;
          }

          .header-brand :global(svg) {
            width: 23px;
            height: 23px;
          }

          .back-link {
            gap: 5px;
            font-size: 10px;
          }

          .back-link :global(svg) {
            width: 15px;
            height: 15px;
          }

          .hero {
            padding: 20px;
            margin-bottom: 17px;
          }

          .hero-main {
            flex-direction: column;
            align-items: flex-start;
            gap: 18px;
          }

          .hero h1 {
            font-size: 24px;
          }

          .hero-info {
            width: 100%;
            padding: 14px 0 0;
            border-left: none;
            border-top: 1px solid rgba(255,255,255,.2);
            flex-direction: row;
            flex-wrap: wrap;
            gap: 12px 18px;
          }

          .text-card,
          .questions-section {
            padding: 17px 13px;
            border-radius: 11px;
          }

          .section-heading h2 {
            font-size: 19px;
          }

          .paragraphs-document {
            padding: 17px 13px;
          }

          .paragraph-unit {
            padding-bottom: 19px;
            margin-bottom: 19px;
          }

          .german-text {
            font-size: 12px;
            line-height: 1.85;
          }

          .paragraphs-document :global(.language-button) {
            padding: 6px 8px;
          }

          .paragraphs-document :global(.language-button span:last-child) {
            font-size: 9px;
          }

          .question-card {
            padding: 13px 10px;
          }

          .language-button {
            padding: 6px 8px;
          }

          .language-button span:last-child {
            font-size: 9px;
          }

          .questions-section :global(.language-button) {
            padding: 6px 8px;
          }

          .questions-section :global(.language-button span:last-child) {
            font-size: 9px;
          }
        }
      
        /* Deutsch Erfolg — Premium exams */
        .exercise-page { background: var(--de-school-c-f7f5f0,#f7f5f0); font-family: 'Plus Jakarta Sans', Arial, sans-serif; }
        [dir="rtl"] .exercise-page, .exercise-page[dir="rtl"] { font-family: 'Tajawal', Arial, sans-serif; }
        .exercise-page .hero { background: var(--de-school-c-192b43,#192b43); border: 1px solid var(--de-school-c-314359,#314359); border-radius: 12px; box-shadow: none; text-align: start; }
        .exercise-page .hero h1 { font-family: Georgia, 'Times New Roman', serif; font-weight: 400; letter-spacing: -.025em; line-height: 1.24; overflow-wrap: anywhere; }
        [dir="rtl"] .exercise-page .hero h1, .exercise-page[dir="rtl"] .hero h1 { font-family: 'Tajawal', Arial, sans-serif; }
        .exercise-page a:focus-visible, .exercise-page button:focus-visible, .exercise-page select:focus-visible { outline: 2px solid var(--de-school-c-b49760,#b49760); outline-offset: 3px; }
        .exercise-page .question-card,
        .exercise-page .paragraphs-document,
        .exercise-page .questions-section { border-radius: 10px; box-shadow: none; }
        .exercise-page .section-heading h2 { font-family: Georgia, 'Times New Roman', serif; font-weight: 400; }
        [dir="rtl"] .exercise-page .section-heading h2 { font-family: 'Tajawal', Arial, sans-serif; }
        @media (prefers-reduced-motion: reduce) {
          .exercise-page *, .exercise-page *::before, .exercise-page *::after { transition-duration: .01ms !important; animation-duration: .01ms !important; }
        }
      `}</style>
    <ExamNavigation group="lesen-2" number={number} />
    </main>
  )
}
