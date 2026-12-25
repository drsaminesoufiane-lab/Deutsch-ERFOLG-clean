'use client'
import {assess,scoreProfile,receptivePoints,osdB2ListeningPoints} from '@/lib/exam-center/scoring'
import {names,score,questionKey,isCorrect,type Content,type Language,type Session,type Skill} from '@/lib/exam-center/engine'
import s from './center.module.css'
const labels={
 estimate:['Autoévaluation indicative','Indikative Selbsteinschätzung','Indicative self-assessment','تقييم ذاتي استرشادي'],
 pending:['À évaluer','Noch zu bewerten','Pending assessment','بانتظار التقييم'],
 notice:['Estimation pédagogique locale. Les points suivent le barème pédagogique du module et ne constituent pas une note officielle.','Lokale pädagogische Schätzung. Geschlossene Aufgaben werden nach dem Modulraster bewertet. Keine offizielle Note.','Local educational estimate. Closed questions use the module scoring grid and do not constitute an official grade.','تقدير تعليمي محلي. تُحسب نقاط الأسئلة المغلقة وفق سلم الوحدة ولا تمثل درجة رسمية.'],
 total:['Bilan indicatif','Indikative Bilanz','Indicative result','النتيجة التقديرية'],
 pass:['Seuils atteints','Schwellen erreicht','Thresholds met','تم بلوغ الحدود'],
 fail:['Seuils non atteints','Schwellen nicht erreicht','Thresholds not met','لم يتم بلوغ الحدود'],
 incomplete:['Bilan incomplet','Bilanz unvollständig','Incomplete result','النتيجة غير مكتملة'],
} satisfies Record<string,string[]>
export function PreviewResults({session,catalog,skills,lang,onEstimate}:{session:Session;catalog:Partial<Record<Skill,Content>>;skills:Skill[];lang:Language;onEstimate:(skill:Skill,value:number|undefined)=>void}){
 const i={fr:0,de:1,en:2,ar:3}[lang],profile=scoreProfile(session.provider,session.level)
 const points:Partial<Record<Skill,number>>={}
 const rows=skills.map(skill=>{
  const max=profile.maximum[skill]??100,qs=catalog[skill]?.parts.flatMap(p=>p.questions)??[],result=score(qs,session.answers,skill)
  const open=skill==='schreiben'||skill==='sprechen'
  const parts=catalog[skill]?.parts??[]
  const totals=parts.map(p=>p.questions.filter(q=>q.answer!==undefined).length)
  const correct=parts.map(p=>p.questions.filter(q=>isCorrect(q,session.answers[questionKey(skill,q.id)])).length)
  const value=open?session.estimates?.[skill]:session.provider==='oesd'&&session.level==='b2'&&skill==='hoeren'?osdB2ListeningPoints(parts.map(p=>p.questions),session.answers):receptivePoints(session.provider,session.level,skill,correct,totals)
  if(value!==undefined)points[skill]=value
  return {skill,max,result,open,value}
 })
 const overall=session.scope==='all'?assess(session.provider,session.level,points):null
 return <><p>{labels.notice[i]}</p>{rows.map(({skill,max,result,open,value})=><div className={s.resultRow} key={skill}>
  <div><b>{names[skill]}</b>{!open&&<small> · {result.correct}/{result.total}</small>}</div>
  {open?<label>{labels.estimate[i]} <input type="number" min={0} max={max} step="0.5" value={value??''} placeholder={'/ '+max} onChange={e=>{const n=e.target.value===''?undefined:Number(e.target.value);if(n===undefined||Number.isFinite(n)&&n>=0&&n<=max)onEstimate(skill,n)}}/> / {max}</label>:<span>{value??'—'} / {max}</span>}
 </div>)}
 {session.scope==='all'&&<div className={s.feedback}><strong>{labels.total[i]}</strong><p>{overall?overall.total+' · '+(overall.passed?labels.pass[i]:labels.fail[i]):labels.incomplete[i]}</p></div>}</>
}
