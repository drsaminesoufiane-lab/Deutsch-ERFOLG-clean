'use client'
import type {ReactNode} from 'react'
import {useLanguage} from '@/contexts/LanguageContext'
import FloatingBack from '../grundlagen/FloatingBack'
export default function BeginnerPathLayout({children}:{children:ReactNode}){
 const {language}=useLanguage();const label=({fr:'Retour aux cours',de:'Zurück zu den Kursen',en:'Back to courses',ar:'العودة إلى الدروس'} as Record<string,string>)[language]||'Zurück zu den Kursen';
 return <><FloatingBack href="/espace-etudiant/apprentissage/grundlagen?view=courses" label={label}/><div className="dg11-beginner-frame"><header className="dg16-sticky"><h1>{({fr:"Allemand débutant A1",de:"Deutsch für Anfänger A1",en:"German for beginners A1",ar:"الألمانية للمبتدئين A1"} as Record<string,string>)[language]||"Deutsch für Anfänger A1"}</h1></header>{children}</div></>
}
