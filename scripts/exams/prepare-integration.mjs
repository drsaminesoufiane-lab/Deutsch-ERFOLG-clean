// Read-only preparation. Writes only when --output is explicitly supplied.
import {readFileSync,readdirSync,mkdirSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {prepareListeningPart,prepareReadingPart} from '../../lib/exams/b2-editorial-adapter.mjs'
import {parseExamImportPackage} from '../../lib/exams/import-package.ts'
const root=process.cwd(),args=process.argv.slice(2), out=args[0]==='--output'&&args[1]?resolve(args[1]):null
const dirs=['de-original-skills-b1','de-original-skills-multi','de-original-skills-b2']
const files=dirs.flatMap(d=>readdirSync(join(root,'content-production',d)).filter(x=>x.endsWith('.json')&&!x.includes('drafts')&&!x.includes('teil1')).map(x=>join('content-production',d,x)))
files.push(...['goethe-b1-lesen-complet.json','oesd-b1-lesen.json'].map(x=>join('content-production/de-original-lesen-b1/bundles',x)))
const entries=[], rejected=[], groups=new Map()
const rGroup=(provider,level,n)=>provider+'-'+level+'-modelltest-'+String(n).padStart(2,'0')
for(const file of files){
 let doc=JSON.parse(readFileSync(file,'utf8'));let raw=Array.isArray(doc)?doc:doc.revisions
 if(!Array.isArray(raw))continue
 for(const item of raw){
  try{
   const copy=structuredClone(item),c=copy.content
   if(!copy.model&&doc.provider&&Number.isInteger(doc.catalog_number)&&c?.skill)copy.model=doc.provider+'-'+doc.level+'-m'+String(doc.catalog_number).padStart(2,'0')+'-'+c.skill
   const n=c?.catalog_number||doc.catalog_number||Number(file.match(/modelltest-(\d+)/)?.[1])||Number(copy.model.match(/(?:original-|(?:^|-)m(?:odelltest-)?|(?:lesen-))(\d+)(?:-|$)/)?.[1])
   if(!c.skill && file.includes('de-original-lesen-b1'))c.skill='lesen'
   if(!Number.isInteger(n)||n<1||n>999)throw Error('catalog_number_missing')
   c.catalog_number=n
   if(!c.exam_group_id)c.exam_group_id=doc.package_id||rGroup(copy.providers[0],copy.level,n)
   const [r]=parseExamImportPackage([copy])
   const key=[r.providers[0],r.level,r.content.skill,n].join(':')
   const hash=createHash('sha256').update(JSON.stringify(r)).digest('hex')
   const entry={key,hash,source:file,revision:r}
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(entry)
  }catch(e){rejected.push({source:file,model:item.model,reason:String(e.message)})}
 }
}
// The Exam Center B2 catalogue is a preview format. Convert only complete,
// self-contained skills. Never invent missing speaker assignments or evidence.
const previewDir='lib/exam-center/catalog/b2-full'
for(const file of readdirSync(previewDir).filter(x=>/^(goethe|oesd|telc)-m\d+\.json$/.test(x))){
 const [,provider,number]=file.match(/^(goethe|oesd|telc)-m(\d+)\.json$/)
 const doc=JSON.parse(readFileSync(join(previewDir,file),'utf8')), n=Number(number)
 for(const [skill,original] of Object.entries(doc)){
  let source=structuredClone(original)
  const key=[provider,'b2',skill,n].join(':')
  // A dedicated editorial package takes precedence over the preview copy.
  if(groups.has(key))continue
  try{
   if(skill==='hoeren')source.parts=source.parts.map(p=>p.audio_script?p:prepareListeningPart(p))
   if(skill==='lesen'){
    source.parts=source.parts.map((p,i)=>prepareReadingPart(p,provider,i))
    if(source.parts.some(p=>p.questions.some(q=>q.response_type==='gap')))throw Error('gap_runtime_support_required')
   }
   const content={...structuredClone(source),skill,catalog_number:n,exam_group_id:rGroup(provider,'b2',n),
     title:'Modelltest '+String(n).padStart(2,'0')+' · '+skill,pass:60}
   const raw={model:provider+'-b2-m'+String(n).padStart(2,'0')+'-'+skill,providers:[provider],level:'b2',free_access:false,content}
   const [revision]=parseExamImportPackage([raw])
   groups.set(key,[{key,source:join(previewDir,file),revision,hash:createHash('sha256').update(JSON.stringify(revision)).digest('hex')}])
  }catch(e){rejected.push({key,source:join(previewDir,file),reason:String(e.message)})}
 }
}
for(const [key,rows] of groups){
 const hashes=new Set(rows.map(x=>x.hash))
 if(hashes.size>1){rejected.push({key,reason:'conflicting_catalog_key',sources:rows.map(x=>x.source)});continue}
 entries.push(rows[0])
}
const previewOnly=readdirSync('lib/exam-center/catalog/b2-full').filter(x=>x.endsWith('.json')).length
const counts={}
for(const e of entries){const [p,l,s]=e.key.split(':');const k=[p,l,s].join(':');counts[k]=(counts[k]||0)+1}
const report={counts,accepted:entries.length,rejected,previewOnlyB2Files:previewOnly,notes:['No database writes. Existing production models must be checked before import.','B2 preview skills are converted only after structural checks; flagged skills need editorial review.','All exports are drafts; no audio or publication is implied.']}
if(out){
 if(out===root||out.startsWith(root+'/'))throw Error('Output must be outside the repository')
 mkdirSync(out,{recursive:true,mode:0o700})
 for(const e of entries)writeFileSync(join(out,e.revision.model+'.json'),JSON.stringify({revisions:[e.revision]},null,2),{mode:0o600,flag:'wx'})
 writeFileSync(join(out,'inventory.json'),JSON.stringify(report,null,2),{mode:0o600,flag:'wx'})
}
console.log(JSON.stringify({...report,rejected:rejected.length},null,2))
