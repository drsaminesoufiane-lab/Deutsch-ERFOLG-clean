'use client'
import {useId} from 'react'
import {Award,Shield,Medal,Trophy,Gem,Crown,Star,BookOpen,Flame,Mic,Zap,Target,CalendarDays} from 'lucide-react'
export const ranks=[
 {id:'starter',name:'Starter',xp:100,coins:10,color:'#ba9371',icon:Shield},
 {id:'bronze',name:'Bronze',xp:500,coins:25,color:'#b7804e',icon:Award,avatar:'fox'},
 {id:'silver',name:'Silver',xp:1500,coins:50,color:'#a9b9c8',icon:Medal,avatar:'owl'},
 {id:'gold',name:'Gold',xp:3000,coins:100,color:'#d6b56d',icon:Trophy,avatar:'knight'},
 {id:'platinum',name:'Platinum',xp:7500,coins:200,color:'#80b0b5',icon:Gem,avatar:'lion'},
 {id:'diamond',name:'Diamond',xp:15000,coins:300,color:'#8bb8e6',icon:Gem,avatar:'dragon'},
 {id:'master',name:'Master',xp:30000,coins:500,color:'#ad92dd',icon:Crown,avatar:'phoenix'},
 {id:'elite',name:'Elite',xp:50000,coins:750,color:'#e1c68e',icon:Shield,avatar:'elite'},
 {id:'legend',name:'Legend',xp:100000,coins:1000,color:'#f2d78b',icon:Crown,avatar:'legend'},
]
export const achievements=[
 {id:'first_extra',name:'Extra-Kick Meister',coins:10,icon:BookOpen,desc:['Premier Extra-Kick à 100/100','Erster Extra-Kick mit 100/100','First Extra-Kick with 100/100','أول تمرين إضافي بنتيجة 100/100']},
 {id:'combo_master',name:'Combo Meister',coins:25,icon:Zap,desc:['10 réussites parfaites consécutives éligibles au combo','10 perfekte Combo-Erfolge in Folge','10 eligible perfect combo results in a row','عشر نتائج كاملة متتالية مؤهلة للمضاعف']},
 {id:'perfectionist',name:'Perfektionist',coins:0,icon:Target,desc:['50 séries différentes à 100/100','50 verschiedene Serien mit 100/100','50 distinct perfect series','خمسون سلسلة مختلفة بنتيجة كاملة']},
 {id:'sprechmeister',name:'Sprechmeister',coins:0,icon:Mic,desc:['10 séances Sprechen récompensées de 9 minutes ou plus','10 belohnte Sprechsitzungen ab 9 Minuten','10 rewarded speaking sessions of at least 9 minutes','عشر محادثات مكافأة مدتها 9 دقائق على الأقل']},
 {id:'speaking_perfect',name:'Sprechen Star',coins:30,icon:Star,desc:['Première séance Sprechen récompensée à 10/10','Erste belohnte Sprechsitzung mit 10/10','First rewarded speaking session with 10/10','أول محادثة مكافأة بنتيجة 10/10']},
 {id:'days7',name:'Unaufhaltsam',coins:30,icon:Flame,desc:['7 jours consécutifs de pratique réussie','7 erfolgreiche Lerntage in Folge','7 consecutive successful practice days','سبعة أيام متتالية من التدريب الناجح']},
 {id:'days30',name:'Disziplin',coins:100,icon:CalendarDays,desc:['30 jours consécutifs de pratique réussie','30 erfolgreiche Lerntage in Folge','30 consecutive successful practice days','ثلاثون يوماً متتالياً من التدريب الناجح']},
]
export const avatars=[{id:'student',name:'Der Student',rank:''},{id:'studentin',name:'Die Studentin',rank:''},...ranks.filter(r=>r.avatar).map((r,i)=>({id:r.avatar!,name:['Der Fuchs','Der Professor','Der Ritter','Der König','Der Drache','Der Phönix','Der Meister','Die Legende'][i],rank:r.id}))]
// DE_PRESTIGE_V733 — gold official emblem, nine unique rank silhouettes.
export function RankBadge({id,size=24}:{id:string;size?:number}) {
 const r=ranks.find(r=>r.id===id);if(!r)return null;
 return <span className="de73-badge de733-prestige" data-rank={r.id} style={{width:size,height:Math.round(size*160/150)}} title={r.name} role="img" aria-label={r.name}>
  <img className="de733-art" src={'/de-rewards/prestige-v733/'+r.id+'.svg'} width={size} height={Math.round(size*160/150)} alt="" aria-hidden="true" draggable={false}/>
 </span>
}

// Original vector portraits. No network, no third-party images or personal photos.
export function AvatarArt({id='student',size=48}:{id?:string;size?:number}){const g=useId();const human=id==='student'||id==='studentin';const female=id==='studentin';const bird=id==='owl'||id==='phoenix';const royal=id==='lion'||id==='legend';const knight=id==='knight'||id==='elite';const dragon=id==='dragon';const accent= id==='fox'?'#d69055':bird?'#d6b56d':dragon?'#77afda':royal?'#e0b55c':knight?'#b9c6d3':'#d6b56d';return <svg className="de73-avatar-art" width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={avatars.find(a=>a.id===id)?.name||'Avatar'}><defs><clipPath id={g}><circle cx="50" cy="50" r="47"/></clipPath></defs><circle cx="50" cy="50" r="48" fill="#203756" stroke={accent} strokeWidth="2"/><g clipPath={'url(#'+g+')'}><circle cx="50" cy="43" r="31" fill="#365274"/><path d="M8 94Q15 72 38 69h24Q85 72 92 94Z" fill="#0e203a" stroke={accent} strokeWidth="1.4"/>{human?<><path d={female?'M22 68V36Q21 13 50 13t28 24v31L62 75H37Z':'M24 40Q21 13 49 12t28 27L62 49H36Z'} fill={female?'#593e35':'#382d2a'}/><path d="M40 62h20v15l-10 8-10-8Z" fill="#c58e6b"/><ellipse cx="50" cy="43" rx="22" ry="28" fill="#e2b18a"/><path d="M28 37Q24 11 52 12q25 1 24 27L62 27Q43 37 34 28Z" fill={female?'#593e35':'#382d2a'}/><circle cx="42" cy="44" r="2.4" fill="#24232a"/><circle cx="59" cy="44" r="2.4" fill="#24232a"/><path d="M43 56Q50 62 57 56" fill="none" stroke="#9a5949" strokeWidth="2" strokeLinecap="round"/><path d="m30 75 20 14 20-14-6 25H36Z" fill="#faf0d6"/><path d="m46 83 4-4 4 4-2 17h-4Z" fill="#b49760"/></>:knight?<><path d="M24 48V34Q24 15 50 15t26 19v14L66 70H34Z" fill={accent} stroke="#faf1da" strokeWidth="2"/><path d="M31 37H69L66 49H34Z" fill="#12263f"/><path d="M50 18v20m-10 18v10m10-10v10m10-10v10" stroke="#5c7187" strokeWidth="3"/><path d="m28 77 22 9 22-9 5 23H23Z" fill={accent}/></>:bird?<><path d={id==='phoenix'?'M18 48 29 18 46 29 54 9 63 30 82 18 82 52Q76 76 50 77 24 76 18 48Z':'M21 47 17 19 40 30 60 30 83 19 79 47Q78 76 50 78T21 47Z'} fill={accent} stroke="#fff1d1" strokeWidth="1.6"/><circle cx="38" cy="45" r="14" fill="#fbf3da"/><circle cx="62" cy="45" r="14" fill="#fbf3da"/><circle cx="38" cy="45" r="6" fill="#162a45"/><circle cx="62" cy="45" r="6" fill="#162a45"/><path d="m43 57 7 12 7-12Z" fill="#a65c32"/>{id==='owl'&&<path d="M21 22 50 8 79 22 50 35Z" fill="#142944" stroke="#d6b56d" strokeWidth="2"/>}</>:<><path d={royal?'M16 42 20 22 38 14 50 19 63 14 80 22 84 42 78 66 63 81H37L22 66Z':'M20 50 16 13 40 29h20L84 13 80 50Q77 78 50 81 23 78 20 50Z'} fill={royal?'#b77b3a':accent} stroke="#f3d6a1" strokeWidth="1.5"/><path d="M28 42 41 34H59L72 42 68 64 50 77 32 64Z" fill={dragon?'#b5dcf2':'#f6d8a5'}/><path d="m34 44 11 3m21-3-11 3" stroke="#182b43" strokeWidth="4" strokeLinecap="round"/><path d="m44 57 6 5 6-5Z" fill="#263348"/><path d="M50 62v5m-9 0q9 6 18 0" fill="none" stroke="#694836" strokeWidth="1.5"/>{royal&&<path d="m28 28 2-20 11 11 9-15 9 15 11-11 2 20Z" fill="#f7db83" stroke="#8a6129" strokeWidth="1.5"/>}{dragon&&<path d="M21 35 10 21 32 28m47 7 11-14-22 7" fill="#91c9e5" stroke="#d4ebfb"/>}</>}</g><circle cx="50" cy="50" r="47" fill="none" stroke={accent} strokeWidth="1.5"/></svg>}
