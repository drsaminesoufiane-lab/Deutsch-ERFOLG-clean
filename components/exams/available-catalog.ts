import {exam,skillCatalog,type Provider,type Level,type Skill,type Model} from './data'
import {supabase} from '@/lib/supabase'

// Session-scoped, short-lived in-flight deduplication. Never share results between accounts.
const ttl=60_000
const entries=new Map<string,{expires:number;promise:Promise<Model[]>}>()
if(typeof window!=='undefined')supabase.auth.onAuthStateChange(()=>entries.clear())
export async function availableCatalog(provider:Provider,level:Level,skill?:Skill):Promise<Model[]>{
 if(process.env.NEXT_PUBLIC_DE_EXAM_V8_PREVIEW==='1')return skill?skillCatalog({provider,level,skill}):exam<Model[]>('catalog',{provider,level})
 const {data:{session}}=await supabase.auth.getSession()
 if(!session?.user.id)throw new Error('authentication_required')
 const key=[session.user.id,provider,level,skill||'*'].join(':')
 const prior=entries.get(key)
 if(prior&&prior.expires>Date.now())return prior.promise
 const promise=(async()=>{
  if(process.env.NEXT_PUBLIC_DE_HEARING_AUTO!=='1')return skill?skillCatalog({provider,level,skill}):exam<Model[]>('catalog',{provider,level})
  const {data,error}=await supabase.rpc('de_exam_v8_available_catalog',{p_provider:provider,p_level:level,p_skill:skill||null})
  if(error)throw new Error('catalog_unavailable')
  return (data||[]) as Model[]
 })()
 entries.set(key,{expires:Date.now()+ttl,promise})
 void promise.catch(()=>{if(entries.get(key)?.promise===promise)entries.delete(key)})
 if(entries.size>100)for(const [k,v] of entries)if(v.expires<=Date.now())entries.delete(k)
 return promise
}
