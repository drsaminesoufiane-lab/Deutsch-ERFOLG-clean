'use client'
import {useCallback,useEffect,useState} from 'react'
import Link from 'next/link'
import {BookOpen,Headphones,Plus,RefreshCw,Send,ShieldCheck} from 'lucide-react'
import {supabase} from '@/lib/supabase'
import {useAdmin} from '../admin-context'
import styles from '../examens/draft-package-library.module.css'

type Row={id:string;model:string;level:string;providers:string[];published:boolean;archived:boolean;state:'draft'|'submitted'|'changes_requested'|'published';workflow_version:number;review_note?:string;content:{title:string;skill:string}}
const names:Record<string,string>={lesen:'Lesen',hoeren:'Hören',schreiben:'Schreiben',sprechen:'Sprechen',sprachbausteine:'Sprachbausteine'}
const states:Record<string,string>={draft:'Brouillon',submitted:'À valider',changes_requested:'À corriger',published:'Publié'}
export default function PedagogyWorkspace(){
 const {owner}=useAdmin()
 const [rows,setRows]=useState<Row[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[filter,setFilter]=useState('all')
 const call=useCallback(async(action:string,arg:Record<string,unknown>={})=>{const {data,error}=await supabase.rpc('de_exam_v8_pedagogy',{action,arg});if(error)throw new Error(error.message);return data},[])
 const load=useCallback(async()=>{try{const data=await call('list');setRows(Array.isArray(data)?data:[])}catch(e){setError(e instanceof Error?e.message:'Chargement impossible.')}},[call])
 useEffect(()=>{void load()},[load])
 async function act(action:'fork'|'submit'|'publish'|'request_changes',r:Row){
  if(busy)return
  let note=''
  if(action==='request_changes'){note=window.prompt('Indiquez les corrections attendues :')?.trim()||'';if(!note)return}
  if(action==='publish'&&!window.confirm('Publier définitivement ce sujet ?'))return
  setBusy(true);setError('');setNotice('')
  try{await call(action,{id:r.id,workflow_version:r.workflow_version,note});setNotice(action==='submit'?'Sujet soumis à validation.':action==='publish'?'Sujet publié.':action==='fork'?'Brouillon de travail prêt.':'Corrections demandées.');await load()}catch(e){setError(e instanceof Error?e.message:'Action refusée.')}finally{setBusy(false)}
 }
 return <main style={{maxWidth:1100,margin:'0 auto',padding:'clamp(20px,4vw,48px)'}}>
  <header style={{marginBottom:24}}><small style={{color:'#98753b',fontWeight:800,letterSpacing:'.12em'}}>DEUTSCH ERFOLG · PÉDAGOGIE</small><h1 style={{font:'400 clamp(28px,4vw,40px) Georgia,serif',color:'#1d2b3b',margin:'8px 0'}}>Atelier pédagogique</h1><p>Préparez les sujets et soumettez-les à l’administrateur principal pour publication.</p></header>
  <section className={styles.library}>
   <div className={styles.head}><div><span className={styles.eyebrow}>CATALOGUE INTERNE</span><h3>Travaux et validations</h3></div><button onClick={()=>void load()} disabled={busy} aria-label="Actualiser"><RefreshCw size={16}/></button></div>
   <div style={{display:'flex',flexWrap:'wrap',gap:12,alignItems:'center',margin:'16px 0'}}>
    <Link href="/administration/pedagogie/editeur"><Plus size={16}/> Créer un sujet</Link>
    <Link href="/administration/pedagogie/voice-studio"><Headphones size={16}/> DE Voice Studio</Link>
    <Link href="/administration/examens/brouillons"><BookOpen size={16}/> Bibliothèque JSON</Link>
    <select aria-label="Filtrer les états" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">Tous les états</option>{Object.entries(states).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
   </div>
   <p><ShieldCheck size={16}/> La publication définitive est réservée au propriétaire.</p>
   {error&&<p role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}
   <ul className={styles.list}>{rows.filter(r=>filter==='all'||r.state===filter).map(r=><li key={r.id}>
    <div className={styles.copy}><strong>{r.content.title||r.model}</strong><small>{r.providers.join(' / ').toUpperCase()} · {r.level.toUpperCase()} · {names[r.content.skill]||r.content.skill} · {states[r.state]}</small>{r.review_note&&<p>{r.review_note}</p>}</div>
    <div style={{display:'flex',flexWrap:'wrap',gap:8,alignItems:'center'}}>
     {r.published||r.archived||!r.workflow_version?<button disabled={busy} onClick={()=>void act('fork',r)}>{r.published||r.archived?'Créer un brouillon':'Préparer le brouillon'}</button>:<>
      <Link href={'/administration/pedagogie/editeur?revision='+encodeURIComponent(r.id)}>Modifier</Link>
      {r.state!=='submitted'&&<button disabled={busy} onClick={()=>void act('submit',r)}><Send size={14}/> Soumettre</button>}
      {owner&&r.state==='submitted'&&<><button disabled={busy} onClick={()=>void act('publish',r)}>Publier</button><button disabled={busy} onClick={()=>void act('request_changes',r)}>Demander des corrections</button></>}
     </>}
    </div>
   </li>)}</ul>
   {!rows.length&&<p>Aucun sujet dans cet atelier.</p>}
  </section>
 </main>
}
