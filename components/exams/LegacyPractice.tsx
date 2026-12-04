'use client'
import {useState} from 'react'
import {adaptLegacyLesen} from '@/lib/examLesenAdapter'
import type {Content} from '@/lib/examsV51'
import {useWords} from './data'
import s from './exams.module.css'
export default function LegacyPractice({group,content}:{group:'lesen-1'|'lesen-2'|'lesen-3';content:Content}){
 const [active,set]=useState(false),[index,select]=useState(0),[answers,answer]=useState<Record<number,number>>({}),t=useWords()
 const part=active?adaptLegacyLesen(group,content):null,q=part?.questions[index]
 return <section className={s.shell}><button onClick={()=>set(!active)} aria-expanded={active}>{t('Entraînement question par question','Einzelfragen üben','Practise one question at a time','تدرّب سؤالًا بسؤال')}</button>{part&&q&&<div className={s.columns}><article className={s.panel} lang="de" dir="ltr">{part.texts.map((text,i)=><section key={i}><h3>{text.title}</h3><p>{text.body}</p></section>)}</article><div className={s.panel}><p lang="de" dir="ltr">{part.instruction}</p><h2 lang="de" dir="ltr">{q.prompt}</h2><div className={s.actions}>{q.options.map((o,i)=><button key={i} aria-pressed={answers[index]===i} disabled={answers[index]!==undefined} onClick={()=>answer({...answers,[index]:i})}>{o}</button>)}</div>{answers[index]!==undefined&&<p>{answers[index]===q.answer?'✓':'✗'} {q.options[q.answer]} · {q.why}</p>}<nav>{part.questions.map((_,i)=><button key={i} onClick={()=>select(i)} aria-pressed={i===index}>{i+1}</button>)}</nav></div></div>}</section>
}
