'use client'
import {useState} from 'react'
import {useLanguage} from '@/contexts/LanguageContext'
import {supabase} from '@/lib/supabase'
import {useWords,type Attempt} from './data'
export default function FadwaReview({attempt}:{attempt:Attempt}){
 const {language}=useLanguage(),t=useWords(),[text,set]=useState(''),[busy,wait]=useState(false)
 async function analyse(){wait(true);try{
 const {data:{session}}=await supabase.auth.getSession()
 if(!session)throw Error()
 const stats=attempt.parts.map((p,i)=>({part:i+1,correct:p.questions.filter(q=>q.answer===attempt.answers[q.id]).length,total:p.questions.length,blank:p.questions.filter(q=>attempt.answers[q.id]===undefined).length}))
 const question='Give two short reading practice strategies in '+language+' based only on these completed practice results (part, correct, total, blank): '+JSON.stringify(stats)
 const response=await fetch('/api/fadwa/chat',{method:'POST',headers:{Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},body:JSON.stringify({question,lang:language,context:'general'})})
 if(!response.ok)throw Error()
 const data=await response.json();set(data.text)
 }catch{set(t('Le bilan par partie est disponible ci-dessus.','Die Auswertung steht oben.','See the section breakdown above.','راجع تحليل الأجزاء أعلاه.'))}finally{wait(false)}}
 return <div><button disabled={busy} onClick={analyse}>{busy?'…':t('Analyser avec Pr. Fadwa','Mit Pr. Fadwa auswerten','Analyse with Pr. Fadwa','حلّل مع الأستاذة فدوى')}</button>{text&&<p>{text}</p>}</div>
}
