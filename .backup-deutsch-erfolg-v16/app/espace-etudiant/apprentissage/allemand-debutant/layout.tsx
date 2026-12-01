'use client'
import type {ReactNode} from 'react'
import {useLanguage} from '@/contexts/LanguageContext'
import FloatingBack from '../grundlagen/FloatingBack'
export default function BeginnerPathLayout({children}:{children:ReactNode}){
 const {language}=useLanguage();const label=({fr:'Retour aux cours',de:'Zurück zu den Kursen',en:'Back to courses',ar:'العودة إلى الدروس'} as Record<string,string>)[language]||'Zurück zu den Kursen';
 return <><FloatingBack href="/espace-etudiant/apprentissage/grundlagen?view=courses" label={label}/><div className="dg11-beginner-frame">{children}</div></>
}
