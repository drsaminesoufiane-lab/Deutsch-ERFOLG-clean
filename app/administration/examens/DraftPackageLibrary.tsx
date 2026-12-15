'use client'
import {useCallback,useEffect,useState} from 'react'
import {Download,FileJson,RefreshCw} from 'lucide-react'
import {supabase} from '@/lib/supabase'
import styles from './draft-package-library.module.css'

type PackageRow={id:string;name:string;status:string;skills:{provider:string;level:string;skill:string;title:string;parts:number;questions:number;audioPending:boolean}[]}
const skillLabels:Record<string,string>={lesen:'Lesen',hoeren:'Hören',schreiben:'Schreiben',sprechen:'Sprechen',sprachbausteine:'Sprachbausteine'}
const skillLabel=(skill:string)=>skillLabels[skill]||skill

export default function DraftPackageLibrary({readOnly=false}:{readOnly?:boolean}){
 const [packages,setPackages]=useState<PackageRow[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[downloading,setDownloading]=useState('')
 const token=useCallback(async()=>{const {data}=await supabase.auth.getSession();return data.session?.access_token||''},[])
 const load=useCallback(async()=>{setLoading(true);setError('');try{const access=await token();if(!access)throw new Error('Session administrateur requise.');const response=await fetch('/api/admin/exam-drafts',{headers:{Authorization:`Bearer ${access}`},cache:'no-store'});const body=await response.json();if(!response.ok)throw new Error(body.error||'Bibliothèque indisponible.');setPackages(Array.isArray(body.packages)?body.packages:[])}catch(e){setError(e instanceof Error?e.message:'Bibliothèque indisponible.')}finally{setLoading(false)}},[token])
 useEffect(()=>{void load()},[load])
 async function download(id:string){setDownloading(id);setError('');try{const access=await token();if(!access)throw new Error('Session administrateur requise.');const response=await fetch(`/api/admin/exam-drafts?id=${encodeURIComponent(id)}`,{headers:{Authorization:`Bearer ${access}`},cache:'no-store'});if(!response.ok)throw new Error('Téléchargement du brouillon impossible.');const blob=await response.blob(),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=id.split('/').pop()||'exam-draft.json';document.body.append(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1500)}catch(e){setError(e instanceof Error?e.message:'Téléchargement impossible.')}finally{setDownloading('')}}
 return <section className={styles.library} aria-labelledby="exam-draft-library-title">
  <div className={styles.head}><div><span className={styles.eyebrow}>BIBLIOTHÈQUE INTERNE</span><h3 id="exam-draft-library-title">Paquets de travail non publiés</h3><p>Les fichiers restent privés à l’administration. {readOnly?'Téléchargez-les pour les préparer ; l’importation reste réservée aux administrateurs du catalogue.':'Téléchargez-les, puis utilisez l’importateur ci-dessous pour créer une révision brouillon.'}</p></div><button type="button" onClick={()=>void load()} disabled={loading} aria-label="Actualiser la bibliothèque"><RefreshCw size={16}/></button></div>
  <div className={styles.note}><FileJson size={16}/> Aucun paquet affiché ici n’est publié aux étudiants. Les sujets Hören sans audio approuvé et les contenus incomplets restent des brouillons.</div>
  {error&&<p className={styles.error} role="alert">{error}</p>}
  {loading?<p className={styles.empty}>Chargement des paquets…</p>:packages.length===0?<p className={styles.empty}>Aucun paquet local disponible.</p>:<ul className={styles.list}>{packages.map(item=><li key={item.id}>
   <div className={styles.copy}><strong>{item.name.replace(/\.json$/i,'')}</strong><small>{item.status}</small><div className={styles.skills}>{item.skills.map((skill,index)=><span key={`${skill.skill}-${index}`}>{skill.provider.toUpperCase()} {skill.level.toUpperCase()} · {skillLabel(skill.skill)} · {skill.parts} Teil · {skill.questions} tâche{skill.questions===1?'':'s'}{skill.audioPending?' · audio à produire':''}</span>)}</div></div>
   <button type="button" onClick={()=>void download(item.id)} disabled={downloading===item.id}><Download size={15}/>{downloading===item.id?'Téléchargement…':'Télécharger'}</button>
  </li>)}</ul>}
 </section>
}
