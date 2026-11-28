'use client'
import Link from 'next/link'
import {useEffect,useState} from 'react'
import {supabase} from '@/lib/supabase'
import {useLanguage} from '@/contexts/LanguageContext'
import {ArrowLeft,ArrowRight,LayoutList} from 'lucide-react'
const counts:Record<string,number>={'lesen-1':17,'lesen-2':3,'lesen-3':3,'sprachbausteine-1':1,'sprachbausteine-2':1}
const labels={de:{prev:'Vorherige Übung',next:'Nächste Übung',list:'Übersicht',exercise:'Übung'},fr:{prev:'Précédent',next:'Suivant',list:'Tous les exercices',exercise:'Exercice'},en:{prev:'Previous',next:'Next',list:'All exercises',exercise:'Exercise'},ar:{prev:'السابق',next:'التالي',list:'كل التمارين',exercise:'التمرين'}}
export default function ExamNavigation({group,number}:{group:string;number:number}){
 const {language}=useLanguage();const t=labels[language as keyof typeof labels]||labels.de;
 const [module,part]=group.split('-');const root=`/espace-etudiant/examens/b1/${module}`;const total=counts[group]||0;
 const [full,setFull]=useState(false);
 useEffect(()=>{if(module!=='lesen'||total<=5)return;let live=true;async function load(){try{const {data:{user},error}=await supabase.auth.getUser();if(error||!user)return;const [{data:profile,error:pe},{data:access,error:ae}]=await Promise.all([supabase.from('profiles').select('role').eq('id',user.id).single(),supabase.rpc('campus_v4_access')]);if(live)setFull(!pe&&!ae&&access?.professional===false&&(profile?.role==='admin'||access?.effective_pro===true))}catch{if(live)setFull(false)}}void load();return()=>{live=false}},[module,total]);
 const link=(n:number)=>module==='lesen'&&n>5&&!full?'/espace-etudiant/pro':`${root}/teil-${part}/exercice-${n}`;
 return <nav className="de-v50-nav" aria-label={t.list}>
 <span>{t.exercise} {number} / {total}</span>
 <div>{number>1&&<Link href={link(number-1)}><ArrowLeft size={16}/>{t.prev}</Link>}<Link href={root}><LayoutList size={16}/>{t.list}</Link>{number<total&&<Link href={link(number+1)}>{t.next}<ArrowRight size={16}/></Link>}</div>
 <style jsx global>{` .de-v50-nav{max-width:1200px;margin:24px auto 0;padding:16px 20px 28px;display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;color:var(--de-campus-primary,var(--de-school-c-192b43,#192b43));font-size:13px}.de-v50-nav>div{display:flex;flex-wrap:wrap;gap:8px}.de-v50-nav a{display:inline-flex;align-items:center;gap:6px;text-decoration:none;border:1px solid var(--de-school-c-dce3ec,#dce3ec);border-radius:8px;padding:10px 14px;background:#fff;color:inherit;font-weight:600}.de-v50-nav a:hover{border-color:var(--de-campus-primary,#192b43)}.de-v50-nav a:focus-visible{outline:2px solid var(--de-campus-accent,#b49760);outline-offset:3px}@media(max-width:600px){.de-v50-nav{justify-content:center}.de-v50-nav>div{justify-content:center}}`}</style>
 </nav>
}
