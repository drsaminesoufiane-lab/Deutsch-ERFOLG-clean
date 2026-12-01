'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import { topics, modes, modeIds, type SpeakingMode } from '@/lib/speaking/topics'
import {
  Mic,
  Clock,
  Headphones,
  GraduationCap,
  ArrowLeft,
  Sparkles,
  CheckCircle2,
} from 'lucide-react'

const translations = {
  en: {
    back: 'Back to Dashboard',
    feature: 'NEW FEATURE · Exam Sprechen',
    title: 'Speaking Training',
    description: 'Improve your German speaking skills with a realistic AI examiner and prepare for your oral exam.',
    live: 'Live Voice',
    liveDetail: 'Real-time conversation',
    duration: '10 Minutes',
    durationDetail: 'Focused exam simulation',
    examiner: 'AI Examiner',
    examinerDetail: 'Personalized feedback',
    chooseLevel: '01. Choose your level',
    chooseTopic: '02. Choose your topic',
    topicDescription: 'Select a topic for your speaking practice.',
    selectedLevel: 'Selected level',
    selectedTopic: 'Selected topic',
    notSelected: 'Not selected',
    continue: 'Continue to Exam Room →',
    footer: 'The examination simulation will be conducted entirely in German.',
    practice: 'Exam Sprechen',
  },
  fr: {
    back: 'Retour au tableau de bord',
    feature: 'NOUVELLE FONCTIONNALITÉ · Exam Sprechen',
    title: 'Entraînement oral',
    description: 'Améliorez votre expression orale en allemand avec un examinateur IA et préparez-vous à l’examen oral.',
    live: 'Voix en direct',
    liveDetail: 'Conversation en temps réel',
    duration: '10 minutes',
    durationDetail: 'Simulation ciblée de l’examen',
    examiner: 'Examinateur IA',
    examinerDetail: 'Évaluation personnalisée',
    chooseLevel: '01. Choisissez votre niveau',
    chooseTopic: '02. Choisissez votre sujet',
    topicDescription: 'Sélectionnez un sujet pour votre entraînement oral.',
    selectedLevel: 'Niveau sélectionné',
    selectedTopic: 'Sujet sélectionné',
    notSelected: 'Non sélectionné',
    continue: 'Continuer vers l’examen →',
    footer: 'La simulation de l’examen se déroulera entièrement en allemand.',
    practice: 'Exam Sprechen',
  },
  de: {
    back: 'Zurück zum Dashboard',
    feature: 'NEUE FUNKTION · Exam Sprechen',
    title: 'Sprechtraining',
    description: 'Verbessere deine Deutschkenntnisse mit einem realistischen KI-Prüfer und bereite dich auf deine mündliche Prüfung vor.',
    live: 'Live-Stimme',
    liveDetail: 'Echtzeitgespräch',
    duration: '10 Minuten',
    durationDetail: 'Gezielte Prüfungssimulation',
    examiner: 'KI-Prüfer',
    examinerDetail: 'Individuelles Feedback',
    chooseLevel: '01. Wähle dein Niveau',
    chooseTopic: '02. Wähle dein Thema',
    topicDescription: 'Wähle ein Thema für dein Sprechtraining.',
    selectedLevel: 'Gewähltes Niveau',
    selectedTopic: 'Gewähltes Thema',
    notSelected: 'Nicht ausgewählt',
    continue: 'Weiter zum Prüfungsraum →',
    footer: 'Die Prüfungssimulation findet ausschließlich auf Deutsch statt.',
    practice: 'Exam Sprechen',
  },
  ar: {
    back: 'العودة إلى لوحة التحكم',
    feature: 'ميزة جديدة · Exam Sprechen',
    title: 'التدريب على المحادثة',
    description: 'طوّر مهاراتك في التحدث بالألمانية مع ممتحن ذكاء اصطناعي واستعد للامتحان الشفهي.',
    live: 'محادثة صوتية مباشرة',
    liveDetail: 'محادثة في الوقت الفعلي',
    duration: '10 دقائق',
    durationDetail: 'محاكاة مركزة للامتحان',
    examiner: 'ممتحن بالذكاء الاصطناعي',
    examinerDetail: 'تقييم شخصي',
    chooseLevel: '01. اختر مستواك',
    chooseTopic: '02. اختر الموضوع',
    topicDescription: 'اختر موضوعاً للتدرب على المحادثة.',
    selectedLevel: 'المستوى المختار',
    selectedTopic: 'الموضوع المختار',
    notSelected: 'لم يتم الاختيار',
    continue: 'المتابعة إلى قاعة الامتحان ←',
    footer: 'ستُجرى محاكاة الامتحان باللغة الألمانية بالكامل.',
    practice: 'Exam Sprechen',
  },
}

export default function SpeakingTrainingPage() {
  const { language, isRTL } = useLanguage()
  const t = translations[language]

  const [level, setLevel] = useState<'B1' | 'B2'>('B1')
  const [topic, setTopic] = useState('')

  const [mode,setMode]=useState<SpeakingMode>('presentation')
  const [search,setSearch]=useState('')
  const currentTopics = topics[level].filter(item=>item.mode===mode)
  const shownTopics=currentTopics.filter(item=>[item.de,item[language]].some(v=>v.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())))
  const labels={fr:['02. Modes d’entraînement','03. Choisissez votre sujet','Rechercher un Thema','Déroulement'],de:['02. Trainingsmodi','03. Wähle dein Thema','Thema suchen','Ablauf'],en:['02. Training modes','03. Choose your topic','Search topics','Structure'],ar:['02. أنماط التدريب','03. اختر الموضوع','ابحث عن موضوع','مراحل التدريب']}[language]

  return (
    <main
      dir={isRTL ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#F7F5F0] px-5 py-12 text-[#192B43]"
    >
      <div className="mx-auto max-w-5xl">

        <Link
          href="/espace-etudiant"
          className="mb-10 inline-flex items-center gap-2 text-sm text-[#806337]"
        >
          <ArrowLeft
            size={17}
            className={isRTL ? 'rotate-180' : ''}
          />
          {t.back}
        </Link>

        <div className="mb-8">
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-[#806337]">
            <Sparkles size={15} />
            {t.feature}
          </span>

          <h1 className="mt-4 font-serif text-4xl">
            {t.title}
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#626A75]">
            {t.description}
          </p>
        </div>

        <div className="mb-10 grid gap-4 sm:grid-cols-3">
          {[
            { icon: Mic, title: t.live, detail: t.liveDetail },
            { icon: Clock, title: t.duration, detail: t.durationDetail },
            { icon: Headphones, title: t.examiner, detail: t.examinerDetail },
          ].map(({ icon: Icon, title, detail }) => (
            <div
              key={title}
              className="rounded-xl border border-[#E3DED3] bg-white p-5"
            >
              <Icon size={24} className="mb-4 text-[#806337]" />
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-[#626A75]">{detail}</p>
            </div>
          ))}
        </div>

        <section>
          <h2 className="mb-5 font-serif text-2xl">
            {t.chooseLevel}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            {(['B1', 'B2'] as const).map((item) => (
              <button
                key={item}
                onClick={() => {
                  setLevel(item)
                  setTopic('')
                  setSearch('')
                }}
                className={`rounded-xl border bg-white p-6 text-start transition ${
                  level === item
                    ? 'border-[#B49760] ring-2 ring-[#B49760]/20'
                    : 'border-[#E3DED3] hover:border-[#B49760]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <GraduationCap size={28} className="text-[#B49760]" />
                  {level === item && (
                    <CheckCircle2 size={20} className="text-[#B49760]" />
                  )}
                </div>

                <h3 className="mt-4 font-serif text-4xl">{item}</h3>

                <p className="mt-2 text-sm text-[#626A75]">
                  {t.practice} · {item}
                </p>
              </button>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="mb-5 font-serif text-2xl">{labels[0]}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {modeIds.map(id=><button key={id} type="button" aria-pressed={mode===id} onClick={()=>{setMode(id);setTopic('');setSearch('')}} className={`rounded-xl border bg-white p-4 text-start ${mode===id?'border-[#B49760] ring-2 ring-[#B49760]/20':'border-[#E3DED3]'}`}><strong lang="de">{modes[id].de}</strong>{language!=='de'&&<p className="mt-1 text-sm text-[#626A75]">{modes[id][language]}</p>}</button>)}
          </div>
          <div className="mt-4 rounded-xl border border-[#E3DED3] bg-white p-4"><strong>{labels[3]}</strong><ol className="mt-2 list-decimal space-y-1 ps-5 text-sm" lang="de">{modes[mode].steps.map(step=><li key={step}>{step}</li>)}</ol></div>
        </section>
        <section className="mt-10">
          <h2 className="mb-2 font-serif text-2xl">
            {labels[1]}
          </h2>

          <p className="mb-5 text-sm text-[#626A75]">
            {t.topicDescription}
          </p>

          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder={labels[2]} aria-label={labels[2]} className="mb-4 w-full rounded-lg border border-[#E3DED3] bg-white p-3 text-sm"/>
          <div className="grid gap-3">
            {shownTopics.map((item, index) => (
              <button
                key={item.de}
                onClick={() => setTopic(item.de)}
                className={`flex items-center gap-4 rounded-lg border bg-white p-4 text-start transition ${
                  topic === item.de
                    ? 'border-[#B49760] bg-[#B49760]/5'
                    : 'border-[#E3DED3] hover:border-[#B49760]'
                }`}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#192B43] text-xs font-semibold text-white">
                  {index + 1}
                </span>

                <span className="flex-1 text-sm font-medium">
                  <span lang="de" dir="ltr">{item.de}</span>{language!=='de'&&<small className="block text-[#626A75]">{item[language]}</small>}
                </span>

                {topic === item.de && (
                  <CheckCircle2 size={19} className="shrink-0 text-[#B49760]" />
                )}
              </button>
            ))}
          </div>
        </section>

        <div className="mt-8 rounded-xl border border-[#E3DED3] bg-white p-5">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="text-[#626A75]">{t.selectedLevel}</span>
            <strong>{level}</strong>
          </div>

          <div className="mt-3 flex items-start justify-between gap-3 text-sm">
            <span className="shrink-0 text-[#626A75]">{t.selectedTopic}</span>
            <strong className="max-w-[65%] text-end">
              {topic
                ? currentTopics.find((item) => item.de === topic)?.[language]
                : t.notSelected}
            </strong>
          </div>

          <button
            disabled={!topic}
            onClick={() => {
              const params = new URLSearchParams({
                level,
                topic,
                mode,
              })

              window.location.href =
                `/espace-etudiant/speaking-training/session?${params.toString()}`
            }}
            className="mt-6 w-full rounded-md bg-[#192B43] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#263F60] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {t.continue}
          </button>
        </div>

        <p className="mt-6 text-center text-xs text-[#626A75]">
          {t.footer}
        </p>
      </div>
    </main>
  )
}