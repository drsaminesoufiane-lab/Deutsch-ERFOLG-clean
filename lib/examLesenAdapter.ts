// Keep the V5.1 access check in the caller. Adapt only content returned by de_exam_v51_read.
import {validateContent,type Group} from './examsV51'
import type {Lesen1Content} from '@/app/espace-etudiant/examens/_shared/LesenTeil1'
import type {Lesen2Content} from '@/app/espace-etudiant/examens/_shared/LesenTeil2'
import type {Lesen3Content} from '@/app/espace-etudiant/examens/_shared/LesenTeil3'
export function adaptLegacyLesen(group:Extract<Group,`lesen-${number}`>,raw:unknown){
 const content=validateContent(group,raw)
 if(group==='lesen-1'){
 const c=content as Lesen1Content
 return {title:c.title,instruction:'Ordnen Sie jedem Text eine Überschrift zu.',texts:c.textes.map(x=>({title:String(x.id),body:x.contenu})),questions:c.textes.map(x=>({id:String(x.id),kind:'heading',prompt:String(x.id),options:c.titel.map(t=>t.contenu),answer:c.titel.findIndex(t=>t.id===c.solutions[x.id]),unique:true,why:x.explication.fr})),source:content}
 }
 if(group==='lesen-2'){
 const c=content as Lesen2Content
 return {title:c.title,instruction:'Wählen Sie die richtige Antwort.',texts:c.paragraphs.map((p,i)=>({title:String(i+1),body:p.de})),questions:c.questions.map((q,i)=>({id:String(i+1),kind:'choice',prompt:q.de,options:q.options.map(o=>o.de),answer:q.answer,why:q.explanation,evidence:q.evidence})),source:content}
 }
 const c=content as Lesen3Content,ids=[...c.ads.map(x=>x.id),'X']
 return {title:c.title,instruction:'Welche Anzeige passt?',texts:c.ads.map(x=>({title:x.title,body:x.text})),questions:c.situations.map(x=>({id:String(x.id),kind:'match',prompt:x.de,options:ids,answer:ids.indexOf(c.correct[x.id]),none:ids.length-1,why:c.explanations?.[x.id]?.fr})),source:content}
}
