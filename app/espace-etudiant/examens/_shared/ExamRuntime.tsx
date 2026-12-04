'use client'
import {useEffect,useState} from 'react'
import LegacyPractice from '@/components/exams/LegacyPractice'
import Link from 'next/link'
import {supabase} from '@/lib/supabase'
import {useLanguage} from '@/contexts/LanguageContext'
import LesenTeil1,{type Lesen1Content} from './LesenTeil1'
import LesenTeil2,{type Lesen2Content} from './LesenTeil2'
import LesenTeil3,{type Lesen3Content} from './LesenTeil3'
import SprachTeil1,{type Sprach1Content} from './SprachTeil1'
import SprachTeil2,{type Sprach2Content} from './SprachTeil2'
import {type Group,type Content,validateContent} from '@/lib/examsV51'
export function ExamView({group,number,content}:{group:Group;number:number;content:Content}){
 switch(group){case 'lesen-1':return <LesenTeil1 content={content as Lesen1Content} number={number}/>;case 'lesen-2':return <LesenTeil2 content={content as Lesen2Content} number={number}/>;case 'lesen-3':return <LesenTeil3 content={content as Lesen3Content} number={number}/>;case 'sprachbausteine-1':return <SprachTeil1 content={content as Sprach1Content} number={number}/>;case 'sprachbausteine-2':return <SprachTeil2 content={content as Sprach2Content} number={number}/>;}
}
const words={fr:{loading:'Chargement de l’exercice…',error:'Exercice indisponible. Réessayez.',missing:'Cet exercice n’est pas publié.',locked:'Cet exercice est réservé aux membres PRO.',retry:'Réessayer',back:'Retour aux exercices',pro:'Découvrir PRO'},de:{loading:'Übung wird geladen…',error:'Übung nicht verfügbar. Bitte erneut versuchen.',missing:'Diese Übung ist nicht veröffentlicht.',locked:'Diese Übung ist nur für PRO-Mitglieder.',retry:'Erneut versuchen',back:'Zurück zur Übersicht',pro:'PRO entdecken'},en:{loading:'Loading exercise…',error:'Exercise unavailable. Try again.',missing:'This exercise is not published.',locked:'This exercise requires PRO.',retry:'Try again',back:'Back to exercises',pro:'Explore PRO'},ar:{loading:'جارٍ تحميل التمرين…',error:'التمرين غير متاح. حاول مجدداً.',missing:'هذا التمرين غير منشور.',locked:'هذا التمرين مخصص لمشتركي PRO.',retry:'إعادة المحاولة',back:'العودة إلى التمارين',pro:'اكتشف PRO'}}
export default function ExamRuntime({group,number}:{group:Group;number:number}){
 const {language}=useLanguage();const t=words[language as keyof typeof words]||words.de;const [rev,setRev]=useState(0);const [state,setState]=useState<{key:string;status:'loading'|'error'|'missing'|'locked'|'ok';content?:Content}>({key:'',status:'loading'});const key=`${group}:${number}:${rev}`;
 useEffect(()=>{let live=true;async function load(){try{if(!Number.isInteger(number)||number<1){if(live)setState({key,status:'missing'});return}const {data,error}=await supabase.rpc('de_exam_v51_read',{p_group:group,p_number:number});if(error||!data)throw Error();if(!live)return;if(data.status==='ok')setState({key,status:'ok',content:validateContent(group,data.content)});else setState({key,status:data.status==='locked'?'locked':'missing'});}catch{if(live)setState({key,status:'error'})}}void load();return()=>{live=false}},[group,number,key]);
 const current=state.key===key?state.status:'loading';if(current==='ok'&&state.content)return <>{(group==="lesen-1"||group==="lesen-2"||group==="lesen-3")&&<LegacyPractice key={key} group={group} content={state.content}/>}<ExamView key={key} group={group} number={number} content={state.content}/></>;
 return <section style={{margin:'24px auto',maxWidth:800,padding:28,border:"1px solid var(--de-school-c-e0e3e8,#e0e3e8)",borderRadius:14,background:'#fff',color:'var(--de-campus-primary,#192b43)'}}><p role="status">{t[current==='ok'?'error':current]}</p><div style={{display:'flex',gap:16,flexWrap:'wrap'}}>{current==='error'&&<button onClick={()=>setRev(v=>v+1)}>{t.retry}</button>}{current==='locked'&&<Link href="/espace-etudiant/pro">{t.pro}</Link>}<Link href={`/espace-etudiant/examens/b1/${group.split('-')[0]}`}>{t.back}</Link></div></section>
}
