'use client'
import {useEffect} from 'react'
import {usePathname} from 'next/navigation'
import {supabase} from '@/lib/supabase'

// Campus V4.8.4 : ne pas rester sur le tableau de bord après déconnexion.
export default function CampusSessionGuard(){
 const pathname=usePathname();
 useEffect(()=>{
  if(pathname!=='/campus'&&pathname!=='/campus/'&&pathname!=='/campus/abonnement')return;
  let live=true;
  const leave=()=>{if(live&&['/campus','/campus/','/campus/abonnement'].includes(window.location.pathname))window.location.replace('/campus/connexion')};
  const {data:{subscription}}=supabase.auth.onAuthStateChange((event)=>{if(event==='SIGNED_OUT')leave()});
  void supabase.auth.getUser().then(({data,error})=>{if(!data.user&&(!error||error.name==='AuthSessionMissingError'))leave()}).catch(()=>{});
  return()=>{live=false;subscription.unsubscribe()};
 },[pathname]);
 return null;
}
