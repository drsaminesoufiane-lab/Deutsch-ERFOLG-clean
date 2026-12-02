'use client'
import type {ReactNode} from 'react'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {BarChart3,Trophy,Medal,School} from 'lucide-react'
import {useLanguage} from '@/contexts/LanguageContext'
import {useSchoolTheme} from '@/components/student/CampusBrand'
const b='/espace-etudiant/resultats';const copy={fr:['Résultats généraux','League','Badges & récompenses','Classement Campus'],de:['Ergebnisse','League','Abzeichen & Belohnungen','Campus-Rangliste'],en:['General results','League','Badges & rewards','Campus ranking'],ar:['النتائج العامة','الترتيب','الشارات والمكافآت','ترتيب المدرسة']} as const
export function ResultsTabsV73({children}:{children:ReactNode}){const path=usePathname(),{language}=useLanguage(),{schools}=useSchoolTheme(),t=copy[language as keyof typeof copy]||copy.de;const items=[{href:b,text:t[0],Icon:BarChart3},{href:b+'/league',text:t[1],Icon:Trophy},{href:b+'/rewards',text:t[2],Icon:Medal}];return <div className="de73-results-layout"><nav className="de73-results-tabs" aria-label={t[0]}>{items.map(({href,text,Icon})=><Link key={href} href={href} aria-current={(href===b?path===b:path.startsWith(href))?'page':undefined}><Icon size={18}/><span>{text}</span></Link>)}</nav>{path===b+'/league'&&schools.length>0&&<div className="de73-league-switch"><Link href={b+'/league'} aria-current="page"><Trophy size={15}/>League</Link><Link href={b+'/league/campus'}><School size={15}/>{t[3]}</Link></div>}{path.startsWith(b+'/league/campus')&&schools.length>0&&<div className="de73-league-switch"><Link href={b+'/league'}><Trophy size={15}/>League</Link><Link href={b+'/league/campus'} aria-current="page"><School size={15}/>{t[3]}</Link></div>}{children}</div>}
