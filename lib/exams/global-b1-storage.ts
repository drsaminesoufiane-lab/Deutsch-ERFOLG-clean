import {globalB1Skills,type GlobalB1Provider,type GlobalB1Session,type GlobalB1Skill} from './global-b1'
const prefix='de-exam-global-b1:v1:'
const key=(user:string,provider:GlobalB1Provider)=>`${prefix}${user}:${provider}`
export function listGlobalB1(user:string,provider:GlobalB1Provider):GlobalB1Session[]{
 try{
  const raw:unknown=JSON.parse(localStorage.getItem(key(user,provider))||'[]')
  if(!Array.isArray(raw))return []
  return raw.filter((s):s is GlobalB1Session=>s?.version===1&&s.provider===provider&&typeof s.id==='string'&&globalB1Skills.every(k=>typeof s.revisions?.[k]==='string')&&s.attempts&&typeof s.attempts==='object')
 }catch{return []}
}
export function saveGlobalB1(user:string,session:GlobalB1Session):boolean{
 try{
  const sessions=listGlobalB1(user,session.provider),index=sessions.findIndex(s=>s.id===session.id)
  if(index<0)sessions.unshift(session);else sessions[index]=session
  localStorage.setItem(key(user,session.provider),JSON.stringify(sessions));return true
 }catch{return false}
}
export function updateGlobalB1Attempt(user:string,provider:GlobalB1Provider,id:string,skill:GlobalB1Skill,attempt:string):boolean{
 const current=listGlobalB1(user,provider).find(s=>s.id===id)
 if(!current||current.attempts[skill]&&current.attempts[skill]!==attempt)return false
 return saveGlobalB1(user,{...current,attempts:{...current.attempts,[skill]:attempt}})
}
