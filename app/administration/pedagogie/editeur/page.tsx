'use client'
import {useEffect,useState} from 'react'
import Editor from '@/components/exams/Editor'
export default function PedagogyEditor(){
 const [ready,setReady]=useState(false),[id,setId]=useState<string|undefined>()
 useEffect(()=>{setId(new URLSearchParams(location.search).get('revision')||undefined);setReady(true)},[])
 return ready?<Editor revisionId={id} pedagogy/>:<p>Chargement de l’atelier…</p>
}
