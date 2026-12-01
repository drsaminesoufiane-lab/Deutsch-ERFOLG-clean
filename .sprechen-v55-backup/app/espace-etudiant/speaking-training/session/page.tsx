'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import {
  Mic,
  Headphones,
  ArrowLeft,
  ArrowRight,
  PhoneOff,
  Sparkles,
} from 'lucide-react'
import SpeakingEvaluation from '@/components/student/SpeakingEvaluation'
import {modes,isValidMode,isValidTopic,type SpeakingMode} from '@/lib/speaking/topics'
import { useGeminiLive,type TranscriptLine } from '@/lib/speaking/use-gemini-live'

const translations = {
  en: {
    back: 'Back to topic selection',
    feature: 'Exam Sprechen · SPEAKING PRACTICE',
    title: 'Exam Room',
    subtitle: 'Your German speaking simulation is ready.',
    level: 'EXAM LEVEL',
    topic: 'EXAM TOPIC',
    duration: 'DURATION',
    minutes: '10 minutes',
    examiner: 'Your AI Examiner',
    examinerRole: 'German speaking examiner',
    welcome: 'Guten Tag! Willkommen zu Ihrer mündlichen Prüfung.',
    instruction: 'Bitte stellen Sie sich kurz vor und erzählen Sie mir etwas über sich.',
    germanOnly: 'The conversation will be conducted entirely in German.',
    ready: 'Ready to begin?',
    readyDetail: 'When you start, the 10-minute exam timer will begin.',
    start: 'Start Exam Simulation',
    end: 'End call',
    waiting: 'Waiting to start',
    active: 'Simulation in progress',
    finished: 'Simulation finished',
    audioTitle: 'Live Voice Connection',
    audioDetail: 'Your microphone is used during the exam. Allow microphone access when your browser asks.',
    notice: 'This is a training simulation, not an official examination.',
    invalid: 'Exam information is missing or invalid.',
    chooseAgain: 'Choose your level and topic again',
    completed: 'Your practice session has ended.',
    remaining: 'TIME REMAINING',
    voiceTitle: 'Examiner Voice',
    maleVoice: 'Male Voice',
    femaleVoice: 'Female Voice',
    you: 'You',
    connecting: 'Connecting…',
    micDenied: 'Microphone access was denied. Please allow the microphone in your browser settings and try again.',
    connectionError: 'Could not connect to the examiner. Please try again.',
  },
  fr: {
    back: 'Retour au choix du sujet',
    feature: 'Exam Sprechen · ENTRAÎNEMENT ORAL',
    title: 'Salle d’examen',
    subtitle: 'Votre simulation orale en allemand est prête.',
    level: 'NIVEAU',
    topic: 'SUJET',
    duration: 'DURÉE',
    minutes: '10 minutes',
    examiner: 'Votre examinateur IA',
    examinerRole: 'Examinateur oral d’allemand',
    welcome: 'Guten Tag! Willkommen zu Ihrer mündlichen Prüfung.',
    instruction: 'Bitte stellen Sie sich kurz vor und erzählen Sie mir etwas über sich.',
    germanOnly: 'La conversation se déroulera entièrement en allemand.',
    ready: 'Prêt à commencer ?',
    readyDetail: 'Le chronomètre de 10 minutes démarrera au lancement.',
    start: 'Commencer la simulation',
    end: 'Terminer l’appel',
    waiting: 'En attente du démarrage',
    active: 'Simulation en cours',
    finished: 'Simulation terminée',
    audioTitle: 'Connexion vocale en direct',
    audioDetail: 'Votre microphone sera utilisé pendant l’examen. Autorisez l’accès lorsque le navigateur le demande.',
    notice: 'Il s’agit d’une simulation d’entraînement, pas d’un examen officiel.',
    invalid: 'Les informations de l’examen sont manquantes ou invalides.',
    chooseAgain: 'Choisir à nouveau le niveau et le sujet',
    completed: 'Votre séance d’entraînement est terminée.',
    remaining: 'TEMPS RESTANT',
    voiceTitle: 'Voix de l’examinateur',
    maleVoice: 'Voix masculine',
    femaleVoice: 'Voix féminine',
    you: 'Vous',
    connecting: 'Connexion…',
    micDenied: 'L’accès au microphone a été refusé. Autorisez-le dans les paramètres du navigateur puis réessayez.',
    connectionError: 'Impossible de se connecter à l’examinateur. Veuillez réessayer.',
  },
  de: {
    back: 'Zurück zur Themenauswahl',
    feature: 'Exam Sprechen · SPRECHTRAINING',
    title: 'Prüfungsraum',
    subtitle: 'Deine mündliche Deutschprüfung ist bereit.',
    level: 'PRÜFUNGSNIVEAU',
    topic: 'PRÜFUNGSTHEMA',
    duration: 'DAUER',
    minutes: '10 Minuten',
    examiner: 'Dein KI-Prüfer',
    examinerRole: 'Deutsch-Prüfer für die mündliche Prüfung',
    welcome: 'Guten Tag! Willkommen zu Ihrer mündlichen Prüfung.',
    instruction: 'Bitte stellen Sie sich kurz vor und erzählen Sie mir etwas über sich.',
    germanOnly: 'Das Gespräch findet ausschließlich auf Deutsch statt.',
    ready: 'Bereit anzufangen?',
    readyDetail: 'Beim Start beginnt der Timer für die 10-minütige Prüfung.',
    start: 'Prüfungssimulation starten',
    end: 'Anruf beenden',
    waiting: 'Warten auf den Start',
    active: 'Simulation läuft',
    finished: 'Simulation beendet',
    audioTitle: 'Live-Sprachverbindung',
    audioDetail: 'Dein Mikrofon wird während der Prüfung verwendet. Erlaube den Zugriff, wenn der Browser danach fragt.',
    notice: 'Dies ist eine Übungssimulation und keine offizielle Prüfung.',
    invalid: 'Die Prüfungsinformationen fehlen oder sind ungültig.',
    chooseAgain: 'Niveau und Thema erneut auswählen',
    completed: 'Deine Übungssitzung ist beendet.',
    remaining: 'VERBLEIBENDE ZEIT',
    voiceTitle: 'Prüferstimme',
    maleVoice: 'Männliche Stimme',
    femaleVoice: 'Weibliche Stimme',
    you: 'Du',
    connecting: 'Verbindung wird aufgebaut…',
    micDenied: 'Der Mikrofonzugriff wurde verweigert. Erlaube das Mikrofon in den Browsereinstellungen und versuche es erneut.',
    connectionError: 'Verbindung zum Prüfer fehlgeschlagen. Bitte versuche es erneut.',
  },
  ar: {
    back: 'العودة إلى اختيار الموضوع',
    feature: 'Exam Sprechen · التدريب الشفهي',
    title: 'قاعة الامتحان',
    subtitle: 'محاكاة الامتحان الشفهي باللغة الألمانية جاهزة.',
    level: 'مستوى الامتحان',
    topic: 'موضوع الامتحان',
    duration: 'المدة',
    minutes: '10 دقائق',
    examiner: 'الممتحن بالذكاء الاصطناعي',
    examinerRole: 'ممتحن شفهي للغة الألمانية',
    welcome: 'Guten Tag! Willkommen zu Ihrer mündlichen Prüfung.',
    instruction: 'Bitte stellen Sie sich kurz vor und erzählen Sie mir etwas über sich.',
    germanOnly: 'ستُجرى المحادثة باللغة الألمانية بالكامل.',
    ready: 'هل أنت مستعد للبدء؟',
    readyDetail: 'سيبدأ عداد العشر دقائق بمجرد بدء المحاكاة.',
    start: 'بدء محاكاة الامتحان',
    end: 'إنهاء المكالمة',
    waiting: 'في انتظار البدء',
    active: 'المحاكاة جارية',
    finished: 'انتهت المحاكاة',
    audioTitle: 'الاتصال الصوتي المباشر',
    audioDetail: 'سيُستخدم الميكروفون أثناء الامتحان. اسمح بالوصول عندما يطلب المتصفح ذلك.',
    notice: 'هذه محاكاة تدريبية وليست امتحانًا رسميًا.',
    invalid: 'معلومات الامتحان ناقصة أو غير صالحة.',
    chooseAgain: 'اختر المستوى والموضوع من جديد',
    completed: 'انتهت جلسة التدريب.',
    remaining: 'الوقت المتبقي',
    voiceTitle: 'صوت الممتحن',
    maleVoice: 'صوت رجالي',
    femaleVoice: 'صوت نسائي',
    you: 'أنت',
    connecting: 'جارٍ الاتصال…',
    micDenied: 'تم رفض الوصول إلى الميكروفون. اسمح به من إعدادات المتصفح ثم أعد المحاولة.',
    connectionError: 'تعذّر الاتصال بالممتحن. حاول من جديد.',
  },
}

export default function SpeakingSessionPage() {
  const { language, isRTL } = useLanguage()
  const t = translations[language]

  const [level, setLevel] = useState('')
  const [topic, setTopic] = useState('')
  const [mode,setMode]=useState<SpeakingMode>('discussion')
  const [finalTranscript,setFinalTranscript]=useState<TranscriptLine[]|null>(null)
  const [loaded, setLoaded] = useState(false)
  const [isRunning, setIsRunning] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(600)
  const [voiceGender, setVoiceGender] = useState<'male' | 'female'>('male')
  const live = useGeminiLive()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const selectedLevel = params.get('level') || ''
    const selectedTopic = params.get('topic') || ''
    const selectedMode=params.get('mode')||'discussion'

    if (
      (selectedLevel === 'B1' || selectedLevel === 'B2') &&
      isValidMode(selectedMode) && isValidTopic(selectedLevel,selectedTopic,selectedMode)
    ) {
      setLevel(selectedLevel)
      setTopic(selectedTopic)
      setMode(selectedMode)
    }

    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!isRunning) return

    const endAt = Date.now() + 600_000
    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000))
      setSecondsLeft(left)

      if (left === 0) {
        window.clearInterval(timer)
        setIsRunning(false)
        live.stop()
      }
    }, 500)

    return () => window.clearInterval(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning])

  // One minute left: ask the examiner to wrap up politely.
  useEffect(() => {
    if (isRunning && secondsLeft === 60) {
      live.sendText('Noch eine Minute.')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, isRunning])

  const startSession = async () => {
    setSecondsLeft(600)
    const ok = await live.start({
      level: level as 'B1' | 'B2',
      topic,
      voiceGender,
      mode,
    })
    if (ok) setIsRunning(true)
  }

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60

    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
  }

  const helpLabels={fr:['J’ai besoin d’aide','Déroulement','La transcription sera analysée par l’IA à la fin de la séance.'],de:['Ich brauche Hilfe','Ablauf','Die Transkription wird am Ende der Übung durch KI ausgewertet.'],en:['I need help','Structure','The transcript will be analyzed by AI at the end of the session.'],ar:['أحتاج إلى المساعدة','مراحل التدريب','سيحلل الذكاء الاصطناعي نص المحادثة في نهاية الجلسة.']}[language]
  useEffect(()=>{if(isRunning&&(live.status==='ended'||live.status==='error')){live.stop();setIsRunning(false);setSecondsLeft(0)}},[isRunning,live.status,live.stop])
  useEffect(()=>{if(secondsLeft===0&&finalTranscript===null){const timeout=window.setTimeout(()=>setFinalTranscript(live.transcript.map(line=>({...line}))),350);return()=>window.clearTimeout(timeout)}},[secondsLeft,live.transcript,finalTranscript])
  const isFinished = secondsLeft === 0
  const connected = isRunning && live.status === 'live'
  const connecting = live.status === 'connecting'
  const cancelLabel = {fr:'Annuler',de:'Abbrechen',en:'Cancel',ar:'إلغاء'}[language]
  const endSession = () => { live.stop(); setIsRunning(false); setSecondsLeft(0) }
  const diagnosticLabel = live.diagnostic === 'MISSING_GEMINI_KEY' ? {fr:'Clé GEMINI_API_KEY absente sur le serveur.',de:'GEMINI_API_KEY fehlt auf dem Server.',en:'GEMINI_API_KEY is missing on the server.',ar:'مفتاح Gemini غير موجود على الخادم.'}[language] : live.diagnostic === 'AUTH_SESSION' ? {fr:'Reconnectez-vous à votre compte.',de:'Bitte erneut anmelden.',en:'Please sign in again.',ar:'يرجى تسجيل الدخول من جديد.'}[language] : live.diagnostic === 'GEMINI_QUOTA' ? {fr:'Quota Gemini atteint.',de:'Gemini-Kontingent erreicht.',en:'Gemini quota reached.',ar:'تم بلوغ حصة Gemini.'}[language] : t.connectionError
  const isValid = loaded && level && topic

  if (!loaded) {
    return (
      <main className="min-h-screen bg-[#F7F5F0]" />
    )
  }

  if (!isValid) {
    return (
      <main
        dir={isRTL ? 'rtl' : 'ltr'}
        className="flex min-h-screen items-center justify-center bg-[#F7F5F0] px-5 text-[#192B43]"
      >
        <div className="max-w-md rounded-xl border border-[#E3DED3] bg-white p-8 text-center">
          <h1 className="font-serif text-2xl">{t.invalid}</h1>
          <Link
            href="/espace-etudiant/speaking-training"
            className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#192B43] px-5 py-3 text-sm font-semibold text-white"
          >
            {t.chooseAgain}
          </Link>
        </div>
      </main>
    )
  }

  // DE_SPEAKING_COMPACT_V54 — all live controls in one compact, responsive card.
  return (
    <main dir={isRTL ? 'rtl' : 'ltr'} className="min-h-screen bg-[#F7F5F0] px-3 py-4 text-[#192B43] sm:px-5 sm:py-6">
      <div className="mx-auto max-w-3xl">
        <Link href="/espace-etudiant/speaking-training" className="mb-3 inline-flex items-center gap-2 text-xs text-[#806337]">
          {isRTL ? <ArrowRight size={16}/> : <ArrowLeft size={16}/>}{t.back}
        </Link>
        <section className="rounded-2xl border border-[#E3DED3] bg-white p-3 shadow-sm sm:p-5" aria-label={t.title}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E3DED3] pb-3">
            <div className="flex min-w-0 items-center gap-2">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#F1EADB] text-[#806337]"><Headphones size={21}/></span>
              <div className="min-w-0">
                <h1 className="text-base font-semibold sm:text-lg">Exam Sprechen</h1>
                <p className="text-xs text-[#626A75]" lang="de">{level} · {modes[mode].de}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-3" dir="ltr">
              <span role="status" className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 max-w-[125px] text-xs font-bold ${connected ? 'bg-red-50 text-red-700' : 'bg-[#F7F5F0] text-[#626A75]'}`}>
                <span aria-hidden="true" className={`h-2 w-2 rounded-full ${connected?'bg-red-600 motion-safe:animate-pulse':'bg-gray-400'}`}/>
                {connected?'ON AIR':connecting?t.connecting:isFinished?t.finished:t.waiting}
              </span>
              <div className="text-end">
                <p className="text-[10px] font-semibold text-[#806337]">{t.remaining}</p>
                <p role="timer" aria-label={t.remaining} className={`font-mono text-2xl font-bold leading-tight tabular-nums ${connected&&secondsLeft<=60?'text-red-700':'text-[#192B43]'}`}>{formatTime(secondsLeft)}</p>
              </div>
            </div>
          </div>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-[#EEE9DF]" aria-hidden="true"><div className="h-full rounded-full bg-[#B49760]" style={{width:`${secondsLeft/600*100}%`}}/></div>
          <div className="mt-3 flex items-start justify-between gap-3">
            <div className="min-w-0"><p className="text-[10px] font-bold tracking-wide text-[#806337]">{t.topic}</p><h2 lang="de" dir="ltr" className="break-words text-base font-semibold leading-snug sm:text-lg">{topic}</h2></div>
          </div>
          <details className="mt-2 rounded-lg border border-[#E3DED3] bg-[#FBFAF7] px-3 py-2 text-xs">
            <summary className="cursor-pointer font-semibold text-[#806337]">{helpLabels[1]}</summary>
            <ol lang="de" dir="ltr" className="mt-2 list-decimal space-y-1 ps-5 leading-relaxed">{modes[mode].steps.map(step=><li key={step}>{step}</li>)}</ol>
          </details>
          {!isRunning&&!isFinished&&!connecting&&<div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#806337]">{t.voiceTitle}</span>
            {(['male','female'] as const).map(gender=><button key={gender} type="button" aria-pressed={voiceGender===gender} onClick={()=>setVoiceGender(gender)} className={`rounded-lg border px-3 py-2 text-xs font-semibold ${voiceGender===gender?'border-[#192B43] bg-[#192B43] text-white':'border-[#E3DED3] text-[#626A75]'}`}>{gender==='male'?t.maleVoice:t.femaleVoice}</button>)}
          </div>}
          <div className="mt-3 rounded-xl border border-[#E3DED3] bg-[#F7F5F0] p-3">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#806337]"><Mic size={15}/>{t.examiner}<span className="ms-auto text-[10px] font-normal text-[#626A75]">{t.germanOnly}</span></div>
            <div className="max-h-[clamp(120px,27dvh,240px)] min-h-[84px] space-y-2 overflow-y-auto overscroll-contain text-sm" tabIndex={0} aria-label={t.examiner}>
              {live.transcript.length===0?<p className="leading-relaxed text-[#626A75]" lang="de">{t.welcome}<br/>{modes[mode].steps[0]}</p>:live.transcript.map((line,index)=><div key={index} className={`rounded-lg px-3 py-2 ${line.role==='examiner'?'bg-white':'bg-[#E8E3D9]'}`}><span className="me-2 text-[10px] font-bold text-[#806337]">{line.role==='examiner'?'Prüfer':t.you}</span><span lang="de" dir="ltr" className="break-words leading-relaxed">{line.text}</span></div>)}
            </div>
          </div>
          {!isFinished&&!isRunning&&<p className="mt-2 text-xs leading-relaxed text-[#626A75]">{live.error==='mic'?t.micDenied:live.error==='connection'?t.connectionError:connecting?t.connecting:t.audioDetail}</p>}
          {live.diagnostic&&<div role="alert" className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-2 text-xs text-[#65512d]">{diagnosticLabel}<code dir="ltr" className="mt-1 block break-all">{live.diagnostic}</code></div>}
          <div className="mt-3 grid grid-cols-2 gap-2">
            {isRunning?<>
              <button type="button" onClick={()=>live.sendText('Ich brauche Hilfe. Gib mir einen passenden Satzanfang für den aktuellen Schritt.')} disabled={!connected} className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#B49760] px-3 py-2 text-sm font-semibold disabled:opacity-50"><Sparkles size={17}/>{helpLabels[0]}</button>
              <button type="button" onClick={endSession} className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#B91C1C] px-3 py-2 text-sm font-bold text-white hover:bg-red-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"><PhoneOff size={18}/>{t.end}</button>
            </>:isFinished?<Link href="/espace-etudiant/speaking-training" className="col-span-full block rounded-lg bg-[#192B43] px-3 py-3 text-center text-sm font-semibold text-white">{t.back}</Link>:<>
              <button type="button" onClick={startSession} disabled={connecting} className={`${connecting?'':'col-span-full'} flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#192B43] px-3 py-2 text-sm font-semibold text-white disabled:opacity-50`}><Mic size={17}/>{connecting?t.connecting:t.start}</button>
              {connecting&&<button type="button" onClick={()=>live.stop()} className="min-h-11 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700">{cancelLabel}</button>}
            </>}
          </div>
          <p className="mt-2 text-center text-[10px] leading-relaxed text-[#626A75]">{helpLabels[2]}</p>
        </section>
        {isFinished&&finalTranscript!==null&&<SpeakingEvaluation level={level as 'B1'|'B2'} mode={mode} topic={topic} language={language} transcript={finalTranscript}/>}
        <p className="mt-2 text-center text-[10px] text-[#626A75]">{t.notice}</p>
      </div>
    </main>
  )
}
