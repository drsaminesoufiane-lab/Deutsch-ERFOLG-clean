// Runtime validation shared by the importer and the student renderer.
import type {Lesen1Content} from '@/app/espace-etudiant/examens/_shared/LesenTeil1'
import type {Lesen2Content} from '@/app/espace-etudiant/examens/_shared/LesenTeil2'
import type {Lesen3Content} from '@/app/espace-etudiant/examens/_shared/LesenTeil3'
import type {Sprach1Content} from '@/app/espace-etudiant/examens/_shared/SprachTeil1'
import type {Sprach2Content} from '@/app/espace-etudiant/examens/_shared/SprachTeil2'
export const groups=['lesen-1','lesen-2','lesen-3','sprachbausteine-1','sprachbausteine-2'] as const
export type Group=typeof groups[number]
export type Content=Lesen1Content|Lesen2Content|Lesen3Content|Sprach1Content|Sprach2Content
export type AccessTier='public'|'pro'
export type Entry={group:Group;number:number;title:string;unlocked:boolean;access_tier?:AccessTier}
export type AdminEntry=Entry&{published:boolean;revision:number;content?:unknown}
export const groupLabels:Record<Group,string>={'lesen-1':'Lesen · Teil 1','lesen-2':'Lesen · Teil 2','lesen-3':'Lesen · Teil 3','sprachbausteine-1':'Sprachbausteine · Teil 1','sprachbausteine-2':'Sprachbausteine · Teil 2'}
export function examHref(group:Group,number:number){const [module,part]=group.split('-');return `/espace-etudiant/examens/b1/${module}/teil-${part}/exercice-${number}`}
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x)
const str=(x:unknown):x is string=>typeof x==='string'
const txt=(x:unknown):x is string=>str(x)&&x.trim().length>0
const id=(x:unknown):x is number=>typeof x==='number'&&Number.isInteger(x)&&x>0
const loc=(x:unknown)=>obj(x)&&['fr','ar','en'].every(k=>str(x[k]))
const array=(x:unknown,n?:number):x is unknown[]=>Array.isArray(x)&&(n===undefined?x.length>0:x.length===n)
const unique=(x:unknown[])=>new Set(x).size===x.length
function requireThat(b:unknown,m:string):asserts b {if(!b)throw new Error(m)}
function entries(v:unknown,n:number,k:string,check:(x:Record<string,unknown>)=>boolean){requireThat(array(v,n)&&v.every(x=>obj(x)&&check(x)),k+' : structure ou nombre incorrect ('+n+' attendus).');return v as Record<string,unknown>[]}
function answers(v:unknown,ids:unknown[],choices:unknown[]){requireThat(obj(v)&&Object.keys(v).length===ids.length&&ids.every(x=>choices.includes(v[String(x)])), 'Corrigé absent ou réponse inconnue.');}
export function validateContent(group:Group,value:unknown):Content{
 requireThat(groups.includes(group)&&obj(value)&&txt(value.title)&&value.title.length<=250,'Titre ou modèle invalide.');
 if(group==='lesen-1'){
  const texts=entries(value.textes,5,'Textes',x=>id(x.id)&&txt(x.contenu)&&loc(x.traduction)&&loc(x.explication));const titles=entries(value.titel,10,'Titres',x=>txt(x.id)&&txt(x.contenu)&&loc(x.traduction)&&loc(x.explication));
  requireThat(unique(texts.map(x=>x.id))&&unique(titles.map(x=>x.id)),'Identifiants en double.');answers(value.solutions,texts.map(x=>x.id),titles.map(x=>x.id));requireThat(unique(Object.values(value.solutions as object)),'Un titre ne peut être utilisé deux fois.');
 }else if(group==='lesen-2'){
  requireThat(array(value.paragraphs)&&value.paragraphs.every(x=>obj(x)&&txt(x.de)&&loc(x.translation)&&loc(x.explanation)),'Paragraphes invalides.');
  entries(value.questions,5,'Questions',x=>txt(x.de)&&loc(x)&&array(x.options,3)&&x.options.every(o=>obj(o)&&txt(o.de)&&loc(o))&&typeof x.answer==='number'&&Number.isInteger(x.answer)&&x.answer>=0&&x.answer<3&&str(x.explanation)&&str(x.evidence)&&str(x.evidenceFr));
 }else if(group==='lesen-3'){
  const ads=entries(value.ads,12,'Annonces',x=>txt(x.id)&&x.id!=='X'&&txt(x.title)&&txt(x.text)&&loc(x));const sit=entries(value.situations,10,'Situations',x=>id(x.id)&&txt(x.de)&&loc(x));requireThat(unique(ads.map(x=>x.id))&&unique(sit.map(x=>x.id)),'Identifiants en double.');answers(value.correct,sit.map(x=>x.id),['X',...ads.map(x=>x.id)]);if(value.explanations!==undefined)requireThat(obj(value.explanations)&&Object.values(value.explanations).every(loc),'Explications invalides.');
 }else{
  const qs=entries(value.questions,10,'Questions',x=>id(x.id)&&txt(x.correct)&&loc(x.explanation)&&(group==='sprachbausteine-2'||(array(x.options,3)&&x.options.every(txt)&&x.options.includes(x.correct))));
  requireThat(unique(qs.map(x=>x.id))&&loc(value.textTranslation),'Questions ou traduction invalides.');
  requireThat(array(value.letter)&&value.letter.every(x=>obj(x)&&str(x.className)&&array(x.tokens)&&x.tokens.every(t=>str(t)||(obj(t)&&(t.br===true||id(t.blank))))),'Texte à trous invalide.');
  const blanks=(value.letter as {tokens:unknown[]}[]).flatMap(x=>x.tokens).filter(t=>obj(t)&&id(t.blank)).map(t=>(t as {blank:number}).blank);requireThat(blanks.length===10&&unique(blanks)&&qs.every(q=>blanks.includes(q.id as number)),'Chaque trou doit correspondre à une question, exactement une fois.');
  if(group==='sprachbausteine-2'){const words=entries(value.words,15,'Banque de mots',x=>txt(x.letter)&&txt(x.value));requireThat(unique(words.map(x=>x.letter))&&unique(words.map(x=>x.value))&&qs.every(q=>words.some(w=>w.value===q.correct)),'Banque de mots ou corrigé invalide.');}
 }
 return value as unknown as Content
}
const empty=()=>({fr:'',ar:'',en:''})
// Structured plaintext: blank lines are allowed inside named blocks; exact sections make parsing reliable.
export const guide:Record<Group,string>={
 'lesen-1':'[TEXTES]\n1 | texte allemand\n… (1 à 5)\n[TITRES]\nA | titre allemand\n… (A à J)\n[REPONSES]\n1-H, 2-D, 3-F, 4-A, 5-I',
 'lesen-2':'[TEXTE]\nParagraphe allemand 1\n\nParagraphe allemand 2\n[QUESTIONS]\n1 | Question | choix A | choix B | choix C\n… (1 à 5)\n[REPONSES]\n1-A, 2-B, 3-C, 4-A, 5-B',
 'lesen-3':'[ANNONCES]\nA | Titre | Texte\n… (A à L)\n[SITUATIONS]\n1 | Situation\n… (1 à 10)\n[REPONSES]\n1-A, 2-X, … (X = aucune annonce)',
 'sprachbausteine-1':'[TEXTE]\nHallo, ich {1} ... {2} ... (jusqu’à {10})\n[QUESTIONS]\n1 | choix A | choix B | choix C\n… (1 à 10)\n[REPONSES]\n1-A, 2-C, …',
 'sprachbausteine-2':'[TEXTE]\nHallo, ich {1} ... {2} ... (jusqu’à {10})\n[MOTS]\nA | mot\n… (A à O)\n[REPONSES]\n1-A, 2-C, …'
}
export function parseStructured(group:Group,title:string,raw:string):Content{
 const blocks:Record<string,string>={};let section='';for(const line of raw.replace(/\r/g,'').split('\n')){const m=line.trim().match(/^\[([A-Z]+)\]$/);if(m){section=m[1];requireThat(!(section in blocks),'Section répétée : '+section);blocks[section]='';}else if(section)blocks[section]+=line+'\n';else requireThat(!line.trim(),'Commencez par une section [TEXTE], [TEXTES] ou [ANNONCES].')}
 const get=(k:string)=>{requireThat(txt(blocks[k]),'Section manquante : '+k);return blocks[k].trim()};
 const rows=(k:string)=>{const out=get(k).split(/\n(?=\s*[A-Za-z0-9]+\s*\|)/).map(line=>line.trim().split('|').map(x=>x.trim()));const count=k==='ANNONCES'?3:k==='QUESTIONS'?(group==='lesen-2'?5:4):2;requireThat(out.every(r=>r.length===count&&r.every(txt)), 'Vérifiez les séparateurs | de la section '+k);if(k==='QUESTIONS')requireThat(out.every((r,i)=>Number(r[0])===i+1),'Numérotez les questions dans leur ordre, à partir de 1.');return out};
 const corr:Record<number,string>={};for(const m of get('REPONSES').split(/[,;\n]+/).map(s=>s.trim()).filter(Boolean)){const a=m.match(/^(\d+)\s*[-:=]\s*([A-Z])$/i);requireThat(a,'Corrigé non reconnu : '+m);requireThat(!(Number(a[1]) in corr),'Réponse en double');corr[Number(a[1])]=a[2].toUpperCase()}
 const expected=group==='lesen-1'||group==='lesen-2'?5:10;requireThat(Object.keys(corr).length===expected,'Le corrigé doit contenir exactement '+expected+' réponses.');const choice=(n:number)=>'ABC'.indexOf(corr[n]||'?');let v:unknown;
 if(group==='lesen-1')v={title,textes:rows('TEXTES').map(([i,contenu])=>({id:Number(i),contenu,traduction:empty(),explication:empty()})),titel:rows('TITRES').map(([id,contenu])=>({id:id.toUpperCase(),contenu,traduction:empty(),explication:empty()})),solutions:corr};
 else if(group==='lesen-2')v={title,paragraphs:get('TEXTE').split(/\n\s*\n/).map(de=>({de,translation:empty(),explanation:empty()})),questions:rows('QUESTIONS').map(([i,de,...opts])=>({de,...empty(),options:opts.map(de=>({de,...empty()})),answer:choice(Number(i)),explanation:'',evidence:'',evidenceFr:''}))};
 else if(group==='lesen-3')v={title,ads:rows('ANNONCES').map(([id,title,text])=>({id:id.toUpperCase(),title,text,...empty()})),situations:rows('SITUATIONS').map(([i,de])=>({id:Number(i),de,...empty()})),correct:corr};
 else{const letter=get('TEXTE').split(/\n\s*\n/).map(p=>({className:'',tokens:p.split(/(\{\d+\})/).filter(Boolean).map(t=>/^\{\d+\}$/.test(t)?{blank:Number(t.slice(1,-1))}:t)}));const base={title,letter,textTranslation:empty()};if(group==='sprachbausteine-1')v={...base,questions:rows('QUESTIONS').map(([i,...options])=>({id:Number(i),options,correct:options[choice(Number(i))],explanation:empty()}))};else{const words=rows('MOTS').map(([letter,value])=>({letter:letter.toUpperCase(),value}));v={...base,words,questions:Object.entries(corr).map(([i,a])=>({id:Number(i),correct:words.find(w=>w.letter===a)?.value,explanation:empty()}))}};}
 return validateContent(group,v)
}
