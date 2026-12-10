'use client'
import {arenaRpc} from '@/lib/arena/client'
import {useEffect,useState} from 'react'
import {supabase} from '@/lib/supabase'
const words={
 fr:{announcement:'Nouvelle compétition : inscriptions ouvertes',reminder:'Rappel : inscrivez-vous à la compétition',confirm:'Confirmez votre présence',ready:'Compétition imminente : ouvrir la salle',cancelled:'Compétition annulée'},
 de:{announcement:'Neuer Wettbewerb: Anmeldung offen',reminder:'Erinnerung: Jetzt anmelden',confirm:'Bestätige deine Teilnahme',ready:'Wettbewerb beginnt: Raum öffnen',cancelled:'Wettbewerb abgesagt'},
 en:{announcement:'New competition: registration open',reminder:'Reminder: register for the competition',confirm:'Confirm your attendance',ready:'Competition starting: open the room',cancelled:'Competition cancelled'},
 ar:{announcement:'مسابقة جديدة: التسجيل مفتوح',reminder:'تذكير: التسجيل في المسابقة',confirm:'أكد حضورك',ready:'المسابقة على وشك البدء: افتح القاعة',cancelled:'تم إلغاء المسابقة'}
} as const
type EventRow={id:string;category:'championship'|'campus';title:string;level:string;starts_at:string;stage:keyof typeof words.fr}
export function useArenaEventsV848(account:string|null,lang:string){
 const [snapshot,setSnapshot]=useState<{account:string|null;rows:EventRow[]}>({account:null,rows:[]})
 useEffect(()=>{if(!account)return;let live=true,busy=false;const id=account;
  async function load(){if(!live||busy||document.hidden)return;busy=true;try{
   const {data:{session}}=await supabase.auth.getSession();if(!live||session?.user.id!==id)return;
   const {data,error}=await arenaRpc('de_arena_event_notices_v848');
   const {data:{session:current}}=await supabase.auth.getSession();
   if(live&&!error&&current?.user.id===id&&Array.isArray(data))setSnapshot({account:id,rows:data as EventRow[]});
  }catch{/* keep existing notifications if network unavailable */}finally{busy=false}}
  void load();const timer=window.setInterval(load,60000);window.addEventListener('focus',load);document.addEventListener('visibilitychange',load);
  return()=>{live=false;window.clearInterval(timer);window.removeEventListener('focus',load);document.removeEventListener('visibilitychange',load)}
 },[account]);
 const labels=words[lang as keyof typeof words]||words.de;
 const format=new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeStyle:'short',timeZone:'Africa/Casablanca'});
 return (account&&snapshot.account===account?snapshot.rows:[]).map(e=>({id:`event848:${e.category}:${e.id}:${e.stage}`,kind:'arena_event' as const,title:labels[e.stage],school:e.title,detail:`${e.level} · ${format.format(new Date(e.starts_at))}`}))
}
export function arenaEventHrefV848(id:string){return id.startsWith('event848:campus:')?'/espace-etudiant/arena/campus':'/espace-etudiant/arena/championship'}
