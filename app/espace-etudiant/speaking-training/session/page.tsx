'use client'
import {studentAcousticEnabled} from '@/lib/exams/student-speaking-policy'
import {saveOpenAnswer,sessionPath,exam,type Attempt} from '@/components/exams/data'
import {supabase} from '@/lib/supabase'
import {serializeSpokenAnswer,composeB1Task,isModularB1} from '@/lib/exams/productive-b1'
import {putSpeakingEvidence} from '@/lib/exams/speaking-audio'


import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import {useCoinWallet} from '@/lib/de-coin/client'
import {CoinQuote} from '@/components/student/de-coin/WalletUI'
import {
  Mic,
  Headphones,
  ArrowLeft,
  ArrowRight,
  PhoneOff,
  Sparkles,
  MessageSquareText,
  ListChecks,
  ArrowDown,
  Pause,
  UserRound,
  Radio,
} from 'lucide-react'
import SpeakingEvaluation from '@/components/student/SpeakingEvaluation'
import {modes,isValidMode,isValidTopic,type SpeakingMode, isValidLevel, speakingSteps, type Level} from '@/lib/speaking/topics'
import { useGeminiLive,type TranscriptLine } from '@/lib/speaking/use-gemini-live'

const translations = {
  en: {
    back: 'Back to topic selection',
    feature: 'AI Sprechen · SPEAKING PRACTICE',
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
    feature: 'AI Sprechen · ENTRAÎNEMENT ORAL',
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
    feature: 'AI Sprechen · SPRECHTRAINING',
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
    feature: 'AI Sprechen · التدريب الشفهي',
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
  const {wallet,failed,refresh}=useCoinWallet()

  const [level, setLevel] = useState('')
  const [topic, setTopic] = useState('')
  const [mode,setMode]=useState<SpeakingMode>('discussion')
  const [returnMode,setReturnMode]=useState<'exam'|'practice'>('practice')
  const [saveState,setSaveState]=useState<'idle'|'saving'|'saved'|'error'>('idle')
  const [examContext,setExamContext]=useState<{attempt:string;question:string}|undefined>()
  const [examTask,setExamTask]=useState('')
  const [examTaskError,setExamTaskError]=useState(false)
  const [audioRequired,setAudioRequired]=useState(false)
  const [audioConsent,setAudioConsent]=useState(false)
  const [consentError,setConsentError]=useState(false)
  const [consentBusy,setConsentBusy]=useState(false)
  const [consentReady,setConsentReady]=useState(false)
  const [recordedAudio,setRecordedAudio]=useState<Blob|null>(null)
  const consentToken=useRef('')
  const [finalTranscript,setFinalTranscript]=useState<TranscriptLine[]|null>(null)
  const [loaded, setLoaded] = useState(false)
  const [isRunning, setIsRunning] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(600)
  const [voiceGender, setVoiceGender] = useState<'male' | 'female'>('male')
  const partnerName = voiceGender === 'female' ? 'Frau Zvenia' : 'Herr Müller'
  const finalReminder = useRef(false)
  const live = useGeminiLive()
  const transcriptRef = useRef<HTMLDivElement>(null)
  const [followLive, setFollowLive] = useState(true)
  const studio = {
    fr: { transcript:'Conversation en direct', follow:'Suivi automatique', pause:'Mettre le défilement en pause', resume:'Reprendre le suivi', empty:'Les paroles de l’IA et les tiennes apparaîtront ici en direct.', ai:'Examinateur IA', latest:'Dernière intervention', steps:'Structure à respecter', topic:'Thème de la séance', ready:'Ton studio est prêt', voice:'Choisis ton partenaire', listening:'En attente de transcription…', live:'Transcription en direct' },
    de: { transcript:'Live-Gespräch', follow:'Automatisch folgen', pause:'Automatisches Scrollen pausieren', resume:'Weiter folgen', empty:'Hier erscheinen deine Worte und die Antworten der KI in Echtzeit.', ai:'KI-Prüfer', latest:'Letzter Beitrag', steps:'Ablauf der Übung', topic:'Thema der Sitzung', ready:'Dein Studio ist bereit', voice:'Wähle deinen Partner', listening:'Warte auf Transkription…', live:'Live-Transkription' },
    en: { transcript:'Live conversation', follow:'Auto-follow', pause:'Pause scrolling', resume:'Resume following', empty:'Your words and the AI’s responses will appear here in real time.', ai:'AI examiner', latest:'Latest turn', steps:'Exercise structure', topic:'Session topic', ready:'Your studio is ready', voice:'Choose your partner', listening:'Waiting for transcription…', live:'Live transcription' },
    ar: { transcript:'المحادثة المباشرة', follow:'متابعة تلقائية', pause:'إيقاف التمرير التلقائي', resume:'استئناف المتابعة', empty:'ستظهر كلماتك وإجابات الذكاء الاصطناعي هنا مباشرة.', ai:'الممتحن الذكي', latest:'آخر مداخلة', steps:'مراحل التدريب', topic:'موضوع الجلسة', ready:'الاستوديو جاهز', voice:'اختر شريكك', listening:'في انتظار النص…', live:'النص المباشر' },
  }[language]

  // Follow streamed changes to the last line as well as newly appended turns.
  // Only scroll the conversation element, never the surrounding page.
  useEffect(() => {
    if (!followLive) return
    const frame = window.requestAnimationFrame(() => {
      const pane = transcriptRef.current
      if (pane) pane.scrollTop = pane.scrollHeight
    })
    return () => window.cancelAnimationFrame(frame)
  }, [live.transcript, followLive, loaded])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const selectedLevel = params.get('level') || ''
    const selectedTopic = params.get('topic') || ''
    const selectedMode=params.get('mode')||'discussion'
    const attempt=params.get('attempt'),question=params.get('question')
    setReturnMode(params.get('returnMode')==='simulation'?'exam':'practice')

    if (
      (isValidLevel(selectedLevel)) &&
      isValidMode(selectedMode) && isValidTopic(selectedLevel,selectedTopic,selectedMode)
    ) {
      setLevel(selectedLevel)
      setTopic(selectedTopic)
      setMode(selectedMode)
    }
    if(attempt&&question&&/^[0-9a-f-]{36}$/i.test(attempt)&&/^[a-z0-9][a-z0-9_-]{0,100}$/i.test(question))setExamContext({attempt,question})

    setLoaded(true)
  }, [])

  useEffect(()=>{
    if(!examContext)return
    let live=true
    setExamTask('');setExamTaskError(false);setAudioRequired(false);setAudioConsent(false);setConsentError(false);consentToken.current=''
    void (async()=>{
      try{
        const {data,error}=await supabase.rpc('de_exam_v8_open_context',{p_attempt:examContext.attempt,p_question:examContext.question})
        if(error||data?.finished||data?.skill!=='sprechen'||typeof data?.prompt!=='string')throw Error('task')
        const state=await exam<Attempt>('read',{attempt:examContext.attempt})
        const part=state.parts.find(p=>p.questions.some(q=>q.id===examContext.question))
        if(state.finished||!part)throw Error('task')
        if(live){setExamTask(composeB1Task(part,data.prompt));setAudioRequired(isModularB1(data.provider,data.level))}
      }catch{if(live)setExamTaskError(true)}
    })()
    return()=>{live=false}
  },[examContext])
  useEffect(() => {
    if (!isRunning) return

    const duration=live.examSettings?.seconds??600
    setSecondsLeft(duration)
    const endAt = Date.now() + duration*1000
    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000))
      setSecondsLeft(left)

      if (left === 0) {
        window.clearInterval(timer)
        setIsRunning(false)
        if(audioRequired&&studentAcousticEnabled())setRecordedAudio(live.takeExamAudio())
        live.stop()
      }
    }, 500)

    return () => window.clearInterval(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning,live.examSettings,audioRequired])

  // DE_V70_IMMERSION: final reminders are managed by the live hook.

  // Obtain the signed consent before the Start click. This preserves the
  // user gesture needed by Safari to unlock AudioContext and the microphone.
  useEffect(()=>{
    let active=true
    consentToken.current='';setConsentReady(false);setConsentError(false)
    if(!audioRequired||!audioConsent||!examContext){setConsentBusy(false);return}
    setConsentBusy(true)
    void (async()=>{
      try{
        const {data}=await supabase.auth.getSession()
        if(!data.session?.access_token)throw Error('auth')
        const response=await fetch('/api/exams/speaking/consent',{method:'POST',
          headers:{Authorization:'Bearer '+data.session.access_token,'Content-Type':'application/json'},
          body:JSON.stringify({...examContext,consent:true}),cache:'no-store'})
        const result=await response.json()
        if(!response.ok||typeof result.consentToken!=='string')throw Error('policy')
        if(active){consentToken.current=result.consentToken;setConsentReady(true)}
      }catch{if(active)setConsentError(true)}
      finally{if(active)setConsentBusy(false)}
    })()
    return()=>{active=false}
  },[audioRequired,audioConsent,examContext])

  const startSession = async () => {
    if(!wallet?.allowed||consentBusy||(audioRequired&&!consentReady))return
    const signedConsent=consentToken.current
    setRecordedAudio(null)
    finalReminder.current = false
    setSecondsLeft(live.examSettings?.seconds??600)
    setSaveState('idle')
    setFinalTranscript(null)
    setFollowLive(true)
    const ok = await live.start({
      level: level as Level,
      topic,
      voiceGender,
      mode,
      expectedCost:wallet.tier==='admin'?0:wallet.cost,
      examContext:examContext?{...examContext,consentToken:signedConsent||undefined}:undefined,
      captureExamAudio:studentAcousticEnabled()&&audioRequired&&Boolean(signedConsent),
    })
    if (ok) setIsRunning(true)
    void refresh()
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
  const examReturn=examContext?sessionPath(examContext.attempt,returnMode,'sprechen'):null
  const saveExamTask=async()=>{
    if(!examContext||!finalTranscript||saveState==='saving'||saveState==='saved')return
    setSaveState('saving')
    try{
      const answer=serializeSpokenAnswer(finalTranscript)
      if(!finalTranscript.some(line=>line.role==='student'&&line.text.trim()))throw Error('empty')
      // Reading first finalizes an expired attempt on the server.
      const state=await exam<Attempt>('read',{attempt:examContext.attempt})
      if(state.finished)throw Error('expired')
      await saveOpenAnswer(examContext.attempt,examContext.question,answer)
      if(studentAcousticEnabled()&&audioRequired&&recordedAudio&&consentToken.current)
        putSpeakingEvidence(examContext.attempt,examContext.question,recordedAudio,consentToken.current)

      setSaveState('saved')
    }catch{setSaveState('error')}
  }
  const examCopy={
   fr:['Retour à l’examen','Enregistrer la tâche','Tâche enregistrée','Enregistrement impossible. Réessayez.','Durée du temps de parole','Simulation B1 · temps adapté à chaque partie'],
   de:['Zurück zur Prüfung','Aufgabe speichern','Aufgabe gespeichert','Speichern fehlgeschlagen. Erneut versuchen.','Sprechzeit','B1-Simulation · Zeit je Prüfungsteil'],
   en:['Return to exam','Save task','Task saved','Could not save. Please retry.','Speaking time','B1 simulation · time per task'],
   ar:['العودة إلى الامتحان','احفظ المهمة','تم حفظ المهمة','تعذر الحفظ. حاول مجددًا.','وقت التحدث','محاكاة B1 · وقت لكل جزء']
  }[language]

  const audioNotice={
    fr:'Votre voix est transmise à Google Gemini pour la simulation et, après remise, pour évaluer la transcription. Aucun enregistrement audio n’est conservé dans Supabase. La correction est indicative. Google peut conserver temporairement des données pour la sécurité. Évitez de prononcer des données personnelles. Je confirme avoir 18 ans ou plus et j’accepte cet envoi.',
    de:'Ihre Stimme wird für die Simulation und nach Abgabe zur Bewertung des Transkripts an Google Gemini übermittelt. In Supabase wird kein Audio gespeichert. Die Bewertung ist eine Schätzung. Google kann Daten vorübergehend zur Sicherheit speichern. Nennen Sie keine persönlichen Daten. Ich bestätige, mindestens 18 Jahre alt zu sein und stimme der Übermittlung zu.',
    en:'Your voice is sent to Google Gemini for the simulation and, after submission, for transcript assessment. No audio is stored in Supabase. The assessment is indicative. Google may temporarily retain data for security. Avoid speaking personal information. I confirm I am 18 or older and consent to this transfer.',
    ar:'يُرسل صوتك إلى Google Gemini للمحاكاة وبعد التسليم لتقييم النص المفرغ. لا تُحفظ التسجيلات الصوتية في Supabase. التقييم تقديري. قد تحتفظ Google بالبيانات مؤقتًا لأغراض الأمان. أؤكد أن عمري 18 عامًا أو أكثر وأوافق على الإرسال.'
  }[language]
  const consentUnavailable={fr:'Simulation vocale indisponible. Les conditions de traitement Google doivent être vérifiées par l’administrateur.',de:'Sprachsimulation nicht verfügbar. Die Google-Datenbedingungen müssen administrativ geprüft werden.',en:'Voice simulation unavailable. An administrator must verify Google’s data-processing terms.',ar:'المحاكاة الصوتية غير متاحة. يجب على المسؤول التحقق من شروط معالجة البيانات لدى Google.'}[language]
  const connected = isRunning && live.status === 'live'
  const connecting = live.status === 'connecting'
  const cancelLabel = {fr:'Annuler',de:'Abbrechen',en:'Cancel',ar:'إلغاء'}[language]
  const endSession = () => { if(audioRequired&&studentAcousticEnabled())setRecordedAudio(live.takeExamAudio()); live.stop(); setIsRunning(false); setSecondsLeft(0) }
  const diagnosticLabel = live.diagnostic === 'COIN_LOW' ? {fr:'Solde DE Coin insuffisant.',de:'Nicht genügend DE Coin.',en:'Insufficient DE Coin.',ar:'رصيد DE Coin غير كافٍ.'}[language] : live.diagnostic === 'COIN_PRICE' ? {fr:'Tarif modifié. Vérifiez le nouveau prix.',de:'Preis geändert. Bitte prüfe den neuen Preis.',en:'Price changed. Check the new price.',ar:'تغير السعر. تحقق من السعر الجديد.'}[language] : live.diagnostic === 'MISSING_GEMINI_KEY' ? {fr:'Clé GEMINI_API_KEY absente sur le serveur.',de:'GEMINI_API_KEY fehlt auf dem Server.',en:'GEMINI_API_KEY is missing on the server.',ar:'مفتاح Gemini غير موجود على الخادم.'}[language] : live.diagnostic === 'AUTH_SESSION' ? {fr:'Reconnectez-vous à votre compte.',de:'Bitte erneut anmelden.',en:'Please sign in again.',ar:'يرجى تسجيل الدخول من جديد.'}[language] : live.diagnostic === 'GEMINI_QUOTA' ? {fr:'Quota Gemini atteint.',de:'Gemini-Kontingent erreicht.',en:'Gemini quota reached.',ar:'تم بلوغ حصة Gemini.'}[language] : t.connectionError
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

  // DE_SPEAKING_STUDIO_V55 — full-width, responsive studio, live transcript follow.
  return (
    <main dir={isRTL ? 'rtl' : 'ltr'} className="w-full min-w-0 bg-[#F7F5F0] px-2 py-3 text-[#172B4D] sm:px-4 sm:py-4 lg:px-5">
      <div className="mx-auto w-full min-w-0">
        <Link href={examReturn||"/espace-etudiant/speaking-training"} className="mb-3 inline-flex items-center gap-2 text-xs font-semibold text-[#806337] hover:underline">
          {isRTL ? <ArrowRight size={16}/> : <ArrowLeft size={16}/>}{examContext?examCopy[0]:t.back}
        </Link>
        <section className="overflow-hidden rounded-[24px] border border-[#E1DCD0] bg-white shadow-[0_12px_36px_rgba(23,43,77,0.08)]" aria-label={t.title}>
          <header className="bg-[#172B4D] px-4 py-4 text-white sm:px-6 sm:py-5">
            <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-[#D6B56D]/45 bg-white/5 text-[#D6B56D]"><Headphones size={25}/></span>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#D6B56D]">Deutsch Erfolg · Speaking Studio</p>
                  <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">AI Sprechen</h1>
                  <p className="mt-0.5 text-xs text-white/75" lang="de">{level} · {modes[mode].de}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 sm:gap-6" dir="ltr">
                <span role="status" className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${connected?'border-red-400/40 bg-red-950 text-red-200':'border-white/20 bg-white/10 text-white/85'}`}>
                  <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${connected?'bg-red-400 motion-safe:animate-pulse':'bg-white/50'}`}/>
                  {connected?'ON AIR':connecting?t.connecting:isFinished?t.finished:t.waiting}
                </span>
                <div className="text-end">
                  <p className="text-[10px] font-bold tracking-wide text-[#D6B56D]">{t.remaining}</p>
                  <p role="timer" aria-label={t.remaining} className={`font-mono text-3xl font-semibold leading-none tabular-nums sm:text-4xl ${connected&&secondsLeft<=60?'text-red-300':'text-white'}`}>{formatTime(secondsLeft)}</p>
                </div>
              </div>
            </div>
            <div className="mt-4 h-1 overflow-hidden rounded-full bg-white/15" aria-hidden="true"><div className="h-full rounded-full bg-[#D6B56D] transition-[width] duration-500" style={{width:`${secondsLeft/(live.examSettings?.seconds??600)*100}%`}}/></div>
          </header>
          <div className="grid min-w-0 grid-cols-1 lg:grid-cols-[minmax(210px,0.8fr)_minmax(0,2.2fr)] xl:grid-cols-[minmax(245px,0.8fr)_minmax(0,2.6fr)]">
            <aside className="min-w-0 border-b border-[#E1DCD0] bg-[#FCFAF5] p-4 sm:p-5 lg:border-b-0 lg:border-e lg:border-[#E1DCD0]">
              <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#806337]">{studio.topic}</p>
              <h2 lang="de" dir="ltr" className="mt-2 break-words text-lg font-semibold leading-snug sm:text-xl">{examContext?(examTask||"…"):topic}</h2>{examTaskError&&<p role="alert" className="mt-2 text-sm text-red-700">{examCopy[3]}</p>}
              <div className="mt-3 flex flex-wrap gap-2"><span className="rounded-md border border-[#D6B56D]/60 bg-white px-2 py-1 text-xs font-bold">{level}</span><span lang="de" className="rounded-md bg-[#EEE8DA] px-2 py-1 text-xs font-semibold text-[#6E552E]">{modes[mode].de}</span></div>
              {!examContext&&<details className="mt-4 rounded-xl border border-[#E1DCD0] bg-white px-3 py-3">
                <summary className="cursor-pointer text-sm font-semibold text-[#172B4D]"><ListChecks size={17} className="me-2 inline text-[#927744]"/>{studio.steps}</summary>
                <ol lang="de" dir="ltr" className="mt-3 space-y-2.5">{speakingSteps(level as Level,mode).map((step,index)=><li key={step} className="flex items-start gap-2 text-xs leading-relaxed text-[#35445B]"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#F1EADB] text-[11px] font-bold text-[#806337]">{index+1}</span><span className="pt-1">{step}</span></li>)}</ol>
              </details>}
              {!isRunning&&!isFinished&&!connecting&&<div className="mt-4"><p className="mb-2 text-xs font-semibold text-[#806337]">{studio.voice}</p><div className="grid grid-cols-2 gap-2 lg:grid-cols-1 xl:grid-cols-2">{(['male','female'] as const).map(gender=><button key={gender} type="button" aria-pressed={voiceGender===gender} onClick={()=>setVoiceGender(gender)} className={`rounded-lg border px-2.5 py-2.5 text-xs font-semibold ${voiceGender===gender?'border-[#172B4D] bg-[#172B4D] text-white':'border-[#E1DCD0] bg-white text-[#35445B]'}`}>{gender==='male'?'Herr Müller':'Frau Zvenia'}</button>)}</div></div>}
              <p className="mt-4 text-xs leading-relaxed text-[#596577]">{t.germanOnly}</p>
            </aside>
            <div className="flex min-w-0 flex-col p-3 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E9E5DB] pb-3">
                <div className="flex items-center gap-2.5"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#F1EADB] text-[#927744]"><MessageSquareText size={19}/></span><div><h2 className="text-sm font-bold sm:text-base">{studio.transcript}</h2><p className="text-[11px] text-[#596577]">{connected?studio.live:studio.ready}</p></div></div>
                <button type="button" onClick={()=>setFollowLive(v=>!v)} aria-pressed={followLive} title={followLive?studio.pause:studio.resume} className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${followLive?'border-[#D6B56D]/70 bg-[#FBF7EC] text-[#755A2D]':'border-[#E1DCD0] bg-white text-[#596577]'}`}>{followLive?<Pause size={13}/>:<ArrowDown size={13}/>} {followLive?studio.follow:studio.resume}</button>
              </div>
              <div ref={transcriptRef} tabIndex={0} role="region" aria-label={studio.transcript} className="mt-3 h-[clamp(240px,45dvh,620px)] min-h-0 w-full space-y-4 overflow-y-auto overscroll-contain rounded-2xl border border-[#E9E5DB] bg-[#F8F7F3] p-3 outline-none focus-visible:ring-2 focus-visible:ring-[#D6B56D] sm:p-5 lg:h-[clamp(320px,50dvh,680px)]" style={{scrollbarGutter:'stable'}}>
                {examContext&&(live.examSettings?.mode==='exam'||(!live.examSettings&&returnMode==='exam'))?<p className="p-4 text-sm text-[#596577]">{examCopy[5]}</p>:live.transcript.length===0?<div className="flex h-full min-h-[160px] flex-col items-center justify-center gap-3 text-center"><span className="grid h-16 w-16 place-items-center rounded-full border border-[#E6D9BA] bg-white text-[#927744]"><Mic size={28}/></span><p className="text-base font-semibold">{connected?studio.listening:studio.ready}</p><p className="max-w-xs text-sm leading-relaxed text-[#596577]">{studio.empty}</p></div>:live.transcript.map((line,index)=>{
                  const ai=line.role==='examiner', latest=index===live.transcript.length-1
                  return <article key={index} className={`flex w-full items-start gap-2.5 sm:gap-3 ${ai?'':'flex-row-reverse'}`}>
                    <span className={`mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-xl sm:h-10 sm:w-10 ${ai?'bg-[#172B4D] text-[#D6B56D]':'border border-[#E2D7BE] bg-[#F0E7D4] text-[#806337]'}`} aria-hidden="true">{ai?<Sparkles size={19}/>:<UserRound size={19}/>}</span>
                    <div className={`min-w-0 max-w-[92%] flex-1 sm:max-w-[88%] ${ai?'':'text-end'}`}>
                      <div className={`mb-1.5 flex flex-wrap items-center gap-2 ${ai?'':'justify-end'}`}><span className="text-xs font-bold text-[#172B4D]">{ai?partnerName:t.you}</span>{latest&&connected&&<span className="rounded-full bg-[#EEE8DA] px-2 py-0.5 text-[10px] font-semibold text-[#755A2D]">{studio.latest}</span>}</div>
                      <div lang="de" dir="ltr" className={`whitespace-pre-wrap break-words rounded-2xl border px-4 py-3 text-left text-base leading-[1.7] sm:px-5 sm:py-4 sm:text-[17px] ${ai?'rounded-ss-sm border-[#E2DCD0] bg-white text-[#172B4D]':'rounded-se-sm border-[#DFD5C0] bg-[#F1EBDD] text-[#172B4D]'} ${latest?'ring-1 ring-[#D6B56D]/60':''}`} style={{overflowWrap:'anywhere'}}>{line.text}</div>
                    </div>
                  </article>
                })}
              </div>
              {!isFinished&&!isRunning&&<p className="mt-3 text-xs leading-relaxed text-[#596577]">{live.error==='mic'?t.micDenied:live.error==='connection'?t.connectionError:connecting?t.connecting:t.audioDetail}</p>}
              {live.diagnostic&&<div role="alert" className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-2 text-xs text-[#65512d]">{diagnosticLabel}<code dir="ltr" className="mt-1 block break-all">{live.diagnostic}</code></div>}
            </div>
          </div>
          {audioRequired&&!isRunning&&!isFinished&&<div className="px-3 pb-3 sm:px-5">
            <label className="flex items-start gap-3 rounded-xl border border-[#D6B56D] bg-[#FCFAF5] p-3 text-sm text-[#172B4D]">
              <input type="checkbox" checked={audioConsent} onChange={e=>{setAudioConsent(e.target.checked);setConsentError(false)}} className="mt-1 h-4 w-4 shrink-0 accent-[#927744]"/>
              <span>{audioNotice}</span>
            </label>
            {consentError&&<p role="alert" className="mt-2 text-sm text-red-700">{consentUnavailable}</p>}
          </div>}
          {!isRunning&&!isFinished&&<div className="px-3 pb-3 sm:px-5"><CoinQuote wallet={wallet} failed={failed} refresh={refresh} confirm/></div>}
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E1DCD0] bg-white px-3 py-3 sm:px-5">
            <div className="flex min-w-0 flex-1 items-center gap-2 text-xs leading-relaxed text-[#596577]"><Radio size={18} className="shrink-0 text-[#927744]"/>{helpLabels[2]}</div>
            <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
              {isRunning?<>
                {!examContext&&<button type="button" onClick={()=>live.sendText(`Ich brauche Hilfe. Verbleibende Zeit: ${secondsLeft} Sekunden. Erinnere mich an den aktuellen Schritt und gib mir einen passenden Satzanfang zum Thema.`)} disabled={!connected} className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#D6B56D] bg-[#FCFAF5] px-4 py-2 text-sm font-semibold text-[#755A2D] disabled:opacity-50"><Sparkles size={18}/>{helpLabels[0]}</button>}
                <button type="button" onClick={endSession} className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#B91C1C] px-4 py-2 text-sm font-bold text-white hover:bg-red-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"><PhoneOff size={18}/>{t.end}</button>
              </>:isFinished?(examContext?<div className="col-span-full flex flex-wrap gap-3"><button type="button" disabled={saveState==='saving'||saveState==='saved'||!finalTranscript} onClick={()=>void saveExamTask()} className="rounded-xl bg-[#172B4D] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">{saveState==='saved'?examCopy[2]:examCopy[1]}</button>{saveState==='saved'&&examReturn&&<Link href={examReturn} className="rounded-xl border border-[#B49760] px-5 py-3 text-sm">{examCopy[0]}</Link>}{saveState==='error'&&<p role="alert">{examCopy[3]}</p>}{studentAcousticEnabled()&&audioRequired&&!recordedAudio&&<p role="alert" className="text-sm text-red-700">{consentUnavailable}</p>}</div>:<Link href="/espace-etudiant/speaking-training" className="col-span-full rounded-xl bg-[#172B4D] px-5 py-3 text-center text-sm font-semibold text-white">{t.back}</Link>):<>
                <button type="button" onClick={startSession} disabled={connecting||consentBusy||!wallet?.allowed||Boolean(examContext&&!examTask)||(audioRequired&&!consentReady)} className={`${connecting?'':'col-span-full'} flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-5 py-2 text-sm font-semibold text-white disabled:opacity-50`}><Mic size={18}/>{connecting?t.connecting:t.start}</button>
                {connecting&&<button type="button" onClick={()=>live.stop()} className="min-h-12 rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-700">{cancelLabel}</button>}
              </>}
            </div>
          </footer>
        </section>
        {isFinished&&!examContext&&finalTranscript!==null&&<SpeakingEvaluation level={level as Level} mode={mode} topic={topic} language={language} transcript={finalTranscript} rewardEvidence={live.getRewardEvidence()} examContext={examContext}/>}
        <p className="mt-3 text-center text-[11px] text-[#596577]">{t.notice}</p>
      </div>
    </main>
  )
}

// DE_SPEAKING_V71

// DE_SPEAKING_XP_V72
