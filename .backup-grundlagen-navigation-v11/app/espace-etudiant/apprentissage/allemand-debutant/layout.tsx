'use client'
import Link from 'next/link'
import type {ReactNode} from 'react'
import {useLanguage} from '@/contexts/LanguageContext'
export default function BeginnerPathLayout({children}:{children:ReactNode}){
 const {language}=useLanguage();const label=({fr:'Retour au parcours Apprendre l’allemand',de:'Zurück zum Deutsch-Lernweg',en:'Back to the German learning path',ar:'العودة إلى مسار تعلّم الألمانية'} as Record<string,string>)[language]||'Zurück zum Deutsch-Lernweg';
 return <><div style={{padding:'12px 24px 0',fontFamily:'var(--de-sans,inherit)'}}><Link href="/espace-etudiant/apprentissage/grundlagen" style={{display:'inline-flex',alignItems:'center',gap:8,minHeight:40,color:'var(--de-navy,var(--de-school-c-192b43,#30363b))',fontWeight:600,fontSize:14,textDecoration:'none'}}>← {label}</Link></div>{children}</>
}
