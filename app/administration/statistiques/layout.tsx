'use client'
import type {ReactNode} from 'react'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {BarChart3,ArrowUpRight} from 'lucide-react'
import {useAdmin} from '../admin-context'
import './acquisition/acquisition.css'
export default function StatisticsLayout({children}:{children:ReactNode}){
 const path=usePathname();const {language,owner}=useAdmin()
 const labels={fr:['Acquisition & Trafic','Visiteurs, sources, inscriptions et statistiques en direct'],de:['Akquisition & Traffic','Besucher, Quellen, Anmeldungen und Echtzeitdaten'],en:['Acquisition & Traffic','Visitors, sources, registrations and realtime statistics'],ar:['الاستقطاب وحركة الزيارات','الزوار والمصادر والتسجيلات والإحصائيات الفورية']}
 const t=labels[language]||labels.fr
 return <>{owner&&(path==='/administration/statistiques'||path==='/administration/statistiques/')&&<Link className="de-acq-entry" href="/administration/statistiques/acquisition"><BarChart3 size={28}/><span><strong>{t[0]}</strong><small>{t[1]}</small></span><ArrowUpRight size={22}/></Link>}{children}</>
}
