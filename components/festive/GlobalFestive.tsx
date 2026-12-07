'use client'
import {useEffect,useState} from 'react'
import {usePathname} from 'next/navigation'
import {useLanguage} from '@/contexts/LanguageContext'
import SignatureDecor from '@/app/administration/parametres/apparence/signature-decor'
import {festivals,localDate,newYear,Particles,type Lang} from './calendar'
import {confirmedDates,globalFestivalsEnabled} from './settings'
import {FESTIVE_PREFERENCES_EVENT,readFestivePreferences,type FestivePreferences} from './preferences'
import './global-festive.css'
export default function GlobalFestive(){
 const path=usePathname()||'/'
 const {language}=useLanguage();const explicit=path.match(/^\/apprendre-allemand\/(fr|de|en|ar)(?:\/|$)/)?.[1] as Lang|undefined
 const lang=explicit||language
 const [date,setDate]=useState(''),[prefs,setPrefs]=useState<FestivePreferences>({international:true,germany:true,morocco:true,islamic:false,christian:false,motion:true})
 useEffect(()=>{const refresh=()=>{setDate(localDate());setPrefs(readFestivePreferences())};refresh();const timer=window.setInterval(()=>setDate(localDate()),30000);window.addEventListener('focus',refresh);window.addEventListener('storage',refresh);window.addEventListener(FESTIVE_PREFERENCES_EVENT,refresh);return()=>{window.clearInterval(timer);window.removeEventListener('focus',refresh);window.removeEventListener('storage',refresh);window.removeEventListener(FESTIVE_PREFERENCES_EVENT,refresh)}},[])
 const md=date.slice(5);const active=date?festivals.filter(e=>{const group=e.group==='religious'?(e.id==='christmas'?'christian':'islamic'):e.group;if(!prefs[group])return false;if(e.id==='newyear')return md==='12-31'||(md>='01-01'&&md<='01-03');if(e.id==='christmas')return md>='12-20'&&md<='12-26';return e.date===md||!!confirmedDates[e.id]?.some(d=>date>=d.start&&date<=d.end)}):[]
 // Prefer single-day national and religious celebrations over long seasonal ranges.
 const festival=active.find(e=>e.id!=='ramadan'&&e.id!=='christmas')||active[0]
 const quiet=!prefs.motion||/(?:examens|meistertraining|extra-kick|test)(?:\/|$)/i.test(path)
 // The private studio must not receive a second overlay.
 if(!globalFestivalsEnabled||!date||path.startsWith('/administration/parametres/apparence'))return null
 return <><div className="de-fest-global" aria-hidden="true">{festival&&<><SignatureDecor key={festival.id} id={festival.id} intensity={2} paused={quiet}/>{!quiet&&<Particles festival={festival} intensity={2} paused={false}/>}</>}</div>{festival&&<div className="de-fest-global-greeting" lang={lang} dir={lang==='ar'?'rtl':'ltr'}>{festival.greeting[lang].replace('{year}',String(newYear(date)))}</div>}</>
}
