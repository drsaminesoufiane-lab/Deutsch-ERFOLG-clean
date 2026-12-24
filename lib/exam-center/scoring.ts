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
