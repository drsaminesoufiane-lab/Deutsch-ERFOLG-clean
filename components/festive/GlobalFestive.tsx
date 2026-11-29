'use client'
import {useEffect,useState} from 'react'
import {usePathname} from 'next/navigation'
import {useLanguage} from '@/contexts/LanguageContext'
import SignatureDecor from '@/app/administration/parametres/apparence/signature-decor'
import {festivals,localDate,newYear,Particles,type Lang} from './calendar'
import {confirmedDates,globalFestivalsEnabled} from './settings'
import './global-festive.css'
type Preferences={international:boolean;germany:boolean;morocco:boolean;islamic:boolean;christian:boolean;motion:boolean}
const initial:Preferences={international:true,germany:true,morocco:true,islamic:false,christian:false,motion:true}
const key='de_festive_preferences_v1'
const labels:Record<Lang,Record<keyof Preferences|'settings'|'close',string>>={
 fr:{international:'Fêtes internationales',germany:'Fêtes allemandes',morocco:'Fêtes marocaines',islamic:'Fêtes musulmanes',christian:'Fêtes chrétiennes',motion:'Animations',settings:'Décorations festives',close:'Fermer'},
 de:{international:'Internationale Feste',germany:'Deutsche Feste',morocco:'Marokkanische Feste',islamic:'Muslimische Feste',christian:'Christliche Feste',motion:'Animationen',settings:'Festdekoration',close:'Schließen'},
 en:{international:'International events',germany:'German holidays',morocco:'Moroccan holidays',islamic:'Muslim holidays',christian:'Christian holidays',motion:'Animations',settings:'Festive decorations',close:'Close'},
 ar:{international:'المناسبات الدولية',germany:'الأعياد الألمانية',morocco:'الأعياد المغربية',islamic:'الأعياد الإسلامية',christian:'الأعياد المسيحية',motion:'الحركات المتحركة',settings:'زينة المناسبات',close:'إغلاق'},
}
const preferenceKeys=Object.keys(initial) as (keyof Preferences)[]
function readPrefs():Preferences{try{const s=JSON.parse(localStorage.getItem(key)||'{}');return Object.fromEntries(preferenceKeys.map(k=>[k,typeof s[k]==='boolean'?s[k]:initial[k]])) as Preferences}catch{return initial}}
export default function GlobalFestive(){
 const path=usePathname()||'/'
 const {language}=useLanguage();const explicit=path.match(/^\/apprendre-allemand\/(fr|de|en|ar)(?:\/|$)/)?.[1] as Lang|undefined
 const lang=explicit||language;const t=labels[lang]||labels.de
 const [date,setDate]=useState(''),[prefs,setPrefs]=useState<Preferences>(initial),[open,setOpen]=useState(false)
 useEffect(()=>{const refresh=()=>{setDate(localDate());setPrefs(readPrefs())};refresh();const timer=window.setInterval(()=>setDate(localDate()),30000);window.addEventListener('focus',refresh);window.addEventListener('storage',refresh);return()=>{window.clearInterval(timer);window.removeEventListener('focus',refresh);window.removeEventListener('storage',refresh)}},[])
 function change(k:keyof Preferences,value:boolean){const updated={...prefs,[k]:value};setPrefs(updated);try{localStorage.setItem(key,JSON.stringify(updated))}catch{}}
 const md=date.slice(5);const active=date?festivals.filter(e=>{const group=e.group==='religious'?(e.id==='christmas'?'christian':'islamic'):e.group;if(!prefs[group])return false;if(e.id==='newyear')return md==='12-31'||(md>='01-01'&&md<='01-03');if(e.id==='christmas')return md>='12-20'&&md<='12-26';return e.date===md||!!confirmedDates[e.id]?.some(d=>date>=d.start&&date<=d.end)}):[]
 // Prefer single-day national and religious celebrations over long seasonal ranges.
 const festival=active.find(e=>e.id!=='ramadan'&&e.id!=='christmas')||active[0]
 const quiet=!prefs.motion||/(?:examens|meistertraining|extra-kick|test)(?:\/|$)/i.test(path)
 // The private studio must not receive a second overlay.
 if(!globalFestivalsEnabled||!date||path.startsWith('/administration/parametres/apparence'))return null
 return <><div className="de-fest-global" aria-hidden="true">{festival&&<><SignatureDecor key={festival.id} id={festival.id} intensity={2} paused={quiet}/>{!quiet&&<Particles festival={festival} intensity={2} paused={false}/>}</>}</div>{festival&&<div className="de-fest-global-greeting" lang={lang} dir={lang==='ar'?'rtl':'ltr'}>{festival.greeting[lang].replace('{year}',String(newYear(date)))}</div>}
 <div className="de-fest-global-controls" lang={lang} dir={lang==='ar'?'rtl':'ltr'}><button type="button" title={t.settings} aria-label={t.settings} aria-expanded={open} onClick={()=>setOpen(v=>!v)}>✦</button>{open&&<section aria-label={t.settings}><strong>{t.settings}</strong>{preferenceKeys.map(k=><label key={k}><input type="checkbox" checked={prefs[k]} onChange={e=>change(k,e.target.checked)}/>{t[k]}</label>)}<button type="button" onClick={()=>setOpen(false)}>{t.close}</button></section>}</div></>
}
