'use client'
import {useId} from 'react'
type Lang='fr'|'de'|'en'|'ar'
const labels={fr:['Progression des résultats','Score (sur 100)','Plus ancien','Plus récent'],de:['Ergebnisverlauf','Punkte (von 100)','Ältester','Neuester'],en:['Score progression','Score (out of 100)','Oldest','Newest'],ar:['تطور النتائج','النتيجة (من 100)','الأقدم','الأحدث']} as const
export default function AssessmentChart({scores,lang}:{scores:number[];lang:Lang}){
 const title=useId(),desc=useId(),t=labels[lang];const values=scores.filter(n=>Number.isFinite(n)&&n>=0&&n<=100);if(!values.length)return null
 const pts=values.map((v,i)=>[values.length===1?190:44+i*292/(values.length-1),124-v]);return <figure className="dga-chart"><figcaption id={title}>{t[0]}</figcaption><svg viewBox="0 0 360 154" role="img" aria-labelledby={`${title} ${desc}`} style={{direction:"ltr"}}><desc id={desc}>{t[1]}: {values.join(', ')}</desc>{[0,25,50,75,100].map(v=><g key={v}><line x1="44" x2="336" y1={124-v} y2={124-v} stroke="currentColor" opacity=".17"/><text x="36" y={128-v} textAnchor="end" fill="currentColor" fontSize="10">{v}</text></g>)}{pts.length>1&&<polyline points={pts.map(p=>p.join(',')).join(' ')} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round"/>}{pts.map(([x,y],i)=><circle key={i} cx={x} cy={y} r="3" fill="currentColor"><title>{values[i]}/100</title></circle>)}</svg><div className="dga-chart-axis" dir="ltr"><span>{t[2]}</span><span>{t[3]}</span></div></figure>
}
