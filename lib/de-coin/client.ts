'use client'
import {useCallback,useEffect,useRef,useState} from 'react'
import {supabase} from '@/lib/supabase'
export type Gift={id:string;amount:number;remaining:number;message:string;expiresAt:string}
export type Wallet={tier:'free'|'pro'|'campus'|'admin';balance:number|null;cost:number;allowed:boolean;expiring:number;gifts:Gift[]}
export type Payment={charged:number;balance:number|null}
export const COIN_CHANGE='de-coin-v59-change'
export const COIN_PAYMENT='de-coin-v59-payment'
export async function coinFetch(url:string,body?:unknown){
 const {data}=await supabase.auth.getSession();const token=data.session?.access_token;if(!token)throw new Error('auth_required')
 const res=await fetch(url,{method:body===undefined?'GET':'POST',headers:{Authorization:`Bearer ${token}`,...(body===undefined?{}:{'Content-Type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store'})
 const json=await res.json();if(!res.ok)throw new Error(json?.error||'wallet_unavailable');return json
}
export function useCoinWallet(){
 const [wallet,setWallet]=useState<Wallet|null>(null),[failed,setFailed]=useState(false)
 const version=useRef(0)
 const refresh=useCallback(async()=>{const v=++version.current;try{const w=await coinFetch('/api/de-coin');if(v!==version.current)return;if(!w||typeof w.cost!=='number'||typeof w.allowed!=='boolean')throw Error('wallet_unavailable');setWallet(w);setFailed(false)}catch{if(v===version.current){setWallet(null);setFailed(true)}}},[])
 useEffect(()=>{void refresh();const t=window.setInterval(()=>void refresh(),60000);const auth=supabase.auth.onAuthStateChange(e=>{if(e==='SIGNED_OUT'){version.current++;setWallet(null)}if(e==='SIGNED_IN'||e==='USER_UPDATED')window.setTimeout(()=>void refresh(),0)});window.addEventListener('focus',refresh);window.addEventListener(COIN_CHANGE,refresh);return()=>{version.current++;window.clearInterval(t);auth.data.subscription.unsubscribe();window.removeEventListener('focus',refresh);window.removeEventListener(COIN_CHANGE,refresh)}},[refresh])
 return {wallet,failed,refresh}
}
export function notifyCoinPayment(p:Payment){window.dispatchEvent(new CustomEvent(COIN_PAYMENT,{detail:p}));window.dispatchEvent(new Event(COIN_CHANGE))}
export function formatCoin(n:number|null|undefined,language='fr'){return n===null?'∞':typeof n==='number'?new Intl.NumberFormat(language).format(n):'—'}
