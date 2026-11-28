'use client'
import Link from 'next/link'
import {useLanguage} from '@/contexts/LanguageContext'
import {ArrowLeft,ArrowRight,LayoutList} from 'lucide-react'
import {useExamCatalog} from './useExamCatalog'
import {examHref} from '@/lib/examsV51'
const labels={de:{prev:'Vorherige Übung',next:'Nächste Übung',list:'Übersicht',exercise:'Übung'},fr:{prev:'Précédent',next:'Suivant',list:'Tous les exercices',exercise:'Exercice'},en:{prev:'Previous',next:'Next',list:'All exercises',exercise:'Exercise'},ar:{prev:'السابق',next:'التالي',list:'كل التمارين',exercise:'التمرين'}}
export default function ExamNavigation({group,number}:{group:string;number:number}){
 const {language}=useLanguage();const t=labels[language as keyof typeof labels]||labels.de;
 const [module]=group.split('-');const root=`/espace-etudiant/examens/b1/${module}`;
 const {rows}=useExamCatalog();const list=rows.filter(r=>r.group===group).sort((a,b)=>a.number-b.number);const index=list.findIndex(r=>r.number===number);const prev=index>0?list[index-1]:null;const next=index>=0&&index<list.length-1?list[index+1]:null;
 const link=(r:typeof list[number])=>r.unlocked?examHref(r.group,r.number):'/espace-etudiant/pro';
 return <nav className="de-v50-nav" aria-label={t.list}>
 <span>{t.exercise} {number}{index>=0?` · ${index+1}/${list.length}`:''}</span>
 <div>{prev&&<Link href={link(prev)}><ArrowLeft size={16}/>{t.prev}</Link>}<Link href={root}><LayoutList size={16}/>{t.list}</Link>{next&&<Link href={link(next)}>{t.next}<ArrowRight size={16}/></Link>}</div>
 <style jsx global>{` .de-v50-nav{max-width:1200px;margin:24px auto 0;padding:16px 20px 28px;display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;color:var(--de-campus-primary,var(--de-school-c-192b43,#192b43));font-size:13px}.de-v50-nav>div{display:flex;flex-wrap:wrap;gap:8px}.de-v50-nav a{display:inline-flex;align-items:center;gap:6px;text-decoration:none;border:1px solid var(--de-school-c-dce3ec,#dce3ec);border-radius:8px;padding:10px 14px;background:#fff;color:inherit;font-weight:600}.de-v50-nav a:hover{border-color:var(--de-campus-primary,#192b43)}.de-v50-nav a:focus-visible{outline:2px solid var(--de-campus-accent,#b49760);outline-offset:3px}@media(max-width:600px){.de-v50-nav{justify-content:center}.de-v50-nav>div{justify-content:center}}`}</style>
 </nav>
}
