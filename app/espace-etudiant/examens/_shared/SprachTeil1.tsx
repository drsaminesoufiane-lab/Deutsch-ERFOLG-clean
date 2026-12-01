
'use client'

import { celebratePerfectScore } from '@/components/student/ExerciseCelebration'
import ExamNavigation from './ExamNavigation'

import { useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
  Languages,
  Eye,
  Trophy,
  BookOpen,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'

type Lang = 'fr' | 'ar' | 'en'

type Question = {
  id: number
  options: string[]
  correct: string
  explanation: Record<Lang, string>
}



const translations = {
  fr: {
    back: 'Retour aux exercices',
    subtitle: 'B1 · Compréhension grammaticale',
    title: 'Alex und Cora',
    part: 'SPRACHBAUSTEINE · PARTIE 1',
    instruction: 'Complétez le texte en choisissant la bonne réponse pour chaque espace.',
    showTranslation: 'Afficher la traduction',
    hideTranslation: 'Masquer la traduction',
    questions: 'Questions',
    selected: 'réponses sélectionnées',
    validate: 'Valider mes réponses',
    result: 'Votre résultat',
    correct: 'Bonnes réponses',
    restart: 'Recommencer',
    explanation: 'Explication',
    correctAnswer: 'Bonne réponse',
    yourAnswer: 'Votre réponse',
    notAnswered: 'Non répondu',
    showExplanation: 'Voir l’explication',
    hideExplanation: 'Masquer l’explication',
    choose: 'Choisissez une réponse',
    progress: 'Progression',
    congratulations: 'Excellent travail !',
    keepGoing: 'Continuez vos efforts !',
    translatedText: 'Traduction française',
    correction: 'Correction et explications',
  },
  ar: {
    back: 'العودة إلى التمارين',
    subtitle: 'B1 · القواعد والفهم',
    title: 'Alex und Cora',
    part: 'القواعد · الجزء الأول',
    instruction: 'أكمل النص باختيار الإجابة الصحيحة لكل فراغ.',
    showTranslation: 'إظهار الترجمة',
    hideTranslation: 'إخفاء الترجمة',
    questions: 'الأسئلة',
    selected: 'إجابات مختارة',
    validate: 'تصحيح إجاباتي',
    result: 'نتيجتك',
    correct: 'الإجابات الصحيحة',
    restart: 'إعادة التمرين',
    explanation: 'الشرح',
    correctAnswer: 'الإجابة الصحيحة',
    yourAnswer: 'إجابتك',
    notAnswered: 'لم تتم الإجابة',
    showExplanation: 'إظهار الشرح',
    hideExplanation: 'إخفاء الشرح',
    choose: 'اختر إجابة',
    progress: 'التقدم',
    congratulations: 'عمل ممتاز!',
    keepGoing: 'واصل المحاولة!',
    translatedText: 'الترجمة العربية',
    correction: 'التصحيح والشرح',
  },
  en: {
    back: 'Back to exercises',
    subtitle: 'B1 · Grammar practice',
    title: 'Alex und Cora',
    part: 'SPRACHBAUSTEINE · PART 1',
    instruction: 'Complete the text by choosing the correct answer for each gap.',
    showTranslation: 'Show translation',
    hideTranslation: 'Hide translation',
    questions: 'Questions',
    selected: 'answers selected',
    validate: 'Check my answers',
    result: 'Your result',
    correct: 'Correct answers',
    restart: 'Try again',
    explanation: 'Explanation',
    correctAnswer: 'Correct answer',
    yourAnswer: 'Your answer',
    notAnswered: 'Not answered',
    showExplanation: 'Show explanation',
    hideExplanation: 'Hide explanation',
    choose: 'Choose an answer',
    progress: 'Progress',
    congratulations: 'Excellent work!',
    keepGoing: 'Keep practising!',
    translatedText: 'English translation',
    correction: 'Answers and explanations',
  },
}



export type Sprach1Content={title:string;questions:Question[];textTranslation:Record<Lang,string>;letter:{className:string;tokens:(string|{blank:number}|{br:boolean})[]}[]}
export default function SprachTeil1({content,number}:{content:Sprach1Content;number:number}) {
  const {title,questions,textTranslation,letter}=content
  const [language, setLanguage] = useState<Lang>('fr')
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [corrected, setCorrected] = useState(false)
  const [showTranslation, setShowTranslation] = useState(false)
  const [showExplanations, setShowExplanations] = useState<Record<number, boolean>>({})

  const t = translations[language]
  const isRTL = language === 'ar'
  const answeredCount = Object.keys(answers).length
  const score = questions.filter(q => answers[q.id] === q.correct).length
  const allAnswered = answeredCount === questions.length

  const chooseAnswer = (id: number, answer: string) => {
    if (corrected) return
    setAnswers(prev => ({ ...prev, [id]: answer }))
  }

  const validate = () => {
    if (allAnswered && !corrected) {
      celebratePerfectScore(score,questions.length)
      setCorrected(true)
      setShowExplanations({})
    }
  }

  const resetExercise = () => {
    setAnswers({})
    setCorrected(false)
    setShowTranslation(false)
    setShowExplanations({})
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const toggleExplanation = (id: number) => {
    setShowExplanations(prev => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <main className="exercise-page" dir={isRTL ? 'rtl' : 'ltr'}>
      <style jsx global>{`
        * { box-sizing: border-box; }

        .exercise-page {
          min-height: 100vh;
          background: var(--de-school-c-f7f5f0,#f7f5f0);
          color: var(--de-school-c-192b43,#192b43);
          padding: 28px 22px 60px;
          font-family: Arial, Helvetica, sans-serif;
        }

        .exercise-container { max-width: 1180px; margin: 0 auto; }

        .back-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: var(--de-school-c-64748b,#64748b);
          text-decoration: none;
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 24px;
        }

        .back-link:hover { color: #bd913e; }

        .hero {
          background: var(--de-school-c-192b43,#192b43);
          color: white;
          border-radius: 18px;
          padding: 28px 32px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 22px;
          box-shadow: 0 10px 28px var(--de-school-c-14243e1f,rgba(20,36,62,.12));
        }

        .hero-kicker {
          color: var(--de-school-c-e3cb96,#e3cb96);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.5px;
          margin-bottom: 10px;
        }

        .hero h1 {
          font-size: 27px;
          margin: 0 0 8px;
          font-weight: 800;
          color: #ffffff;
        }

        .hero p {
          margin: 0;
          color: var(--de-school-c-d3ddec,#d3ddec);
          font-size: 13px;
        }

        .language-switch {
          display: flex;
          gap: 5px;
          padding: 5px;
          background: rgba(255,255,255,.12);
          border-radius: 10px;
          flex-shrink: 0;
        }

        .language-switch button {
          border: 0;
          border-radius: 7px;
          padding: 9px 12px;
          background: transparent;
          color: var(--de-school-c-e4eaf3,#e4eaf3);
          cursor: pointer;
          font-size: 12px;
          font-weight: 700;
        }

        .language-switch button.active {
          background: #e6c17a;
          color: var(--de-school-c-192b43,#192b43);
        }

        .instruction {
          background: white;
          border: 1px solid var(--de-school-c-e3ded3,#e3ded3);
          border-radius: 12px;
          padding: 17px 20px;
          margin-bottom: 20px;
          color: var(--de-school-c-526178,#526178);
          font-size: 14px;
          line-height: 1.7;
        }

        .layout {
          display: grid;
          grid-template-columns: minmax(0, 1.35fr) minmax(340px, .9fr);
          gap: 20px;
          align-items: start;
        }

        .panel {
          background: white;
          border: 1px solid var(--de-school-c-e3ded3,#e3ded3);
          border-radius: 15px;
          padding: 22px;
          box-shadow: 0 4px 16px var(--de-school-c-14243e09,rgba(20,36,62,.035));
          min-width: 0;
        }

        .panel-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-bottom: 18px;
        }

        .panel-heading h2 {
          font-size: 16px;
          margin: 0;
          font-weight: 800;
          color: var(--de-school-c-1c2b43,#1c2b43);
        }

        .panel-tag {
          color: #a77b2d;
          background: #f1ece2;
          border-radius: 20px;
          padding: 6px 10px;
          font-size: 10px;
          font-weight: 800;
        }

        .letter-text {
          color: var(--de-school-c-35445a,#35445a);
          font-size: 14px;
          line-height: 2.15;
          white-space: normal;
          text-align: left;
        }

        .letter-text p { margin: 0 0 15px; }

        .letter-date {
          text-align: right;
          color: var(--de-school-c-77849a,#77849a);
        }

        .letter-ending { padding-top: 4px; }

        .blank {
          display: inline-flex;
          vertical-align: middle;
          min-width: 86px;
          justify-content: center;
          align-items: center;
          margin: 2px 3px;
          border-bottom: 2px solid #d6a94f;
          padding: 0 5px;
          color: #9b742d;
          font-weight: 800;
          line-height: 1.5;
        }

        .blank.filled { color: var(--de-school-c-1d5d9c,#1d5d9c); border-color: var(--de-school-c-4d91ce,#4d91ce); }

        .blank.right {
          color: #16804b;
          border-color: #22a06b;
          background: #effaf4;
          border-radius: 4px 4px 0 0;
        }

        .blank.wrong {
          color: #c03939;
          border-color: #d9534f;
          background: #fff3f2;
          border-radius: 4px 4px 0 0;
        }

        .translation-toggle {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border: 1px solid var(--de-school-c-e3ded3,#e3ded3);
          background: var(--de-school-c-fafbfd,#fafbfd);
          color: var(--de-school-c-43536b,#43536b);
          border-radius: 9px;
          padding: 12px 14px;
          margin-top: 20px;
          font-weight: 700;
          font-size: 12px;
          cursor: pointer;
        }

        .translation-content {
          margin-top: 18px;
          padding: 20px;
          background: var(--de-school-c-f7f5f0,#f7f5f0);
          border-radius: 10px;
          border-left: 3px solid var(--de-school-c-b49760,#b49760);
          white-space: pre-line;
          color: var(--de-school-c-56647a,#56647a);
          line-height: 1.9;
          font-size: 13px;
        }

        .translation-content p { margin: 0; }

        /* Zone des questions avec défilement indépendant */
        .question-list {
          display: flex;
          flex-direction: column;
          gap: 13px;
          max-height: 680px;
          overflow-y: auto;
          overflow-x: hidden;
          padding: 4px 8px 4px 2px;
          scrollbar-width: thin;
          scrollbar-color: #c5a66b var(--de-school-c-e3ded3,#e3ded3);
        }

        .question-list::-webkit-scrollbar { width: 6px; }
        .question-list::-webkit-scrollbar-track {
          background: var(--de-school-c-e3ded3,#e3ded3);
          border-radius: 10px;
        }
        .question-list::-webkit-scrollbar-thumb {
          background: #c5a66b;
          border-radius: 10px;
        }

        .question-card {
          border: 1px solid var(--de-school-c-e3ded3,#e3ded3);
          border-radius: 11px;
          padding: 14px;
          background: #fff;
          flex-shrink: 0;
        }

        .question-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 11px;
        }

        .question-number {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--de-school-c-293951,#293951);
          font-size: 13px;
          font-weight: 800;
        }

        .number-circle {
          width: 25px;
          height: 25px;
          display: inline-flex;
          justify-content: center;
          align-items: center;
          border-radius: 8px;
          background: var(--de-school-c-edf2f8,#edf2f8);
          color: var(--de-school-c-304765,#304765);
          font-size: 11px;
        }

        .status-icon { color: #16965b; }

        .options {
          display: grid;
          grid-template-columns: repeat(3, minmax(0,1fr));
          gap: 7px;
        }

        .option {
          border: 1px solid var(--de-school-c-e3ded3,#e3ded3);
          background: #fff;
          border-radius: 8px;
          min-height: 39px;
          padding: 8px 5px;
          color: var(--de-school-c-56647a,#56647a);
          cursor: pointer;
          font-size: 12px;
          font-weight: 700;
          transition: .15s;
        }

        .option:hover:not(:disabled) {
          border-color: #c9a052;
          background: #fffcf6;
        }

        .option.selected {
          border: 1.5px solid #bd913e;
          background: #f1ece2;
          color: #78561e;
        }

        .option.correct-option {
          border-color: #20a064;
          background: #effaf4;
          color: #167849;
        }

        .option.wrong-option {
          border-color: #d9534f;
          background: #fff2f1;
          color: #b83232;
        }

        .option:disabled { cursor: default; opacity: 1; }

        .question-feedback {
          margin-top: 10px;
          font-size: 12px;
          line-height: 1.6;
        }

        .feedback-correct {
          color: #16804b;
          font-weight: 700;
        }

        .feedback-wrong {
          color: #c03939;
          font-weight: 700;
        }

        .explanation-toggle {
          border: 0;
          background: transparent;
          color: #8b692e;
          padding: 10px 0 0;
          font-size: 11px;
          font-weight: 800;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }

        .explanation-box {
          background: var(--de-school-c-f7f5f0,#f7f5f0);
          border-left: 3px solid var(--de-school-c-b49760,#b49760);
          padding: 11px 13px;
          border-radius: 5px;
          margin-top: 9px;
          color: var(--de-school-c-536177,#536177);
          font-size: 12px;
          line-height: 1.8;
        }

        .progress-wrap { margin-bottom: 17px; }

        .progress-label {
          display: flex;
          justify-content: space-between;
          color: var(--de-school-c-718096,#718096);
          font-size: 11px;
          margin-bottom: 7px;
        }

        .progress-track {
          height: 6px;
          background: var(--de-school-c-e3ded3,#e3ded3);
          border-radius: 10px;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          background: #c39a4e;
          border-radius: 10px;
          transition: width .2s;
        }

        .primary-button {
          width: 100%;
          border: 0;
          border-radius: 9px;
          padding: 14px;
          background: var(--de-school-c-1d3453,#1d3453);
          color: white;
          font-size: 13px;
          font-weight: 800;
          cursor: pointer;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 8px;
          margin-top: 18px;
          transition: .15s;
        }

        .primary-button:hover:not(:disabled) { background: var(--de-school-c-29496f,#29496f); }
        .primary-button:disabled { opacity: .45; cursor: not-allowed; }

        .result-panel {
          margin: 20px 0;
          padding: 20px;
          border-radius: 13px;
          background: #f8f5ed;
          border: 1px solid #eadfc7;
          text-align: center;
        }

        .result-panel h3 {
          margin: 8px 0;
          font-size: 18px;
          color: var(--de-school-c-293951,#293951);
        }

        .result-score {
          font-size: 34px;
          color: #a47a32;
          font-weight: 900;
          margin: 8px 0;
        }

        .result-panel p {
          color: var(--de-school-c-6a7587,#6a7587);
          font-size: 12px;
          margin: 5px 0;
        }

        .restart-button {
          border: 1px solid #d7c69f;
          color: #795d2c;
          background: white;
          padding: 10px 15px;
          border-radius: 8px;
          margin-top: 12px;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
          display: inline-flex;
          gap: 7px;
          align-items: center;
        }

        .section-label {
          color: var(--de-school-c-8b98aa,#8b98aa);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1px;
          margin: 22px 0 12px;
        }

        @media (max-width: 850px) {
          .layout { grid-template-columns: 1fr; }
          .question-list { max-height: 620px; }
        }

        @media (max-width: 600px) {
          .exercise-page { padding: 17px 12px 40px; }
          .hero {
            padding: 22px 18px;
            align-items: flex-start;
            flex-direction: column;
          }
          .hero h1 { font-size: 23px; }
          .panel { padding: 16px; }
          .options { grid-template-columns: 1fr; }
          .option { text-align: left; padding: 10px 12px; }
          .question-list { max-height: 600px; }
        }
      
        /* Deutsch Erfolg — Premium exams */
        .exercise-page { background: var(--de-school-c-f7f5f0,#f7f5f0); font-family: 'Plus Jakarta Sans', Arial, sans-serif; }
        [dir="rtl"] .exercise-page, .exercise-page[dir="rtl"] { font-family: 'Tajawal', Arial, sans-serif; }
        .exercise-page .hero { background: var(--de-school-c-192b43,#192b43); border: 1px solid var(--de-school-c-314359,#314359); border-radius: 12px; box-shadow: none; text-align: start; }
        .exercise-page .hero h1 { font-family: Georgia, 'Times New Roman', serif; font-weight: 400; letter-spacing: -.025em; line-height: 1.24; overflow-wrap: anywhere; }
        [dir="rtl"] .exercise-page .hero h1, .exercise-page[dir="rtl"] .hero h1 { font-family: 'Tajawal', Arial, sans-serif; }
        .exercise-page a:focus-visible, .exercise-page button:focus-visible, .exercise-page select:focus-visible { outline: 2px solid var(--de-school-c-b49760,#b49760); outline-offset: 3px; }
        .exercise-page .question-card,
        .exercise-page .panel { border-radius: 10px; box-shadow: none; }
        @media (prefers-reduced-motion: reduce) {
          .exercise-page *, .exercise-page *::before, .exercise-page *::after { transition-duration: .01ms !important; animation-duration: .01ms !important; }
        }
      `}</style>

      <div className="exercise-container">
        <Link
          href="/espace-etudiant/examens/b1/sprachbausteine"
          className="back-link"
        >
          <ArrowLeft size={16} />
          {t.back}
        </Link>

        <header className="hero">
          <div>
            <div className="hero-kicker">B1 · SPRACHBAUSTEINE TEIL 1</div>
            <h1>{title}</h1>
            <p>{t.subtitle}</p>
          </div>

          <div className="language-switch" dir="ltr">
            {(['fr', 'ar', 'en'] as Lang[]).map(lang => (
              <button
                key={lang}
                type="button"
                className={language === lang ? 'active' : ''}
                onClick={() => setLanguage(lang)}
              >
                {lang.toUpperCase()}
              </button>
            ))}
          </div>
        </header>

        <div className="instruction">
          <strong>{t.part}</strong>
          <br />
          {t.instruction}
        </div>

        <div className="layout">
          <section className="panel">
            <div className="panel-heading">
              <h2>{title}</h2>
              <span className="panel-tag">B1</span>
            </div>

            <div className="letter-text" dir="ltr">
              {letter.map((paragraph,index)=><p key={index} className={paragraph.className||undefined}>{paragraph.tokens.map((token,i)=>typeof token==='string'?token:'br' in token?<br key={i}/>:<Blank key={i} answer={answers[token.blank]} corrected={corrected} correct={questions.find(q=>q.id===token.blank)!.correct}/>)}</p>)}
            </div>

            <button
              type="button"
              className="translation-toggle"
              onClick={() => setShowTranslation(!showTranslation)}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Languages size={15} />
                {showTranslation ? t.hideTranslation : t.showTranslation}
              </span>

              {showTranslation
                ? <ChevronUp size={16} />
                : <ChevronDown size={16} />}
            </button>

            {showTranslation && (
              <div className="translation-content" dir={isRTL ? 'rtl' : 'ltr'}>
                <p>{textTranslation[language]}</p>
              </div>
            )}
          </section>

          <section className="panel">
            <div className="panel-heading">
              <h2>{t.questions}</h2>
              <span className="panel-tag">{questions.length} FRAGEN</span>
            </div>

            <div className="progress-wrap">
              <div className="progress-label">
                <span>{t.progress}</span>
                <strong>{answeredCount}/{questions.length}</strong>
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${answeredCount / questions.length * 100}%` }}
                />
              </div>
            </div>

            <div className="question-list">
              {questions.map(question => {
                const selected = answers[question.id]
                const isCorrect = selected === question.correct

                return (
                  <div className="question-card" key={question.id}>
                    <div className="question-top">
                      <div className="question-number">
                        <span className="number-circle">{question.id}</span>
                        {t.choose}
                      </div>

                      {corrected && (
                        <span className="status-icon">
                          {isCorrect
                            ? <CheckCircle2 size={17} />
                            : <span style={{ color: '#cf4c4c' }}>✕</span>}
                        </span>
                      )}
                    </div>

                    <div className="options">
                      {question.options.map(option => {
                        const isSelected = selected === option
                        const isCorrectOption = option === question.correct

                        let optionClass = 'option'

                        if (isSelected) optionClass += ' selected'
                        if (corrected && isCorrectOption) optionClass += ' correct-option'
                        if (corrected && isSelected && !isCorrectOption) optionClass += ' wrong-option'

                        return (
                          <button
                            type="button"
                            key={option}
                            className={optionClass}
                            disabled={corrected}
                            onClick={() => chooseAnswer(question.id, option)}
                          >
                            {option}
                          </button>
                        )
                      })}
                    </div>

                    {corrected && (
                      <>
                        <div className="question-feedback">
                          {isCorrect ? (
                            <span className="feedback-correct">
                              ✓ {t.correctAnswer} : {question.correct}
                            </span>
                          ) : (
                            <span className="feedback-wrong">
                              ✕ {t.yourAnswer} : {selected || t.notAnswered}
                              <br />
                              {t.correctAnswer} : {question.correct}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          className="explanation-toggle"
                          onClick={() => toggleExplanation(question.id)}
                        >
                          <BookOpen size={13} />
                          {showExplanations[question.id]
                            ? t.hideExplanation
                            : t.showExplanation}
                        </button>

                        {showExplanations[question.id] && (
                          <div className="explanation-box">
                            <strong>{t.explanation} :</strong>
                            <br />
                            {question.explanation[language]}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )
              })}
            </div>

            {!corrected && (
              <button
                type="button"
                className="primary-button"
                disabled={!allAnswered}
                onClick={validate}
              >
                <CheckCircle2 size={17} />
                {t.validate}
              </button>
            )}

            {!corrected && (
              <p style={{
                fontSize: 11,
                color: 'var(--de-school-c-8a96a8,#8a96a8)',
                textAlign: 'center',
                marginTop: 10,
              }}>
                {answeredCount}/{questions.length} · {t.selected}
              </p>
            )}

            {corrected && (
              <>
                <div className="result-panel">
                  <Trophy size={27} color="#b48b43" />
                  <h3>{t.result}</h3>
                  <div className="result-score">{Math.round(score/questions.length*100)}/100</div>
                  <p>{t.correct} : {score} / {questions.length}</p>
                  <p>{score >= Math.ceil(questions.length*.8) ? t.congratulations : t.keepGoing}</p>

                  <button
                    type="button"
                    className="restart-button"
                    onClick={resetExercise}
                  >
                    <RotateCcw size={14} />
                    {t.restart}
                  </button>
                </div>

                <div className="section-label">
                  {t.correction.toUpperCase()}
                </div>

                <button
                  type="button"
                  className="primary-button"
                  onClick={() => {
                    const allVisible = questions.every(q => showExplanations[q.id])
                    const next: Record<number, boolean> = {}

                    questions.forEach(q => {
                      next[q.id] = !allVisible
                    })

                    setShowExplanations(next)
                  }}
                >
                  <Eye size={16} />
                  {questions.every(q => showExplanations[q.id])
                    ? t.hideExplanation
                    : t.showExplanation}
                </button>
              </>
            )}
          </section>
        </div>
      </div>
    <ExamNavigation group="sprachbausteine-1" number={number} />
    </main>
  )
}

function Blank({
  answer,
  corrected,
  correct,
}: {
  answer?: string
  corrected: boolean
  correct: string
}) {
  let className = 'blank'

  if (answer) className += ' filled'
  if (corrected && answer === correct) className += ' right'
  if (corrected && answer !== correct) className += ' wrong'

  return (
    <span className={className}>
      {answer || '.............'}
    </span>
  )
}
