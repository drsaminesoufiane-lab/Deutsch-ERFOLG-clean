import type {Provider,Level,Skill} from './engine'
export type ScoreProfile = {maximum:Partial<Record<Skill,number>>; pass:Partial<Record<Skill,number>>; groups:readonly {skills:readonly Skill[];maximum:number;pass:number}[]; totalPass?:number}
const modular:ScoreProfile={maximum:{lesen:100,hoeren:100,schreiben:100,sprechen:100},pass:{lesen:60,hoeren:60,schreiben:60,sprechen:60},groups:[]}
const telc:ScoreProfile={maximum:{lesen:75,sprachbausteine:30,hoeren:75,schreiben:45,sprechen:75},pass:{},groups:[{skills:['lesen','sprachbausteine','hoeren','schreiben'],maximum:225,pass:135},{skills:['sprechen'],maximum:75,pass:45}],totalPass:180}
const osdB2:ScoreProfile={maximum:{lesen:20,hoeren:20,schreiben:30,sprechen:30},pass:{lesen:10,hoeren:10,schreiben:15,sprechen:18},groups:[{skills:['lesen','hoeren','schreiben'],maximum:70,pass:42},{skills:['sprechen'],maximum:30,pass:18}],totalPass:60}
export function scoreProfile(provider:Provider,level:Level):ScoreProfile{
 return provider==='telc'?telc:provider==='oesd'&&level==='b2'?osdB2:modular
}
// Inputs must be points awarded using the task's rubric, not raw correct-answer counts.
// An incomplete or ungraded skill cannot produce a pass decision.
export function assess(provider:Provider,level:Level,points:Partial<Record<Skill,number>>){
 const profile=scoreProfile(provider,level),skills=Object.keys(profile.maximum) as Skill[]
 if(skills.some(s=>typeof points[s]!=='number'||!Number.isFinite(points[s])||points[s]!<0||points[s]!>profile.maximum[s]!))return null
 const total=skills.reduce((n,s)=>n+points[s]!,0)
 const modules=skills.every(s=>profile.pass[s]===undefined||points[s]!>=profile.pass[s]!)
 const groups=profile.groups.every(g=>g.skills.reduce((n,s)=>n+points[s]!,0)>=g.pass)
 return {total,passed:modules&&groups&&(profile.totalPass===undefined||total>=profile.totalPass)}
}

// B2 receptive modules use different weights and, for ÖSD, task-level bands.
export function receptivePoints(provider:Provider,level:Level,skill:Skill,partCorrect:number[],partTotals:number[]):number|undefined {
 if(partCorrect.length!==partTotals.length||!partTotals.length||partCorrect.some((n,i)=>!Number.isInteger(n)||n<0||n>partTotals[i]))return undefined
 const total=partCorrect.reduce((a,b)=>a+b,0), count=partTotals.reduce((a,b)=>a+b,0)
 if(!count)return undefined
 if(level!=='b2')return Math.round(total/count*(scoreProfile(provider,level).maximum[skill]??100)*10)/10
 if(provider==='telc'){
  const weights:Partial<Record<Skill,number[]>>={lesen:[5,5,2.5],sprachbausteine:[1.5,1.5],hoeren:[5,2.5,5]}
  const w=weights[skill]
  if(w&&w.length===partCorrect.length)return partCorrect.reduce((sum,n,i)=>sum+n*w[i],0)
 }
 if(provider==='oesd'&&skill==='lesen'&&partCorrect.length===4){
  const third=partCorrect[2],fourth=partCorrect[3]
  const p3=third>=18?5:third>=15?4:third>=11?3:third>=7?2:third>=4?1:0
  const p4=fourth>=9?5:fourth>=7?4:fourth>=5?3:fourth>=3?2:fourth>=1?1:0
  return partCorrect[0]+partCorrect[1]+p3+p4
 }
 if(provider==='oesd'&&skill==='hoeren')return total
 return Math.round(total/count*(scoreProfile(provider,level).maximum[skill]??100))
}
