'use client'
import {useEffect,useState} from 'react'
import AssessmentChart from './AssessmentChart'
import {supabase} from '@/lib/supabase'
type Lang='fr'|'de'|'en'|'ar'
type Attempt={finished_at:string;score:number;correct:number}
type Summary={completed:number;best:number|null;average:number|null;recent:Attempt[];used_today:number}
const labels={
 fr:{title:'Mes évaluations',completed:'Tests terminés',best:'Meilleur score',average:'Moyenne',recent:'20 derniers résultats',date:'Date',score:'Score',correct:'Bonnes réponses',empty:'Aucun test terminé.',loading:'Chargement…',error:'Historique indisponible.',retry:'Réessayer',quota:'Nouvelles sessions utilisées aujourd’hui (Maroc)'},
 de:{title:'Meine Lerntests',completed:'Abgeschlossene Tests',best:'Bestes Ergebnis',average:'Durchschnitt',recent:'Letzte 20 Ergebnisse',date:'Datum',score:'Punkte',correct:'Richtige Antworten',empty:'Noch keine abgeschlossenen Tests.',loading:'Laden…',error:'Verlauf nicht verfügbar.',retry:'Erneut versuchen',quota:'Heute gestartete Tests (Marokko)'},
 en:{title:'My assessments',completed:'Completed tests',best:'Best score',average:'Average',recent:'Last 20 results',date:'Date',score:'Score',correct:'Correct answers',empty:'No completed tests.',loading:'Loading…',error:'History unavailable.',retry:'Retry',quota:'New sessions used today (Morocco)'},
 ar:{title:'اختباراتي',completed:'الاختبارات المكتملة',best:'أفضل نتيجة',average:'المعدل',recent:'آخر 20 نتيجة',date:'التاريخ',score:'النتيجة',correct:'الإجابات الصحيحة',empty:'لا توجد اختبارات مكتملة.',loading:'جارٍ التحميل…',error:'السجل غير متاح.',retry:'إعادة المحاولة',quota:'الجلسات الجديدة المستخدمة اليوم (المغرب)'}
} as const
export default function AssessmentHistory({uid,lang,revision}:{uid:string;lang:Lang;revision:number}){
 const t=labels[lang];const [data,setData]=useState<Summary|null>(null),[failed,setFailed]=useState(false),[retry,setRetry]=useState(0)
 useEffect(()=>{let live=true;setFailed(false);setData(null);void (async()=>{try{const r=await supabase.rpc('grundlagen_assessment_history',{p_expected_user:uid});if(r.error||!r.data||!Array.isArray(r.data.recent))throw Error('history');if(live)setData(r.data as Summary)}catch{if(live)setFailed(true)}})();return()=>{live=false}},[uid,revision,retry])
 return <section className="dg-panel dga-history"><h2>{t.title}</h2>{failed?<p role="alert">{t.error} <button type="button" className="dg-primary" onClick={()=>setRetry(n=>n+1)}>{t.retry}</button></p>:!data?<p role="status">{t.loading}</p>:<><p>{t.quota}: <strong>{data.used_today}/3</strong></p><div className="dga-stats">{[[t.completed,String(data.completed)],[t.best,data.best===null?'—':`${data.best}/100`],[t.average,data.average===null?'—':`${data.average}/100`]].map(([name,value])=><div key={name}><span>{name}</span><strong>{value}</strong></div>)}</div>{data.recent.length===0?<p>{t.empty}</p>:<><AssessmentChart scores={data.recent.slice().reverse().map(a=>a.score)} lang={lang}/><h3>{t.recent}</h3><div className="dga-table"><table><thead><tr><th scope="col">{t.date}</th><th scope="col">{t.score}</th><th scope="col">{t.correct}</th></tr></thead><tbody>{data.recent.map((a,i)=><tr key={`${a.finished_at}-${i}`}><td>{new Date(a.finished_at).toLocaleString(lang,{timeZone:'Africa/Casablanca',dateStyle:'short',timeStyle:'short'})}</td><td>{a.score}/100</td><td>{a.correct}/12</td></tr>)}</tbody></table></div></>}</>}</section>
}
