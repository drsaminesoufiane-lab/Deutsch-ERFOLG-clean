'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/contexts/LanguageContext'
import {useCoinWallet} from '@/lib/de-coin/client'
import {CoinQuote} from '@/components/student/de-coin/WalletUI'
import {topics, modes, modeIds, type SpeakingMode, speakingLevels, speakingSteps, type Level} from '@/lib/speaking/topics'
import {
  Mic,
  Clock,
  Headphones,
  MessagesSquare,
  CalendarDays,
  Users,
  Presentation,
  Search,
  ChevronDown,
  Sparkles,
  CheckCircle2,
} from 'lucide-react'

const translations = {
  en: {
    back: 'Back to Dashboard',
    feature: 'NEW FEATURE · AI Sprechen',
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
    practice: 'AI Sprechen',
  },
  fr: {
    back: 'Retour au tableau de bord',
    feature: 'NOUVELLE FONCTIONNALITÉ · AI Sprechen',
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
    practice: 'AI Sprechen',
  },
  de: {
    back: 'Zurück zum Dashboard',
    feature: 'NEUE FUNKTION · AI Sprechen',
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
    practice: 'AI Sprechen',
  },
  ar: {
    back: 'العودة إلى لوحة التحكم',
    feature: 'ميزة جديدة · AI Sprechen',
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
    practice: 'AI Sprechen',
  },
}

export default function SpeakingTrainingPage() {
  const { language, isRTL } = useLanguage()
  const t = translations[language]
  const {wallet,failed,refresh}=useCoinWallet()
  const router = useRouter()
  const [navigating, startNavigation] = useTransition()

  const [level, setLevel] = useState<Level>('B1')
  const [topic, setTopic] = useState('')

  const [mode,setMode]=useState<SpeakingMode>('presentation')
  const [search,setSearch]=useState('')
  const currentTopics = topics[level].filter(item=>item.mode===mode)
  const selectedTopic = currentTopics.find(item=>item.de===topic)
  const opening = {fr:'Ouverture de la salle…',de:'Sprechraum wird geöffnet…',en:'Opening speaking room…',ar:'جارٍ فتح قاعة المحادثة…'}[language]
  const selectionHint = {fr:'Sélectionnez un sujet',de:'Wähle ein Thema',en:'Choose a topic',ar:'اختر موضوعاً'}[language]
  function enterRoom() {
    if (!selectedTopic || navigating || !wallet?.allowed) return
    const params = new URLSearchParams({level,topic:selectedTopic.de,mode})
    startNavigation(() => router.push(`/espace-etudiant/speaking-training/session?${params.toString()}`))
  }
  const shownTopics=currentTopics.filter(item=>[item.de,item[language]].some(v=>v.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())))
  const labels={fr:['02. Modes d’entraînement','03. Choisissez votre sujet','Rechercher un Thema','Déroulement'],de:['02. Trainingsmodi','03. Wähle dein Thema','Thema suchen','Ablauf'],en:['02. Training modes','03. Choose your topic','Search topics','Structure'],ar:['02. أنماط التدريب','03. اختر الموضوع','ابحث عن موضوع','مراحل التدريب']}[language]

  const modeIcons = { repeat: Mic, roleplay: MessagesSquare, planning: CalendarDays, discussion: Users, presentation: Presentation }
  const empty = { fr: 'Aucun thème trouvé', de: 'Kein Thema gefunden', en: 'No topics found', ar: 'لا توجد مواضيع' }[language]
  return (
    <main dir={isRTL ? 'rtl' : 'ltr'} className="de56-speaking w-full min-w-0 px-3 py-4 sm:px-5 sm:py-5 text-[#172B4D]">
      <div className="mx-auto w-full min-w-0 max-w-[1600px] space-y-3">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D6B56D]/40 bg-[#172B4D] px-4 py-3 text-white sm:px-5 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-[#D6B56D]/50 bg-white/5 text-[#D6B56D] sm:h-14 sm:w-14"><Mic size={27} strokeWidth={1.7}/></div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-[#E8CD92] sm:text-xs"><Sparkles size={12}/>{t.feature.split(' · ')[0]}</div>
              <h1 className="m-0 font-serif text-[clamp(1.8rem,3vw,2.7rem)] font-semibold leading-tight text-white" lang="de">AI <span className="text-[#E8CD92]">Sprechen</span></h1>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#F3E8CE]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-1.5"><Mic size={13}/>{t.live}</span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-1.5"><Clock size={13}/>{t.duration}</span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-1.5"><Headphones size={13}/>{t.examiner}</span>
          </div>
        </header>
        <CoinQuote wallet={wallet} failed={failed} refresh={refresh}/>
        <div className="grid min-w-0 items-start gap-3 lg:grid-cols-[minmax(235px,0.83fr)_minmax(0,1.5fr)]">
          <section className="min-w-0 rounded-xl border border-[#E3DED3] bg-white p-3 sm:p-4">
            <h2 className="mb-2 text-sm font-semibold">{t.chooseLevel}</h2>
            <div className="mb-3 grid grid-cols-2 gap-2">
              {speakingLevels.map(item=><button key={item} type="button" aria-pressed={level===item} disabled={navigating} onClick={()=>{if(level!==item){setLevel(item);setTopic('');setSearch('')}}} className={`flex min-h-10 items-center justify-center gap-2 rounded-lg border px-2 py-2 text-lg font-bold transition ${level===item?'border-[#B49760] bg-[#F5EBD4] text-[#654B25]':'border-[#E3DED3] text-[#172B4D] hover:border-[#B49760]'}`}>
                {item}{level===item&&<CheckCircle2 size={15}/>}
              </button>)}
            </div>
            <h2 className="mb-2 text-sm font-semibold">{labels[0]}</h2>
            <div className="grid grid-cols-2 gap-1.5 lg:grid-cols-1">
              {modeIds.map(id=>{const Icon=modeIcons[id];return <button key={id} type="button" aria-pressed={mode===id} disabled={navigating} onClick={()=>{if(mode!==id){setMode(id);setTopic('');setSearch('')}}} className={`flex min-w-0 items-center gap-2 rounded-lg border px-2.5 py-2 text-start transition ${mode===id?'border-[#B49760] bg-[#FAF2E1]':'border-[#E3DED3] hover:bg-[#F7F5F0]'}`}>
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-[#F1E7D1] text-[#82612D]"><Icon size={15}/></span>
                <span className="min-w-0 flex-1"><strong lang="de" className="block text-xs leading-snug sm:text-sm">{modes[id].de}</strong>{language!=='de'&&<span className="block text-[10px] leading-snug text-[#626A75] sm:text-[11px]">{modes[id][language]}</span>}</span>
                {mode===id&&<CheckCircle2 className="hidden shrink-0 text-[#927744] sm:block" size={16}/>}
              </button>})}
            </div>
            <details className="mt-2 rounded-lg border border-[#E3DED3] bg-[#FCFAF5] px-3 py-2">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-semibold text-[#806337]">{labels[3]}<ChevronDown size={14}/></summary>
              <ol className="mt-2 list-decimal space-y-1 ps-5 text-xs" lang="de">{speakingSteps(level,mode).map(step=><li key={step}>{step}</li>)}</ol>
            </details>
          </section>
          <section className="min-w-0 rounded-xl border border-[#E3DED3] bg-white p-3 sm:p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h2 className="text-sm font-semibold">{labels[1]}</h2><span className="rounded-full bg-[#F1E7D1] px-2 py-1 text-[11px] font-semibold text-[#806337]">{shownTopics.length} / {currentTopics.length}</span></div>
            <div className="mb-2 flex items-center gap-2 rounded-lg border border-[#E3DED3] px-3"><Search size={16} className="shrink-0 text-[#927744]"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={labels[2]} aria-label={labels[2]} className="w-full min-w-0 bg-transparent py-2 text-sm outline-none"/></div>
            <div className="max-h-[min(37vh,320px)] min-h-[110px] overflow-y-auto overscroll-contain rounded-lg border border-[#E3DED3] p-1.5 sm:max-h-[min(42vh,360px)]" tabIndex={0} role="region" aria-label={labels[1]}>
              <div className="grid gap-1.5 xl:grid-cols-2">
                {shownTopics.map((item,index)=><button key={item.de} type="button" aria-pressed={topic===item.de} disabled={navigating} onClick={()=>setTopic(item.de)} className={`flex min-w-0 items-center gap-2 rounded-md border px-2 py-2 text-start transition ${topic===item.de?'border-[#B49760] bg-[#F5EBD4] ring-1 ring-[#B49760]':'border-transparent bg-[#F8F7F3] hover:border-[#D6B56D]'}`}>
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#172B4D] text-[10px] font-semibold text-white">{index+1}</span>
                  <span className="min-w-0 flex-1 text-xs font-semibold leading-snug sm:text-sm"><span lang="de" dir="ltr">{item.de}</span>{language!=='de'&&<small className="block text-[11px] font-normal leading-snug text-[#626A75]">{item[language]}</small>}</span>
                  {topic===item.de&&<CheckCircle2 size={16} className="shrink-0 text-[#927744]"/>}
                </button>)}
              </div>
              {!shownTopics.length&&<p className="p-4 text-center text-sm text-[#626A75]">{empty}</p>}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#F8F6F0] p-2.5">
              <div className="min-w-0 flex-1"><span className="block text-[10px] font-semibold text-[#806337]">{level} · {modes[mode].de}</span><strong className="block break-words text-xs">{selectedTopic?selectedTopic[language]:selectionHint}</strong></div>
              <button type="button" disabled={!selectedTopic||navigating||!wallet?.allowed} aria-busy={navigating} onClick={enterRoom} className="shrink-0 rounded-lg bg-[#172B4D] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#263F60] disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm">{navigating?opening:t.continue}</button>
            </div>
            <p className="mt-2 text-[10px] leading-snug text-[#626A75]">{t.footer}</p>
          </section>
        </div>
      </div>
    </main>
  )
}

// DE_SPEAKING_V71
