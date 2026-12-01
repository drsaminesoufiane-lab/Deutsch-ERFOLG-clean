'use client'

import { useEffect, useId, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useLanguage } from '@/contexts/LanguageContext'
import './birthday.css'

const copy = {
  fr: {label:'Mon anniversaire (facultatif)', month:'Mois', day:'Jour', help:'Indique uniquement ton jour et ton mois pour recevoir une surprise le jour de ton anniversaire. Tu peux retirer cette information à tout moment.', save:'Enregistrer mon anniversaire', saved:'Préférence enregistrée.', error:'Impossible d’enregistrer. Réessaie.', invalid:'Choisis un jour et un mois valides, ou laisse les deux vides.', preview:'Prévisualiser la fête', close:'Fermer l’aperçu', title:'Joyeux anniversaire !', wishes:'Toute l’équipe Deutsch Erfolg te souhaite un merveilleux anniversaire, beaucoup de bonheur, de santé et de réussite dans tes études et tes projets !', dismiss:'Masquer les animations', replay:'Revoir la fête', hide:'Fermer le message'},
  de: {label:'Mein Geburtstag (freiwillig)', month:'Monat', day:'Tag', help:'Gib nur Tag und Monat an, um an deinem Geburtstag eine Überraschung zu erhalten. Du kannst diese Angabe jederzeit entfernen.', save:'Geburtstag speichern', saved:'Einstellung gespeichert.', error:'Speichern fehlgeschlagen. Bitte erneut versuchen.', invalid:'Wähle einen gültigen Tag und Monat oder lasse beide leer.', preview:'Vorschau der Feier', close:'Vorschau schließen', title:'Alles Gute zum Geburtstag!', wishes:'Das gesamte Deutsch-Erfolg-Team wünscht dir einen wunderbaren Geburtstag, viel Glück, Gesundheit und Erfolg beim Lernen und bei deinen Projekten!', dismiss:'Animationen ausblenden', replay:'Feier erneut ansehen', hide:'Nachricht schließen'},
  en: {label:'My birthday (optional)', month:'Month', day:'Day', help:'Share only your day and month to receive a birthday surprise. You can remove this information at any time.', save:'Save my birthday', saved:'Preference saved.', error:'Unable to save. Please try again.', invalid:'Choose a valid day and month, or leave both blank.', preview:'Preview celebration', close:'Close preview', title:'Happy birthday!', wishes:'The entire Deutsch Erfolg team wishes you a wonderful birthday, lots of happiness, good health and success in your studies and projects!', dismiss:'Hide animations', replay:'Replay celebration', hide:'Close message'},
  ar: {label:'عيد ميلادي (اختياري)', month:'الشهر', day:'اليوم', help:'أدخل اليوم والشهر فقط لتتلقى مفاجأة في عيد ميلادك. يمكنك حذف هذه المعلومة في أي وقت.', save:'حفظ عيد ميلادي', saved:'تم حفظ التفضيل.', error:'تعذر الحفظ. يرجى المحاولة مرة أخرى.', invalid:'اختر يوماً وشهراً صحيحين أو اتركهما فارغين.', preview:'معاينة الاحتفال', close:'إغلاق المعاينة', title:'عيد ميلاد سعيد!', wishes:'يتمنى لك فريق Deutsch Erfolg بأكمله عيد ميلاد سعيداً، ودوام الصحة والسعادة والنجاح في دراستك ومشاريعك!', dismiss:'إخفاء المؤثرات', replay:'إعادة الاحتفال', hide:'إغلاق الرسالة'},
} as const
const KEY = 'de_birthday_md'
const ASKED = 'de_birthday_prompt_answered_v1'
const welcome = {
  fr: ['Bienvenue sur Deutsch Erfolg !','Quand est ton anniversaire ?','Notre équipe te réserve une surprise chaque année. Ce choix est facultatif.','Plus tard'],
  de: ['Willkommen bei Deutsch Erfolg!','Wann hast du Geburtstag?','Unser Team hat jedes Jahr eine Überraschung für dich. Die Angabe ist freiwillig.','Später'],
  en: ['Welcome to Deutsch Erfolg!','When is your birthday?','Our team has a surprise for you every year. This is optional.','Later'],
  ar: ['مرحباً بك في Deutsch Erfolg!','متى عيد ميلادك؟','فريقنا يحضّر لك مفاجأة كل عام. الإجابة اختيارية.','لاحقاً'],
} as const
const maxDays = (m: number) => [31,29,31,30,31,30,31,31,30,31,30,31][m-1] || 31
const pad = (n: number) => String(n).padStart(2,'0')
export function validBirthday(value: string) {
  if (!/^\d{2}-\d{2}$/.test(value)) return false
  const [m,d] = value.split('-').map(Number)
  return m>=1 && m<=12 && d>=1 && d<=maxDays(m)
}
export function birthdayInputValid(value: string) { return !value || validBirthday(value) }
export function birthdayError(lang: keyof typeof copy) { return copy[lang].invalid }
export function isBirthday(value: string, now: Date) {
  if (!validBirthday(value)) return false
  const [m,d] = value.split('-').map(Number)
  const leap = new Date(now.getFullYear(),1,29).getMonth() === 1
  return now.getMonth()+1 === m && now.getDate() === (m===2 && d===29 && !leap ? 28 : d)
}
export function BirthdayField({value,onChange,disabled=false}:{value:string;onChange:(v:string)=>void;disabled?:boolean}) {
  const {language} = useLanguage(), t=copy[language]
  const id=useId(), [m='',d='']=value.split('-')
  const months=Array.from({length:12},(_,i)=>new Intl.DateTimeFormat(language,{month:'long',timeZone:'UTC'}).format(new Date(Date.UTC(2024,i,1))))
  function update(month:string,day:string) {onChange(month||day ? `${month}-${day}` : '')}
  return <fieldset className="de-bday-field" disabled={disabled} aria-describedby={id+'-help'}><legend>{t.label}</legend><div className="de-bday-selects"><div><label htmlFor={id+'-month'}>{t.month}</label><select id={id+'-month'} value={m} onChange={e=>{const v=e.target.value;update(v,d&&Number(d)<=maxDays(Number(v))?d:'')}}><option value="">—</option>{months.map((n,i)=><option key={i} value={pad(i+1)}>{n}</option>)}</select></div><div><label htmlFor={id+'-day'}>{t.day}</label><select id={id+'-day'} value={d} onChange={e=>update(m,e.target.value)}><option value="">—</option>{Array.from({length:maxDays(Number(m))},(_,i)=><option key={i} value={pad(i+1)}>{i+1}</option>)}</select></div></div><small id={id+'-help'}>{t.help}</small></fieldset>
}
function Decorations({animated}:{animated:boolean}) {
  const gid=useId().replace(/:/g,'')
  return <div className={'de-bday-art'+(animated?' de-bday-animate':'')} aria-hidden="true">
    <svg className="de-bday-gift" viewBox="0 0 180 170"><defs><linearGradient id={gid+'g'}><stop stopColor="#9c6a25"/><stop offset=".48" stopColor="#f7db8f"/><stop offset="1" stopColor="#c89b43"/></linearGradient></defs><g className="de-bday-float"><path d="M20 100L89 76l73 24-72 27Z" fill="#e8c36f"/><path d="M20 100v47l70 22v-42Z" fill="#a52c4d"/><path d="M90 127v42l72-24v-45Z" fill="#76273f"/><path d="M52 90l23-8 73 24-24 9v43l-23 8v-43Z" fill={'url(#'+gid+'g)'}/><path d="M90 91C14 79 15 12 60 43c20 14 30 48 30 48Zm0 0c76-12 75-79 30-48-20 14-30 48-30 48Z" fill="none" stroke={'url(#'+gid+'g)'} strokeWidth="10" strokeLinecap="round"/><circle cx="90" cy="91" r="11" fill="#efcd77"/></g></svg>
    <svg className="de-bday-cake" viewBox="0 0 160 180"><g className="de-bday-float"><path d="M44 86h72v31H44z" fill="#bb5e70"/><ellipse cx="80" cy="86" rx="36" ry="12" fill="#ffe7d4"/><path d="M26 122h108v33H26z" fill="#873650"/><ellipse cx="80" cy="122" rx="54" ry="15" fill="#efd18a"/><ellipse cx="80" cy="157" rx="65" ry="9" fill="#c59e56"/><path d="M58 85V58m22 25V48m22 37V58" stroke="#d8ae61" strokeWidth="6" strokeLinecap="round"/>{[58,80,102].map((x,i)=><path className="de-bday-flame" key={x} d={`M${x} ${i===1?32:42}q-12 14 0 20q12-6 0-20Z`} fill="#ffb93e"/>)}</g></svg>
    <svg className="de-bday-ribbon" viewBox="0 0 850 75" preserveAspectRatio="none"><path d="M0 0Q140 100 270 14T560 15T850 0" stroke="#d6b56d" strokeWidth="2" fill="none"/>{Array.from({length:17},(_,i)=><path key={i} d={`M${15+i*50} ${i%2?28:18}l26 0-13 24Z`} fill={['#d6b56d','#a52c4d','#345d91','#e9cdda'][i%4]} opacity=".85"/>)}</svg>
    {animated&&Array.from({length:34},(_,i)=><i className="de-bday-confetti" key={i} style={{left:`${(i*37)%100}%`,background:['#D6B56D','#a52c4d','#345d91','#e9cdda'][i%4],animationDelay:`${(i%10)*.17}s`,animationDuration:`${3.8+(i%5)*.4}s`,borderRadius:i%3===0?'50%':'1px'}}/>)}
  </div>
}
function BirthdayCard({name='',preview=false,onClose}:{name?:string;preview?:boolean;onClose?:()=>void}) {
  const {language}=useLanguage(), t=copy[language], [animated,setAnimated]=useState(true),[cycle,setCycle]=useState(0)
  return <section className="de-bday-card" lang={language} dir={language==='ar'?'rtl':'ltr'}><Decorations key={cycle} animated={animated}/><div className="de-bday-message" role="status"><span>DEUTSCH ERFOLG · ✦</span><h2>{t.title}{name?' '+name:''}</h2><p>{t.wishes}</p></div><div className="de-bday-actions"><button type="button" onClick={()=>{if(!animated)setCycle(n=>n+1);setAnimated(v=>!v)}}>{animated?t.dismiss:t.replay}</button>{onClose&&<button type="button" onClick={onClose}>{preview?t.close:t.hide}</button>}</div></section>
}
export function BirthdaySettings() {
  const {language}=useLanguage(),t=copy[language]
  const [value,setValue]=useState(''),[status,setStatus]=useState<'loading'|'ready'|'saving'|'saved'|'error'|'unavailable'>('loading'),[preview,setPreview]=useState(false)
  useEffect(()=>{let alive=true;void supabase.auth.getUser().then(({data,error})=>{if(!alive)return;if(error||!data.user){setStatus('unavailable');return}const v=data.user.user_metadata?.[KEY];setValue(typeof v==='string'&&validBirthday(v)?v:'');setStatus('ready')}).catch(()=>{if(alive)setStatus('unavailable')});return()=>{alive=false}},[])
  async function save(e:React.FormEvent) {e.preventDefault();if(!birthdayInputValid(value)||status==='saving'||status==='loading'||status==='unavailable')return;setStatus('saving');try {const {error}=await supabase.auth.updateUser({data:{[KEY]:value||null,[ASKED]:true}});setStatus(error?'error':'saved')}catch{setStatus('error')}}
  return <><form className="settings-card de-bday-settings" onSubmit={save}><BirthdayField value={value} onChange={v=>{setValue(v);setStatus('ready')}} disabled={status==='loading'||status==='saving'||status==='unavailable'}/>{!birthdayInputValid(value)&&<p role="alert">{t.invalid}</p>}{(status==='saved'||status==='error'||status==='unavailable')&&<p role="status">{status==='saved'?t.saved:t.error}</p>}<button type="submit" disabled={!birthdayInputValid(value)||status==='loading'||status==='saving'||status==='unavailable'}>{t.save}</button><button type="button" onClick={()=>setPreview(v=>!v)}>{preview?t.close:t.preview}</button></form>{preview&&<BirthdayCard preview onClose={()=>setPreview(false)}/>}</>
}
export function BirthdayWelcome({accountId,onSaved}:{accountId:string;onSaved:(date:string)=>void}) {
  const {language}=useLanguage(),t=copy[language],w=welcome[language]
  const [value,setValue]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(false)
  async function finish(skip:boolean) {
    if(busy||(!skip&&!validBirthday(value)))return
    setBusy(true);setError(false)
    try {
      const {data,error:authError}=await supabase.auth.getUser()
      if(authError||data.user?.id!==accountId)throw new Error('Session changed')
      const saved=data.user.user_metadata?.[KEY]
      if(typeof saved==='string'&&validBirthday(saved)){onSaved(saved);return}
      const date=skip?'':value
      const {data:updated,error:saveError}=await supabase.auth.updateUser({data:{[KEY]:date||null,[ASKED]:true}})
      if(saveError||updated.user?.id!==accountId)throw new Error('Save failed')
      onSaved(date)
    }catch{setError(true)}finally{setBusy(false)}
  }
  return <section className="de-bday-card de-bday-welcome" lang={language} dir={language==='ar'?'rtl':'ltr'} aria-label={w[1]}>
    <Decorations animated={true}/>
    <div className="de-bday-welcome-body"><span className="de-bday-welcome-brand">DEUTSCH ERFOLG · ✦</span><h2>{w[0]}</h2><p><strong>{w[1]}</strong></p><p>{w[2]}</p>
    <BirthdayField value={value} onChange={setValue} disabled={busy}/>
    {error&&<p role="alert">{t.error}</p>}
    <div className="de-bday-actions"><button type="button" disabled={busy||!validBirthday(value)} onClick={()=>void finish(false)}>{t.save}</button><button type="button" disabled={busy} onClick={()=>void finish(true)}>{w[3]}</button></div></div>
  </section>
}
type BirthdayAccount={id:string;date:string;name:string;answered:boolean}
/* DE_BIRTHDAY_V12 */
export default function BirthdayCelebration({showWelcome=true}:{showWelcome?:boolean}) {
  const [birthday,setBirthday]=useState<BirthdayAccount|null>(null), [now,setNow]=useState(()=>new Date()),[closed,setClosed]=useState(false)
  useEffect(()=>{let alive=true;let version=0;async function load(){const v=++version;try{const {data,error}=await supabase.auth.getUser();if(!alive||v!==version)return;const user=data.user;if(error||!user){setBirthday(null);return}const raw=user.user_metadata?.[KEY];const date=typeof raw==='string'&&validBirthday(raw)?raw:'';const {data:profile,error:pe}=await supabase.from('profiles').select('role,full_name').eq('id',user.id).maybeSingle();if(!alive||v!==version)return;if(pe||!profile||(profile.role!=='student'&&!(profile.role==='admin'&&validBirthday(date)))){if(pe)console.warn('[Birthday] Profile unavailable:',pe.message);setBirthday(null);return}setBirthday({id:user.id,date,answered:user.user_metadata?.[ASKED]===true,name:typeof profile.full_name==='string'?profile.full_name.trim().split(/\s+/)[0]:''})}catch{if(alive&&v===version)setBirthday(null)}}void load();const {data:{subscription}}=supabase.auth.onAuthStateChange((event)=>{if(event==='SIGNED_OUT'){version++;setBirthday(null)}else if(event==='USER_UPDATED'||event==='SIGNED_IN')window.setTimeout(()=>{if(alive)void load()},0)});const refresh=()=>{setNow(new Date());void load()};window.addEventListener('focus',refresh);const timer=window.setInterval(()=>setNow(new Date()),30000);return()=>{alive=false;subscription.unsubscribe();window.removeEventListener('focus',refresh);window.clearInterval(timer)}},[])
  const year=now.getFullYear()
  const storageKey=birthday?`de_birthday_seen_${birthday.id}_${year}`:''
  useEffect(()=>{try{setClosed(!!storageKey&&localStorage.getItem(storageKey)==='1')}catch{setClosed(false)}},[storageKey])
  const {language}=useLanguage(),t=copy[language]
  if(!birthday)return null
  if(showWelcome&&!birthday.date&&!birthday.answered)return <BirthdayWelcome key={birthday.id} accountId={birthday.id} onSaved={date=>setBirthday(old=>old?.id===birthday.id?{...old,date,answered:true}:old)}/>
  if(!isBirthday(birthday.date,now))return null
  if(closed)return <div className="de-bday-reopen"><button type="button" onClick={()=>{try{localStorage.removeItem(storageKey)}catch{}setClosed(false)}}>🎁 {t.title} · {t.replay}</button></div>
  return <BirthdayCard name={birthday.name} onClose={()=>{try{localStorage.setItem(storageKey,'1')}catch{}setClosed(true)}}/>
}
