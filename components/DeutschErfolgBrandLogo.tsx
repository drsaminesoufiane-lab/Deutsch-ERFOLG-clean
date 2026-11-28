'use client'
import {usePathname} from 'next/navigation'
import './de-adaptive-logo.css'

/** Two transparent colour layers from the official artwork, plus the original ribbon. */
export default function DeutschErfolgBrandLogo({size=48}:{size?:number}) {
  const path = usePathname() || ''
  const white = /^\/(?:espace-etudiant|administration)(?:\/|$)/.test(path)
  return <span className={white ? 'de-adaptive-logo de-adaptive-logo--white' : 'de-adaptive-logo'} role="img" aria-label="Deutsch Erfolg" style={{width:size,height:size}}>
    <img className="de-adaptive-logo-original" src="/deutsch-erfolg-logo-officiel.webp" alt="" aria-hidden="true" width={size} height={size}/>
    <span className="de-adaptive-logo-layer de-adaptive-logo-ink" aria-hidden="true"/>
    <span className="de-adaptive-logo-layer de-adaptive-logo-gold" aria-hidden="true"/>
    <span className="de-adaptive-logo-layer de-adaptive-logo-detail" aria-hidden="true"/>
  </span>
}
