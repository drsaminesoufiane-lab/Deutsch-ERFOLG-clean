'use client'
import { useLanguage } from '@/contexts/LanguageContext'
const labels={fr:'Préférences de cookies',de:'Cookie-Einstellungen',en:'Cookie preferences',ar:'تفضيلات ملفات تعريف الارتباط'} as const
export default function CookiePreferencesButton(){
 const {language}=useLanguage()
 return <button type="button" onClick={()=>window.dispatchEvent(new Event('de-cookie-preferences-open'))} style={{display:'inline-flex',alignItems:'center',margin:'8px 0',padding:'4px 0',font:'inherit',fontSize:12,color:'inherit',background:'transparent',border:0,textDecoration:'underline',cursor:'pointer',position:'static'}}>{labels[language]||labels.de}</button>
}
