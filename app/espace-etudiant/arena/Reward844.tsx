'use client'
import {arenaRpc} from '@/lib/arena/client'
import {useEffect,useState} from 'react'
import {Coins,Wallet,Trophy} from 'lucide-react'
import {supabase} from '@/lib/supabase'
import './reward844.css'
const copy={fr:{title:'Récompenses',loading:'Validation des gains…',failed:'Impossible de valider le reçu.',retry:'Réessayer',none:'Aucun gain pour cette partie.',credited:'Crédit confirmé',saved:'Gains déjà enregistrés'},de:{title:'Belohnungen',loading:'Belohnungen werden geprüft…',failed:'Beleg konnte nicht bestätigt werden.',retry:'Erneut versuchen',none:'Keine Belohnung für dieses Spiel.',credited:'Gutschrift bestätigt',saved:'Bereits gutgeschrieben'},en:{title:'Rewards',loading:'Verifying rewards…',failed:'Could not verify receipt.',retry:'Retry',none:'No reward for this game.',credited:'Credit confirmed',saved:'Already credited'},ar:{title:'المكافآت',loading:'جارٍ التحقق من المكافآت…',failed:'تعذر تأكيد الإيصال.',retry:'إعادة المحاولة',none:'لا مكافأة لهذه الجولة.',credited:'تم تأكيد الإضافة',saved:'تم تسجيل المكافأة مسبقاً'}}
type Receipt={xp:number;coins:number;fresh:boolean}
export default function Reward844({source,id,language}:{source:'solo'|'battle';id:string;language:string}){
 const w=copy[language as keyof typeof copy]||copy.en;
 const [receipt,setReceipt]=useState<Receipt|null>(null),[error,setError]=useState(false),[attempt,setAttempt]=useState(0);
 useEffect(()=>{let alive=true;setReceipt(null);setError(false);(async()=>{try{const {data,error}=await arenaRpc('de_arena_claim_v844',{p_source:source,p_game:id});if(error)throw error;const r=data as Receipt;if(!r||!Number.isInteger(r.xp)||!Number.isInteger(r.coins))throw Error('Invalid receipt');if(!alive)return;setReceipt(r);if(r.xp>0)window.dispatchEvent(new Event('de-xp-refresh-v15'));if(r.coins>0)window.dispatchEvent(new Event('de-coin-v59-change'))}catch{if(alive)setError(true)}})();return()=>{alive=false}},[source,id,attempt]);
 return <aside className="de844-reward" aria-live="polite"><h3><Trophy size={20}/> {w.title}</h3>{error?<><p>{w.failed}</p><button type="button" onClick={()=>setAttempt(v=>v+1)}>{w.retry}</button></>:!receipt?<p>{w.loading}</p>:receipt.xp===0&&receipt.coins===0?<p>{w.none}</p>:<><div className="de844-transfer" data-animate={receipt.fresh&&receipt.coins>0}><Coins/><span className="de844-track" aria-hidden="true">{receipt.coins>0&&receipt.fresh&&Array.from({length:6},(_,i)=><i key={i} style={{animationDelay:`${i*100}ms`}}>●</i>)}</span><Wallet size={36}/></div><div className="de844-values"><strong>+{receipt.xp} XP</strong><strong>+{receipt.coins} DE Coin</strong></div><p>{receipt.fresh?w.credited:w.saved}</p></>}</aside>
}
