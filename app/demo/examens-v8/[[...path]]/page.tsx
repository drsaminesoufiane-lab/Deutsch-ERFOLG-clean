'use client'
import {usePathname} from 'next/navigation'
import Catalogue from '@/app/espace-etudiant/examens/CatalogueV8'
import Modes from '@/components/exams/Modes'
import Skills from '@/components/exams/ModelSkills'
import Reader from '@/components/exams/Reader'
import History from '@/components/exams/History'
import {CampusStudentTheme} from '@/components/student/CampusBrand'
import {type Provider,type Level} from '@/components/exams/data'
export default function PreviewPage(){
 const path=usePathname().replace('/demo/examens-v8','').split('/').filter(Boolean)
 const [provider,level,section,id]=path
 let content
 if(path[0]==='session')content=<Reader id={path[2]} routeMode={path[1]}/>
 else if(path[0]==='resultats')content=<main style={{maxWidth:1100,margin:'auto',padding:24}}><a href="/demo/examens-v8">Examens</a><History/></main>
 else if(section==='lesen')content=<Modes provider={provider as Provider} level={level as Level} model={new URLSearchParams(location.search).get('model')||undefined}/>
 else if(section==='modelltests')content=<Skills provider={provider as Provider} level={level as Level} id={id}/>
 else content=<Catalogue provider={provider as Provider|undefined} level={level as Level|undefined}/>
 return <CampusStudentTheme><main style={{minHeight:'100vh',padding:'12px',fontFamily:'inherit'}}><aside style={{maxWidth:1200,margin:'auto',padding:'8px 16px',border:'1px solid var(--de-campus-accent,#b49760)',borderRadius:8,fontSize:13}}>APERÇU LOCAL · Données de démonstration · Aucune connexion Supabase pour les examens</aside>{content}</main></CampusStudentTheme>
}
