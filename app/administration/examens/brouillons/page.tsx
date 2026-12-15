import Link from 'next/link'
import DraftPackageLibrary from '../DraftPackageLibrary'

export default function ExamDraftsPage(){
 return <main style={{maxWidth:1100,margin:'0 auto',padding:'clamp(20px,4vw,48px)'}}>
  <header style={{marginBottom:24}}><span style={{color:'#98753b',fontSize:11,fontWeight:800,letterSpacing:'.12em'}}>DEUTSCH ERFOLG · V8</span><h1 style={{margin:'8px 0',font:'400 clamp(28px,4vw,40px) Georgia,serif',color:'#1d2b3b'}}>Brouillons des examens</h1><p style={{color:'#657386',lineHeight:1.6}}>Bibliothèque en lecture seule pour les collaborateurs autorisés. Les fichiers peuvent être téléchargés et préparés ; seule l’administration disposant de la permission « courses » peut les importer ou les publier.</p></header>
  <DraftPackageLibrary readOnly/>
  <p style={{marginTop:18}}><Link href="/administration" style={{color:'#806337',fontWeight:700}}>Retour à l’administration</Link></p>
 </main>
}
