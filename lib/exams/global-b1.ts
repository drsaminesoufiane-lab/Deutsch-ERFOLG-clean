import type {Attempt,Model,Provider} from '../../components/exams/data'
import {matchingModelRevision,modelltestNumber} from './model-navigation'
import {aggregateB1} from './productive-b1'

export const globalB1Skills=['lesen','hoeren','schreiben','sprechen'] as const
export type GlobalB1Skill=typeof globalB1Skills[number]
export type GlobalB1Provider=Extract<Provider,'goethe'|'oesd'>
export const globalB1Minutes:Record<GlobalB1Skill,number>={lesen:65,hoeren:40,schreiben:60,sprechen:15}
export const globalB1PrepMinutes=15
export type GlobalB1Plan={number:number;revisions:Record<GlobalB1Skill,Model>}
export type GlobalB1Session={version:1;id:string;provider:GlobalB1Provider;number:number;revisions:Record<GlobalB1Skill,string>;attempts:Partial<Record<GlobalB1Skill,string>>;completedAt?:Partial<Record<GlobalB1Skill,number>>;created:string}
export type GlobalB1Catalogs=Record<GlobalB1Skill,Model[]>

// Only offer a complete, unambiguous set from the published skill catalogues.
export function globalB1Plans(catalogs:GlobalB1Catalogs):GlobalB1Plan[]{
 const plans:GlobalB1Plan[]=[]
 for(const reading of catalogs.lesen){
  const number=modelltestNumber(reading.title)
  if(number===null||catalogs.lesen.filter(r=>modelltestNumber(r.title)===number).length!==1)continue
  const rows=Object.fromEntries(globalB1Skills.map(skill=>[skill,matchingModelRevision(reading,catalogs[skill])])) as Partial<Record<GlobalB1Skill,Model>>
  // A mismatched duration would start the existing server timer incorrectly.
  if(globalB1Skills.every(skill=>rows[skill]&&rows[skill]!.minutes===(skill==='sprechen'?30:globalB1Minutes[skill])&&rows[skill]!.parts===({lesen:5,hoeren:4,schreiben:3,sprechen:3})[skill]))
   plans.push({number,revisions:rows as Record<GlobalB1Skill,Model>})
 }
 return plans.sort((a,b)=>a.number-b.number)
}
export function newGlobalB1Session(provider:GlobalB1Provider,plan:GlobalB1Plan,id:string,created:string):GlobalB1Session{
 return {version:1,id,provider,number:plan.number,revisions:Object.fromEntries(globalB1Skills.map(s=>[s,plan.revisions[s].id])) as Record<GlobalB1Skill,string>,attempts:{},created}
}
export function globalB1Percent(skill:GlobalB1Skill,attempt:Attempt,open?:{part:number;id:string;answer?:string;evaluation?:{points?:number;maximum?:number;part?:number}}[]):number|null{
 if(!attempt.finished)return null
 if(skill==='lesen'||skill==='hoeren')return typeof attempt.score==='number'&&Number.isFinite(attempt.score)?Math.max(0,Math.min(100,attempt.score)):null
 if(!open)return null
 const reports=attempt.parts.map((part,i)=>{
  const task=open.find(t=>t.part===i&&t.id===part.questions[0]?.id)
  if(!task)return undefined
  const answer=task.answer??attempt.answers[task.id]
  if(typeof answer!=='string'||!answer.trim())return {part:i,points:0,maximum:(skill==='schreiben'?[40,40,20]:[28,40,16])[i],unanswered:true}
  return task.evaluation
 })
 const result=aggregateB1(skill,reports)
 return result?.complete?Math.round(100*result.points/result.maximum):null
}
export function globalB1Summary(scores:Partial<Record<GlobalB1Skill,number|null>>){
 const values=globalB1Skills.map(s=>scores[s])
 if(values.some(v=>typeof v!=='number'||!Number.isFinite(v)||v<0||v>100))return null
 const valid=values as number[]
 return {average:Math.round(valid.reduce((a,b)=>a+b,0)/4),allPassed:valid.every(v=>v>=60)}
}
export function globalB1Path(base:string,provider:GlobalB1Provider,id?:string){return `${base}/${provider}/b1/session-globale${id?'?session='+encodeURIComponent(id):''}`}
