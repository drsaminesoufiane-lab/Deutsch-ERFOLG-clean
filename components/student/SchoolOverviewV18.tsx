'use client'
import type {ReactNode} from 'react'
import {School,Wallet,Mail} from 'lucide-react'
import {useLanguage} from '@/contexts/LanguageContext'
const words={fr:['Mon école','Mon espace de scolarité','Scolarité','Invitations'],de:['Meine Schule','Mein Schulbereich','Schulgeld','Einladungen'],en:['My school','My school space','Tuition','Invitations'],ar:['مدرستي','فضاء الدراسة','الرسوم الدراسية','الدعوات']} as const
export default function SchoolOverview({brand,payments,invitations}:{brand:ReactNode;payments:ReactNode;invitations:ReactNode}){const {language}=useLanguage(),t=words[language]||words.de;return <main className="de18-school" dir={language==='ar'?'rtl':'ltr'}><header className="de18-school-title"><span className="de18-school-icon"><School size={26}/></span><div><small>DEUTSCH ERFOLG · CAMPUS</small><h1>{t[0]}</h1><p>{t[1]}</p></div></header><div className="de18-school-brand">{brand}</div><div className="de18-school-grid"><section className="de18-school-card de18-payments"><h2><Wallet size={21}/>{t[2]}</h2>{payments}</section><section className="de18-school-card de18-invites"><h2><Mail size={21}/>{t[3]}</h2>{invitations}</section></div></main>}
