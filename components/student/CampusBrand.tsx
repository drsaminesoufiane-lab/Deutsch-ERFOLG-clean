'use client'
import {createContext,useContext,useEffect,useState,type CSSProperties,type ReactNode} from 'react'
import Link from 'next/link'
import {School,Trophy} from 'lucide-react'
import {supabase} from '@/lib/supabase'
import {useLanguage} from '@/contexts/LanguageContext'
import {campusPalettes,campusTokens} from './CampusThemeTokens'
export type SchoolBrand={id:string;name:string;logo:string|null;theme:string;class:string|null;level:string|null;teacher:string|null}
export type Scope='class'|'level'|'school'|'groups'
export type Period='week'|'month'|'all'
export type Rank={name:string;position:number;xp:number;is_me?:boolean}
export type Ranking={participating:boolean;entries:Rank[];me?:Rank|null;total?:number}
export const campusCopy={
 fr:{school:'Mon école',class:'Ma classe',level:'Mon niveau',teacher:'Professeur',ranking:'Classement de mon école',week:'Cette semaine',month:'Ce mois',all:'Depuis mon affiliation',groups:'Compétition des classes',view:'Voir le classement',choose:'Choisir mon établissement',loading:'Chargement…',noRank:'Non classé',notParticipating:'Active ta participation à la League',unavailable:'Classement indisponible',empty:'Aucun classement disponible',general:'League générale',name:'Participant',rank:'Rang',me:'Moi',xp:'XP',back:'Mon école',noSchool:'Aucune affiliation active',avg:'XP moyens'},
 de:{school:'Meine Schule',class:'Meine Klasse',level:'Mein Niveau',teacher:'Lehrkraft',ranking:'Schulrangliste',week:'Diese Woche',month:'Diesen Monat',all:'Seit meinem Schulbeitritt',groups:'Klassenwettbewerb',view:'Rangliste ansehen',choose:'Meine Schule auswählen',loading:'Wird geladen…',noRank:'Ohne Platzierung',notParticipating:'Aktiviere deine Teilnahme an der Liga',unavailable:'Rangliste nicht verfügbar',empty:'Keine Rangliste verfügbar',general:'Gesamtliga',name:'Teilnehmende',rank:'Rang',me:'Ich',xp:'XP',back:'Meine Schule',noSchool:'Keine aktive Schulzugehörigkeit',avg:'Ø XP'},
 en:{school:'My school',class:'My class',level:'My level',teacher:'Teacher',ranking:'School leaderboard',week:'This week',month:'This month',all:'Since joining my school',groups:'Class competition',view:'View leaderboard',choose:'Choose my school',loading:'Loading…',noRank:'Not ranked',notParticipating:'Enable your League participation',unavailable:'Leaderboard unavailable',empty:'No ranking available',general:'Overall League',name:'Participant',rank:'Rank',me:'Me',xp:'XP',back:'My school',noSchool:'No active school membership',avg:'Average XP'},
 ar:{school:'مدرستي',class:'قسمي',level:'مستواي',teacher:'الأستاذ',ranking:'ترتيب مدرستي',week:'هذا الأسبوع',month:'هذا الشهر',all:'منذ انضمامي للمدرسة',groups:'مسابقة الأقسام',view:'عرض الترتيب',choose:'اختر مدرستك',loading:'جارٍ التحميل…',noRank:'غير مصنف',notParticipating:'فعّل مشاركتك في الدوري',unavailable:'الترتيب غير متاح',empty:'لا يوجد ترتيب متاح',general:'الدوري العام',name:'المشارك',rank:'الترتيب',me:'أنا',xp:'XP',back:'مدرستي',noSchool:'لا يوجد ارتباط نشط بمدرسة',avg:'متوسط XP'}
} as const
export function useCampusBrand(){
 // V490: only the authenticated account's current affiliations determine the theme.
 const [schools,setSchools]=useState<SchoolBrand[]>([])
 useEffect(()=>{
  let live=true,version=0;let currentUser:string|null=null
  let pending:ReturnType<typeof setTimeout>|undefined
  async function load(){
   if(!live||!currentUser)return
   const user=currentUser,v=++version
   try{
    const {data,error}=await supabase.rpc('campus_student_brand')
    if(!live||v!==version||user!==currentUser)return
    if(error||!Array.isArray(data)){setSchools([]);return}
    setSchools(data as SchoolBrand[])
   }catch{if(live&&v===version&&user===currentUser)setSchools([])}
  }
  function changed(){if(live&&currentUser)void load()}
  function visibility(){if(document.visibilityState==='visible')changed()}
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{
   const id=session?.user?.id??null
   if(id!==currentUser){currentUser=id;++version;setSchools([])}
   if(pending!==undefined)clearTimeout(pending)
   if(id)pending=setTimeout(changed,0)
  })
  // No dependency on contract or PRO state; retry on focus, reconnect and a short interval.
  window.addEventListener('de-campus-invitations-changed',changed)
  window.addEventListener('focus',changed)
  window.addEventListener('online',changed)
  document.addEventListener('visibilitychange',visibility)
  const timer=window.setInterval(changed,10000)
  return()=>{live=false;++version;currentUser=null;if(pending!==undefined)clearTimeout(pending);window.clearInterval(timer);window.removeEventListener('de-campus-invitations-changed',changed);window.removeEventListener('focus',changed);window.removeEventListener('online',changed);document.removeEventListener('visibilitychange',visibility);subscription.unsubscribe()}
 },[]);return schools
}
type BrandContext={schools:SchoolBrand[];school:SchoolBrand|null;select:(id:string)=>void}
const Context=createContext<BrandContext>({schools:[],school:null,select:()=>{}})
export const useSchoolTheme=()=>useContext(Context)
export function CampusStudentTheme({children}:{children:ReactNode}){
 const schools=useCampusBrand();const [selected,select]=useState('');const school=schools.find(s=>s.id===selected)??schools[0]??null
 const key=school&&Object.prototype.hasOwnProperty.call(campusPalettes,school.theme)?school.theme:'navy'
 const palette=campusPalettes[key]??campusPalettes.navy
 const style=school?{...campusTokens[key],'--de-campus-primary':palette[0],'--de-campus-accent':palette[1]} as CSSProperties:undefined
 return <Context.Provider value={{schools,school,select}}><div className="student-global-layout" data-campus-theme={school?key:undefined} style={style}>{children}</div></Context.Provider>
}
export function useCampusRanking(id:string,scope:Scope,period:Period){
 const key=`${id}/${scope}/${period}`;const [state,setState]=useState<{key:string;data:Ranking|null;error:boolean}|null>(null)
 useEffect(()=>{if(!id)return;let live=true,version=0;async function load(){const v=++version;try{const {data,error}=await supabase.rpc('campus_league',{p_school:id,p_scope:scope,p_period:period});if(live&&v===version)setState({key,data:!error&&data?data as Ranking:null,error:!!error||!data})}catch{if(live&&v===version)setState({key,data:null,error:true})}}void load();const timer=window.setInterval(()=>void load(),60000);return()=>{live=false;window.clearInterval(timer)}},[id,scope,period,key]);return state?.key===key?state:null
}
export function SchoolSelector(){const {schools,school,select}=useSchoolTheme();const {language}=useLanguage();const t=campusCopy[language]||campusCopy.de;if(schools.length<2)return null;return <select className="de-campus-school-select" aria-label={t.choose} value={school?.id||''} onChange={e=>select(e.target.value)}>{schools.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select>}
export default function CampusBrand({compact=false}:{compact?:boolean}){
 const {school}=useSchoolTheme();const {language,isRTL}=useLanguage();const t=campusCopy[language]||campusCopy.de;const id=school?.id||''
 const a=useCampusRanking(id,'class','week'),b=useCampusRanking(id,'level','week'),c=useCampusRanking(id,'school','week')
 if(!school)return null
 const format=(n:number)=>n.toLocaleString(language)
 const rank=(s:typeof a)=>s?.data?.me?.position!=null?'#'+format(s.data.me.position):'—'
 return <section className={'de-campus-brand'+(compact?' de-campus-brand-compact':'')} dir={isRTL?'rtl':'ltr'} aria-label={t.school}>
 <div className="de-campus-brand-identity">{school.logo?<img src={school.logo} alt="" width={56} height={56}/>:<span className="de-campus-brand-fallback"><School size={30}/></span>}<div><small>{t.school}</small><strong>{school.name}</strong><span>{[school.class,school.level].filter(Boolean).join(' · ')}{school.teacher?' · '+t.teacher+': '+school.teacher:''}</span></div></div>
 <SchoolSelector/>
 <div className="de-campus-brand-ranking"><div className="de-campus-brand-heading"><Trophy size={17}/><strong>{t.ranking}</strong><small>{t.week}</small></div><div className="de-campus-brand-ranks">{([{label:t.class,data:a},{label:t.level,data:b},{label:t.school,data:c}]).map(r=><div key={r.label} title={r.data?.error?t.unavailable:r.data?.data?.me?'':r.data?t.noRank:t.loading}><small>{r.label}</small><b dir="ltr">{rank(r.data)}</b></div>)}<div><small>XP</small><b dir="ltr">{c?.data?.me?.xp!=null?format(c.data.me.xp):'—'}</b></div></div>{c?.data?.participating===false&&<Link href="/espace-etudiant/classement">{t.notParticipating}</Link>}<Link href="/espace-etudiant/mon-ecole/classement">{t.view} →</Link></div>
 </section>
}
