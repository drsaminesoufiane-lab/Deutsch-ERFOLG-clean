'use client'
import {useEffect,useState} from 'react'
import Editor from '@/components/exams/Editor'
export default function ExamEditorPage(){const [revision,setRevision]=useState<string|undefined>();useEffect(()=>{setRevision(new URLSearchParams(location.search).get('revision')||undefined)},[]);return <Editor revisionId={revision}/>}
