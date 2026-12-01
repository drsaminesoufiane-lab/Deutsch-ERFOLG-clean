'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import {
  Mic,
  Clock,
  Headphones,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Volume2,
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
    end: 'End Session',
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
    end: 'Terminer la session',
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
    end: 'Sitzung beenden',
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
    end: 'إنهاء الجلسة',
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
      const left = Math.max(0, Math.round((endAt - Date.now()) / 1000))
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

  return (
    <main
      dir={isRTL ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#F7F5F0] px-5 py-10 text-[#192B43]"
    >
      <div className="mx-auto max-w-5xl">

        <Link
          href="/espace-etudiant/speaking-training"
          className="mb-8 inline-flex items-center gap-2 text-sm text-[#806337]"
        >
          {isRTL ? <ArrowRight size={17} /> : <ArrowLeft size={17} />}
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

          <p className="mt-3 text-sm text-[#626A75]">
            {t.subtitle}
          </p>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#E3DED3] bg-white p-5">
            <p className="text-xs font-bold tracking-wider text-[#806337]">
              {t.level}
            </p>
            <p className="mt-2 font-serif text-3xl">{level}</p>
          </div>

          <div className="rounded-xl border border-[#E3DED3] bg-white p-5">
            <p className="text-xs font-bold tracking-wider text-[#806337]">
              {t.duration}
            </p>
            <div className="mt-2 flex items-center gap-2">
              <Clock size={21} />
              <p className="text-xl font-semibold">{t.minutes}</p>
            </div>
          </div>

          <div className="rounded-xl border border-[#E3DED3] bg-white p-5">
            <p className="text-xs font-bold tracking-wider text-[#806337]">
              {t.remaining}
            </p>
            <p className="mt-2 font-mono text-3xl font-bold tabular-nums">
              {formatTime(secondsLeft)}
            </p>
          </div>
        </div>
    <div className="mb-6 rounded-xl border border-[#E3DED3] bg-white p-6">
  <p className="mb-4 text-xs font-bold tracking-wider text-[#806337]">
    {t.voiceTitle}
  </p>

        <div className="grid grid-cols-2 gap-3">
            <button
            type="button"
            onClick={() => setVoiceGender('male')}
            disabled={isRunning}
            className={`rounded-lg border p-4 text-sm font-semibold transition ${
                voiceGender === 'male'
                ? 'border-[#192B43] bg-[#192B43] text-white'
                : 'border-[#E3DED3] text-[#626A75] hover:bg-[#F7F5F0]'
            }`}
            >
            {t.maleVoice}
            {voiceGender === 'male' && (
                <CheckCircle2 size={17} className="mx-auto mt-2 text-white" />
            )}
            </button>

            <button
            type="button"
            onClick={() => setVoiceGender('female')}
            disabled={isRunning}
            className={`rounded-lg border p-4 text-sm font-semibold transition ${
                voiceGender === 'female'
                ? 'border-[#192B43] bg-[#192B43] text-white'
                : 'border-[#E3DED3] text-[#626A75] hover:bg-[#F7F5F0]'
            }`}
            >
            {t.femaleVoice}
            {voiceGender === 'female' && (
                <CheckCircle2 size={17} className="mx-auto mt-2 text-white" />
            )}
            </button>
        </div>
        </div>
        <div className="mb-6 rounded-xl border border-[#E3DED3] bg-white p-6">
          <p className="mb-3 text-xs font-bold tracking-wider text-[#806337]">
            {t.topic}
          </p>
          <h2 className="font-serif text-2xl leading-relaxed">
            {topic}
          </h2>
          <p className="mt-3 font-semibold" lang="de">{modes[mode].de}</p><p className="mt-3 text-xs text-[#806337]">{helpLabels[1]}</p><ol className="mt-2 list-decimal space-y-1 ps-5 text-sm" lang="de">{modes[mode].steps.map(step=><li key={step}>{step}</li>)}</ol>
        </div>

        <div className="grid gap-6 md:grid-cols-[1fr_300px]">

          <section className="rounded-xl border border-[#E3DED3] bg-white p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#192B43] text-[#E3CB96]">
                <Headphones size={27} />
              </div>

              <div>
                <h2 className="font-serif text-xl">{t.examiner}</h2>
                <p className="mt-1 text-sm text-[#626A75]">
                  {t.examinerRole}
                </p>
              </div>
            </div>

            <div className="mt-8 rounded-lg bg-[#F7F5F0] p-5">
              <div className="mb-3 flex items-center gap-2 text-xs font-bold text-[#806337]">
                <Volume2 size={16} />
                EXAMINER
              </div>

              {live.transcript.length === 0 ? (
                <>
                  <p className="text-lg font-medium leading-relaxed">{t.welcome}</p>
                  <p className="mt-3 text-sm leading-6 text-[#626A75]">{modes[mode].de} · {modes[mode].steps[0]}</p>
                </>
              ) : (
                <div className="max-h-72 space-y-3 overflow-y-auto">
                  {live.transcript.map((line, index) => (
                    <p
                      key={index}
                      className={
                        line.role === 'examiner'
                          ? 'text-base font-medium leading-relaxed'
                          : 'text-sm leading-relaxed text-[#626A75]'
                      }
                    >
                      <span className="me-2 text-xs font-bold text-[#806337]">
                        {line.role === 'examiner' ? 'Prüfer' : t.you}
                      </span>
                      {line.text}
                    </p>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center gap-2 text-sm text-[#626A75]">
              <ShieldCheck size={18} className="shrink-0 text-[#806337]" />
              {t.germanOnly}
            </div><p className="mt-2 text-xs text-[#626A75]">{helpLabels[2]}</p>{isRunning&&<button className="mt-4 rounded-lg border border-[#B49760] px-4 py-2 text-sm font-semibold" onClick={()=>live.sendText('Ich brauche Hilfe. Gib mir einen passenden Satzanfang für den aktuellen Schritt.')}>{helpLabels[0]}</button>}

            <div className="mt-8 rounded-lg border border-dashed border-[#D7C9AA] bg-[#FBFAF7] p-5 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E3CB96]/30">
                <Mic size={25} className="text-[#806337]" />
              </div>

              <h3 className="mt-3 font-semibold">{t.audioTitle}</h3>
              <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-[#626A75]">
                {live.error === 'mic'
                  ? t.micDenied
                  : live.error === 'connection'
                    ? t.connectionError
                    : live.status === 'connecting'
                      ? t.connecting
                      : t.audioDetail}
              </p>
            </div>
          </section>

          <aside className="flex flex-col rounded-xl border border-[#E3DED3] bg-white p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold tracking-wider text-[#806337]">
                SESSION STATUS
              </span>

              <span className={`h-2.5 w-2.5 rounded-full ${
                isFinished
                  ? 'bg-gray-400'
                  : isRunning
                    ? 'bg-green-500'
                    : 'bg-[#B49760]'
              }`} />
            </div>

            <h3 className="mt-5 font-serif text-2xl">
              {isFinished
                ? t.finished
                : isRunning
                  ? t.active
                  : t.waiting}
            </h3>

            <p className="mt-3 text-sm leading-6 text-[#626A75]">
              {isFinished ? t.completed : t.readyDetail}
            </p>

            <div className="mt-8 flex-1">
              {!isRunning && !isFinished && (
                <div className="rounded-lg bg-[#F7F5F0] p-4">
                  <CheckCircle2 size={22} className="text-[#806337]" />
                  <p className="mt-3 text-sm font-semibold">{t.ready}</p>
                </div>
              )}

              {isRunning && (
                <div className="rounded-lg bg-[#F7F5F0] p-4 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#192B43] text-white">
                    <Mic size={22} />
                  </div>
                  <p className="mt-3 text-sm font-semibold">{t.active}</p>
                </div>
              )}
            </div>

            {!isRunning && !isFinished && (
              <button
                onClick={startSession}
                disabled={live.status === 'connecting'}
                className="mt-8 w-full rounded-md bg-[#192B43] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#263F60] disabled:opacity-50"
              >
                {live.status === 'connecting' ? t.connecting : t.start}
              </button>
            )}

            {isRunning && (
              <button
                onClick={() => {
                  live.stop()
                  setIsRunning(false)
                  setSecondsLeft(0)
                }}
                className="mt-8 flex w-full items-center justify-center gap-2 rounded-md border border-[#E3DED3] px-4 py-3.5 text-sm font-semibold text-[#192B43] transition hover:bg-[#F7F5F0]"
              >
                <PhoneOff size={17} />
                {t.end}
              </button>
            )}

            {isFinished && (
              <Link
                href="/espace-etudiant/speaking-training"
                className="mt-8 block w-full rounded-md bg-[#192B43] px-4 py-3.5 text-center text-sm font-semibold text-white"
              >
                {t.back}
              </Link>
            )}
          </aside>
        </div>

        {isFinished&&finalTranscript!==null&&<SpeakingEvaluation level={level as 'B1'|'B2'} mode={mode} topic={topic} language={language} transcript={finalTranscript}/>}
        <p className="mt-6 text-center text-xs leading-6 text-[#626A75]">
          {t.notice}
        </p>
      </div>
    </main>
  )
}