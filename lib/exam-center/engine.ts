export type Provider = 'goethe' | 'oesd' | 'telc'
export type Level = 'b1' | 'b2'
export type Skill = 'lesen' | 'hoeren' | 'schreiben' | 'sprechen' | 'sprachbausteine'
export type Mode = 'practice' | 'exam'
export type Language = 'fr' | 'de' | 'en' | 'ar'
export type Words = Record<Language, string>
export const skills: Skill[] = ['lesen','hoeren','schreiben','sprechen','sprachbausteine']
export const providers: Provider[] = ['goethe','oesd','telc']
export const names: Record<Skill,string> = {lesen:'Lesen',hoeren:'Hören',schreiben:'Schreiben',sprechen:'Sprechen',sprachbausteine:'Sprachbausteine'}
export const providerNames: Record<Provider,string> = {goethe:'Goethe',oesd:'ÖSD',telc:'telc'}

// telc Lesen and Sprachbausteine share one 90-minute written block.
export const formats = {
 goethe: {
  b1: {minutes:[65,40,60,15,0], preparation:15, oralPair:15, groups:[]},
  b2: {minutes:[65,40,75,15,0], preparation:15, oralPair:15, groups:[]}
 },
 oesd: {
  b1: {minutes:[65,40,60,15,0], preparation:15, oralPair:15, groups:[]},
  b2: {minutes:[90,30,90,15,0], preparation:15, oralPair:20, groups:[]}
 },
 telc: {
  b1: {minutes:[90,30,30,15,90], preparation:20, oralPair:15, groups:[['lesen','sprachbausteine']]},
  b2: {minutes:[90,20,30,15,90], preparation:20, oralPair:15, groups:[['lesen','sprachbausteine']]}
 }
} satisfies Record<Provider,Record<Level,{minutes:number[];preparation:number;oralPair:number;groups:string[][]}>>
export function skillOrder(provider:Provider):Skill[] {
 return provider==='telc'?['lesen','sprachbausteine','hoeren','schreiben','sprechen']:['lesen','hoeren','schreiben','sprechen']
}
export function duration(provider:Provider,level:Level,skill:Skill) {
 return formats[provider][level].minutes[skills.indexOf(skill)]
}
export type Translation = {prompt?:string;options?:string[];why?:string;notes?:string}
export type Question = {id:string;prompt:string;options:string[];answer?:number|string;accepted?:string[];why?:string;evidence?:string;response_type?:string;rubric?:string[];max_words?:number;measurement?:{row:number;column:number;masks?:number[]};translations?:Partial<Record<Language,Translation>>}
export type Part = {title:string;image?:string;instruction:string;texts?:{title:string;body:string}[];questions:Question[];translations?:Partial<Record<Language,{instruction?:string;texts?:string[];titles?:string[]}>>;audio_transcript?:string;audio_translations?:Partial<Record<Language,string>>;preview_audio?:string;audio_exam?:{listen_count?:number;preparation_seconds?:number;auto_play?:boolean}}
export type Content = {title:string;minutes:number;skill:Skill;parts:Part[]}
export type Position = {skill:Skill;part:number;question:number}
export type Session = {version:1;model:number;provider:Provider;level:Level;mode:Mode;scope:Skill|'all';position:Position;answers:Record<string,string|number>;marked:string[];deadline:number|null;finished:boolean;completed:Skill[];pausedRemaining?:number;estimates?:Partial<Record<Skill,number>>}
export function questionKey(skill:Skill,id:string){return skill+':'+id}
export function storageKey(p:Provider,l:Level,m:Mode,scope:Skill|'all',model=1){return ['de-exam-center-preview',1,p,l,m,scope,model].join(':')}
export function isSession(value:unknown,p:Provider,l:Level,m:Mode,scope:Skill|'all',model=1):value is Session {
 if(!value||typeof value!=='object')return false
 const s=value as Partial<Session>
 return s.version===1&&s.model===model&&s.provider===p&&s.level===l&&s.mode===m&&s.scope===scope&&!!s.position&&skillOrder(p).includes(s.position.skill)&&Number.isInteger(s.position.part)&&s.position.part>=0&&Number.isInteger(s.position.question)&&s.position.question>=0&&!!s.answers&&Array.isArray(s.marked)&&Array.isArray(s.completed)&&typeof s.finished==='boolean'&&(s.deadline===null||typeof s.deadline==='number')
}
export function isCorrect(q:Question,value:string|number|undefined){
 if(typeof q.answer==='number')return value===q.answer
 if(typeof q.answer!=='string'||typeof value!=='string')return false
 const normalize=(v:string)=>v.normalize('NFC').trim().toLocaleLowerCase('de').replace(/\s+/g,' ')
 return [q.answer,...(q.accepted??[])].some(a=>normalize(a)===normalize(value))
}
export function score(questions:Question[],answers:Record<string,string|number>,skill:Skill){
 const graded=questions.filter(q=>typeof q.answer==='number'||typeof q.answer==='string')
 const correct=graded.filter(q=>isCorrect(q,answers[questionKey(skill,q.id)])).length
 return {correct,total:graded.length,percent:graded.length?Math.round(correct*100/graded.length):null}
}
export function remaining(deadline:number|null,now:number){return deadline===null?null:Math.max(0,Math.ceil((deadline-now)/1000))}

export function sharedBlock(provider:Provider,a:Skill,b:Skill){return a===b||provider==='telc'&&['lesen','sprachbausteine'].includes(a)&&['lesen','sprachbausteine'].includes(b)}
