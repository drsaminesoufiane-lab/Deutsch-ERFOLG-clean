'use client'
import {useEffect,useState} from 'react'
import {supabase} from '@/lib/supabase'
import {type Entry,groups} from '@/lib/examsV51'
export function useExamCatalog(){const [rows,setRows]=useState<Entry[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState(false);const [rev,setRev]=useState(0);useEffect(()=>{let live=true;async function load(){try{const {data,error}=await supabase.rpc('de_exam_v51_list');if(error||!Array.isArray(data))throw Error();if(live){setRows(data.filter((r:Entry)=>groups.includes(r.group)&&Number.isInteger(r.number)&&typeof r.title==='string'));setError(false)}}catch{if(live){setRows([]);setError(true)}}finally{if(live)setLoading(false)}}void load();return()=>{live=false}},[rev]);return {rows,loading,error,retry:()=>{setLoading(true);setRev(v=>v+1)}}}
