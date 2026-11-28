'use client'
import {useRef,useState} from 'react'
import Link from 'next/link'
import {LogOut,ShieldCheck} from 'lucide-react'
import {supabase} from '@/lib/supabase'
import DeutschErfolgBrandLogo from './DeutschErfolgBrandLogo'
import {useCampus} from '@/app/campus/CampusLanguage'
import './de-section-brand.css'
type Area='student'|'admin'|'campus'
const copies={fr:['Quitter Campus ?','Vous allez fermer votre session Campus sur cet appareil et revenir à la page de connexion.','Rester dans Campus','Se déconnecter','Déconnexion en cours…','Impossible de se déconnecter. Réessayez.'],de:['Campus verlassen?','Sie werden auf diesem Gerät abgemeldet und zur Anmeldeseite weitergeleitet.','In Campus bleiben','Abmelden','Abmeldung läuft…','Abmeldung fehlgeschlagen. Bitte erneut versuchen.'],en:['Leave Campus?','You will be signed out on this device and returned to the Campus sign-in page.','Stay in Campus','Sign out','Signing out…','Unable to sign out. Please try again.'],ar:['مغادرة كامبوس؟','سيتم تسجيل خروجك على هذا الجهاز وإعادتك إلى صفحة تسجيل الدخول.','البقاء في كامبوس','تسجيل الخروج','جارٍ تسجيل الخروج…','تعذر تسجيل الخروج. حاول مرة أخرى.']}
export default function SectionBrand({area,compact=false}:{area:Area;compact?:boolean}){
 const {lang}=useCampus();const tr=copies[lang]||copies.fr;const dialog=useRef<HTMLDialogElement>(null);const [busy,setBusy]=useState(false),[error,setError]=useState('');
 const label=area==='student'?'ESPACE ÉTUDIANT':area==='admin'?'ADMINISTRATION':'CAMPUS'
 const mark=<><DeutschErfolgBrandLogo size={compact?42:76}/>{area==='campus' && <span className="de-section-brand-label">{label}</span>}</>
 const cls='de-section-brand de-section-brand--'+area+(compact?' de-section-brand--compact':'')
 async function leave(){if(busy)return;setBusy(true);setError('');try{const {error:e}=await supabase.auth.signOut({scope:'local'});if(e)throw e;window.location.replace('/campus/connexion')}catch{setError(tr[5]);setBusy(false)}}
 if(area!=='campus')return <Link href="/" className={cls} aria-label={label+' — Accueil Deutsch Erfolg'}>{mark}</Link>
 return <><button type="button" className={cls} aria-label={tr[0]} onClick={e=>{e.preventDefault();e.stopPropagation();setError('');dialog.current?.showModal()}}>{mark}</button><dialog ref={dialog} className="de-campus-exit" dir={lang==='ar'?'rtl':'ltr'} aria-labelledby="de-campus-exit-title" onCancel={e=>{if(busy)e.preventDefault()}}><div className="de-campus-exit-mark"><ShieldCheck size={29}/></div><h2 id="de-campus-exit-title">{tr[0]}</h2><p>{tr[1]}</p>{error&&<p role="alert" className="de-campus-exit-error">{error}</p>}<div className="de-campus-exit-actions"><button type="button" autoFocus disabled={busy} onClick={e=>{e.preventDefault();e.stopPropagation();dialog.current?.close()}}>{tr[2]}</button><button type="button" disabled={busy} onClick={e=>{e.preventDefault();e.stopPropagation();void leave()}}><LogOut size={17}/>{busy?tr[4]:tr[3]}</button></div></dialog></>
}
