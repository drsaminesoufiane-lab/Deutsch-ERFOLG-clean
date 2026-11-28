'use client'
import {useEffect,useState,type ReactNode} from 'react'
import {supabase} from '@/lib/supabase'
export default function AdminStudentGate({children}:{children:ReactNode}){const [allowed,setAllowed]=useState(false);useEffect(()=>{let live=true;async function check(){try{const {data,error}=await supabase.rpc('admin_v46_learning_allowed');if(live)setAllowed(!error&&data===true)}catch{if(live)setAllowed(false)}}void check();const timer=window.setInterval(check,30000);window.addEventListener('focus',check);return()=>{live=false;clearInterval(timer);window.removeEventListener('focus',check)}},[]);return allowed?<>{children}</>:null}
