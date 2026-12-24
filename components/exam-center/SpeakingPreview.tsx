'use client'
import {useState} from 'react'
import {Mic,Send} from 'lucide-react'
import s from './center.module.css'
type Turn={role:'examiner'|'student';text:string}
// Offline rehearsal only. The production speaking engine remains untouched.
export function SpeakingPreview({task,exam,onAnswer,value,readOnly=false}:{task:string;exam:boolean;onAnswer:(v:string)=>void;value:string;readOnly?:boolean}){
 const [draft,setDraft]=useState(''),[turns,setTurns]=useState<Turn[]>(()=>value?value.split('\n').filter(Boolean).map(text=>({role:'student' as const,text})):[])
 const [examiner,setExaminer]=useState<'male'|'female'>('male')
 const name=examiner==='male'?'Herr Müller':'Frau Zvenia'
 const prompts=['Bitte bearbeiten Sie die Aufgabe. '+task,'Können Sie Ihren Vorschlag genauer erklären?','Nennen Sie bitte ein Beispiel und begründen Sie Ihre Antwort.']
 function send(){
  const text=draft.trim();if(!text)return
  const relevant=/\b(weil|ich|wir|sie|wir|können|vorschlag|mein|möchte|soll|sollten|würde|finde|denke)\b/i.test(text)
  const reply=relevant?prompts[Math.min(turns.filter(t=>t.role==='student').length+1,2)]:'Bitte bleiben Sie beim Prüfungsthema. '+task
  const next=[...turns,{role:'student' as const,text},{role:'examiner' as const,text:reply}]
  setTurns(next);setDraft('');onAnswer(next.filter(t=>t.role==='student').map(t=>t.text).join('\n'))
 }
 return <div className={s.speakingBox}>
  <div className={s.audioHeading}><Mic size={19}/><strong>Sprechen · {name}</strong></div>
  <label>Prüfer/in <select value={examiner} onChange={e=>setExaminer(e.target.value as 'male'|'female')}><option value="male">Herr Müller</option><option value="female">Frau Zvenia</option></select></label>
  <p className={s.examinerTurn}>{prompts[0]}</p>
  {turns.map((t,i)=><p key={i} className={t.role==='examiner'?s.examinerTurn:s.studentTurn}><b>{t.role==='examiner'?name:'Sie'}</b><br/>{t.text}</p>)}
  {!readOnly&&<form onSubmit={e=>{e.preventDefault();send()}}><label className={s.inputLabel}>Ihre Antwort (lokale Textübung)<textarea value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Antwort auf Deutsch" style={{minHeight:75}}/></label><button className={s.secondary} disabled={!draft.trim()}><Send size={15}/> Antworten</button></form>}

  <small>{exam?'Prüfungssimulation · keine KI-Verbindung':'Lokale Vorschau · keine KI-Verbindung'}</small>
 </div>
}
