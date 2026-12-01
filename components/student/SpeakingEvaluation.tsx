'use client'
import {useEffect,useState} from 'react'
import {supabase} from '@/lib/supabase'
import type {SpeakingMode,Level} from '@/lib/speaking/topics'
import type {TranscriptLine} from '@/lib/speaking/use-gemini-live'
type Lang='fr'|'de'|'en'|'ar'
type Report={score:number;criteria:Record<string,number>;summary:string;strengths:string[];errors:{original:string;corrected:string;category:string;explanation:string}[];nextSteps:string[]}
const labels={
 fr:['Bilan Sprechen','Analyse de votre conversation…','Bilan indisponible.','Réessayer','Pas assez de paroles pour une note fiable.','Réalisation de la tâche','Grammaire','Vocabulaire','Cohérence','Interaction','Points forts','Erreurs et corrections','À travailler','Note pédagogique basée sur la transcription. La prononciation et l’intonation ne sont pas mesurées.','Aucune erreur confirmée dans la transcription analysée.'],
 de:['Sprechen-Auswertung','Dein Gespräch wird ausgewertet…','Auswertung nicht verfügbar.','Erneut versuchen','Zu wenig gesprochener Text für eine zuverlässige Note.','Aufgabenerfüllung','Grammatik','Wortschatz','Zusammenhang','Interaktion','Stärken','Fehler und Korrekturen','Weiter üben','Pädagogische Bewertung anhand der Transkription. Aussprache und Intonation werden nicht gemessen.','Keine bestätigten Fehler in der ausgewerteten Transkription.'],
 en:['Speaking feedback','Analyzing your conversation…','Feedback unavailable.','Retry','Not enough speech for a reliable score.','Task completion','Grammar','Vocabulary','Coherence','Interaction','Strengths','Errors and corrections','Next steps','Training score based on the transcript. Pronunciation and intonation are not measured.','No confirmed errors in the analyzed transcript.'],
 ar:['تقييم المحادثة','جارٍ تحليل محادثتك…','التقييم غير متاح.','أعد المحاولة','الكلام غير كافٍ لمنح علامة موثوقة.','إنجاز المهمة','القواعد','المفردات','الترابط','التفاعل','نقاط القوة','الأخطاء والتصحيحات','ما يجب التدرب عليه','تقييم تدريبي يعتمد على النص المفرغ؛ لا يقيس النطق والتنغيم.','لا توجد أخطاء مؤكدة في النص المحلل.']
} as const
export default function SpeakingEvaluation({level,mode,topic,language,transcript}:{level:Level;mode:SpeakingMode;topic:string;language:Lang;transcript:TranscriptLine[]}){
 const t=labels[language], [report,setReport]=useState<Report|null>(null),[error,setError]=useState(''),[attempt,setAttempt]=useState(0)
 useEffect(()=>{let active=true;const controller=new AbortController();setError('');setReport(null)
  async function run(){try{const {data}=await supabase.auth.getSession();if(!data.session?.access_token)throw Error('auth');const response=await fetch('/api/speaking/evaluate',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${data.session.access_token}`},body:JSON.stringify({level,mode,topic,language,transcript}),signal:controller.signal});const result=await response.json();if(!active)return;if(!response.ok){setError(result.error==='insufficient'?'insufficient':'error');return}setReport(result)}catch{if(active)setError('error')}}
  void run();return()=>{active=false;controller.abort()}
 },[attempt,level,mode,topic,language,transcript])
 const keys=['task','grammar','vocabulary','coherence','interaction']
 return <section className="mt-6 rounded-xl border border-[#E3DED3] bg-white p-5 sm:p-6" aria-live="polite"><h2 className="font-serif text-2xl">{t[0]}</h2><p className="mt-2 text-xs leading-5 text-[#626A75]">{t[13]}</p>
 {!report&&!error&&<p className="mt-4 text-sm">{t[1]}</p>}{error&&<div className="mt-4"><p>{error==='insufficient'?t[4]:t[2]}</p>{error!=='insufficient'&&<button onClick={()=>setAttempt(a=>a+1)} className="mt-3 rounded-lg border border-[#B49760] px-4 py-2">{t[3]}</button>}</div>}
 {report&&<><div className="mt-4 rounded-xl bg-[#F7F5F0] p-4"><strong className="font-serif text-4xl">{report.score}<span className="text-xl text-[#806337]"> / 10</span></strong><p className="mt-2 whitespace-pre-wrap text-sm">{report.summary}</p></div><div className="mt-4 space-y-3">{keys.map((key,i)=><div key={key}><div className="flex justify-between text-sm"><span>{t[5+i]}</span><strong>{report.criteria[key]} / 2</strong></div><div className="mt-1 h-2 overflow-hidden rounded-full bg-[#E3DED3]"><div className="h-full rounded-full bg-[#B49760]" style={{width:(report.criteria[key]*50)+'%'}}/></div></div>)}</div>
 <h3 className="mt-5 font-semibold">{t[10]}</h3><ul className="mt-2 list-disc ps-5 text-sm">{report.strengths.map((x,i)=><li key={i}>{x}</li>)}</ul><h3 className="mt-5 font-semibold">{t[11]}</h3>{!report.errors.length&&<p className="mt-2 text-sm">{t[14]}</p>}{report.errors.map((e,i)=><article className="mt-3 rounded-lg border border-[#E3DED3] p-3 text-sm" key={i}><p lang="de" dir="ltr" className="text-red-700">{e.original}</p><p lang="de" dir="ltr" className="mt-1 font-semibold text-green-800">{e.corrected}</p><p className="mt-2 text-[#626A75]">{e.explanation}</p></article>)}<h3 className="mt-5 font-semibold">{t[12]}</h3><ul className="mt-2 list-disc ps-5 text-sm">{report.nextSteps.map((x,i)=><li key={i}>{x}</li>)}</ul></>}
 </section>
}
