import source from './demo-v8.json'
import type {Attempt,History,Model,Provider,Level} from './data'

const revision='local-demo-goethe-oesd-b1'
const key='de-exams-v8-local-preview'
type Store={attempts:Attempt[]}
const read=():Store=>{try{return JSON.parse(localStorage.getItem(key)||'{"attempts":[]}')}catch{return {attempts:[]}}}
const save=(store:Store)=>localStorage.setItem(key,JSON.stringify(store))
const clone=<T,>(v:T):T=>JSON.parse(JSON.stringify(v))
const points=(a:Attempt)=>{let earned=0,total=0;for(const p of a.parts)for(const q of p.questions){total++;if(a.answers[q.id]===q.answer)earned++}return {earned,total,score:Math.round(100*earned/Math.max(1,total))}}
export function previewExam<T>(action:string,arg:Record<string,unknown>={}):T{
 const store=read()
 if(action==='catalog'){
  const provider=arg.provider as Provider,level=arg.level as Level
  const resume=store.attempts.filter(a=>a.provider===provider&&a.level===level&&!a.finished).sort((a,b)=>Number(b.mode==='exam')-Number(a.mode==='exam'))[0]
  const completed=store.attempts.filter(a=>a.provider===provider&&a.level===level&&a.finished)
  const model:Model={id:revision,model:'lesen-original-01',title:'Modelltest 01 · Aperçu local',minutes:65,parts:source.parts.length,count:source.parts.reduce((n,p)=>n+p.questions.length,0),best:completed.length?Math.max(...completed.map(a=>a.score)):null,progress:resume?Object.keys(resume.answers).length:null,resume:resume?{id:resume.id,mode:resume.mode}:null}
  return (provider==='telc'&&level==='b1'?[model]:provider==='goethe'&&level==='b1'?[model]:provider==='oesd'&&level==='b1'?[model]:[]) as T
 }
 if(action==='history')return store.attempts.filter(a=>a.finished).map(a=>({id:a.id,provider:a.provider,level:a.level,title:a.title,mode:a.mode,points:a.score,finished:a.finished})) as T
 let a=store.attempts.find(x=>x.id===arg.attempt)
 if(action==='start'){
  a=store.attempts.find(x=>x.revision===arg.revision&&x.provider===arg.provider&&x.mode===arg.mode&&!x.finished)
  if(!a){a={id:crypto.randomUUID(),revision,mode:String(arg.mode),title:source.title,parts:clone(source.parts),answers:{},deadline:arg.mode==='exam'?new Date(Date.now()+source.minutes*60000).toISOString():'',now:new Date().toISOString(),started:new Date().toISOString(),finished:null,score:0,earned:0,possible:30,pass:source.pass,provider:arg.provider as Provider,level:'b1',next:null,rewards:{xp:0,coins:0}};store.attempts.push(a);save(store)}
 }else if(a){
  if(action==='answer'&&!a.finished&&(!a.deadline||Date.now()<Date.parse(a.deadline)))a.answers[String(arg.question)]=Number(arg.choice)
  if(action==='finish'||action==='read'&&a.deadline&&Date.now()>=Date.parse(a.deadline)){if(!a.finished){const p=points(a);a.earned=p.earned;a.score=p.score;a.possible=p.total;a.finished=a.deadline&&Date.now()>=Date.parse(a.deadline)?a.deadline:new Date().toISOString()}}
  if(action==='answer'||action==='finish'||action==='read')save(store)
 }
 if(!a)throw Error('Tentative locale introuvable')
 const result=clone(a);result.now=new Date().toISOString()
 if(result.mode==='exam'&&!result.finished)result.parts=result.parts.map(p=>({...p,questions:p.questions.map(({answer,why,evidence,notes,rationales,...q})=>q),translations:undefined}))
 else if(result.mode==='practice'&&!result.finished)result.parts=result.parts.map(p=>({...p,questions:p.questions.map(q=>({...q,answer:undefined,why:undefined,evidence:undefined,notes:undefined,rationales:undefined}))}))
 else {const counts=points(result);result.earned=counts.earned;result.possible=counts.total;result.score=counts.score}
 return result as T
}
