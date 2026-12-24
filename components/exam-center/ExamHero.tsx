import type {ReactNode} from 'react'
import s from './center.module.css'

export function ExamHero({eyebrow,title,description,aside}:{eyebrow:ReactNode;title:ReactNode;description:ReactNode;aside?:ReactNode}){
 return <header className={s.centerHero}>
  <div className={s.centerHeroCopy}><div className={s.centerHeroEyebrow}>{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>
  {aside&&<div className={s.centerHeroAside}>{aside}</div>}
 </header>
}
export function HeroStat({value,label}:{value:ReactNode;label:ReactNode}){
 return <div className={s.centerHeroStat}><strong>{value}</strong><span>{label}</span></div>
}
