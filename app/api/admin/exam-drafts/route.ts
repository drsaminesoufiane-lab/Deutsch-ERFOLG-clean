import 'server-only'
import {NextResponse} from 'next/server'
import {readdir,readFile} from 'node:fs/promises'
import path from 'node:path'
import {examAdmin,ExamAdminError} from '@/lib/exams/admin-access'

export const runtime='nodejs'
export const dynamic='force-dynamic'
const root=path.join(process.cwd(),'content-production')
const contentDirs=['de-original-skills-b1','de-original-skills-b2','de-original-skills-multi']
const reply=(body:unknown,status=200,headers:Record<string,string>={})=>NextResponse.json(body,{status,headers:{'Cache-Control':'private, no-store',...headers}})

async function filesIn(dir:string):Promise<string[]>{
 const entries=await readdir(dir,{withFileTypes:true}).catch(()=>[])
 const nested=await Promise.all(entries.map(entry=>{
  const full=path.join(dir,entry.name)
  if(entry.isDirectory())return filesIn(full)
  return entry.isFile()&&entry.name.toLowerCase().endsWith('.json')?[full]:[]
 }))
 return nested.flat()
}

async function readPackages(){
 const files=(await Promise.all(contentDirs.map(dir=>filesIn(path.join(root,dir))))).flat().sort()
 return Promise.all(files.map(async file=>({id:path.relative(root,file).split(path.sep).join('/'),raw:await readFile(file,'utf8')})))
}

export async function GET(req:Request){
 try{
  await examAdmin(req,'exam_drafts')
  const packages=await readPackages()
  const id=new URL(req.url).searchParams.get('id')
  if(id){
   const item=packages.find(row=>row.id===id)
   if(!item)return reply({error:'draft_not_found'},404)
   let doc:any
   try{doc=JSON.parse(item.raw)}catch{return reply({error:'draft_invalid'},500)}
   const safeName=path.basename(id).replace(/[^a-zA-Z0-9._-]/g,'_')
   return new NextResponse(JSON.stringify(doc,null,2),{status:200,headers:{'Content-Type':'application/json; charset=utf-8','Content-Disposition':`attachment; filename="${safeName}"`,'Cache-Control':'private, no-store'}})
  }
  const rows=packages.map(({id,raw})=>{
   const doc=JSON.parse(raw),revisions=Array.isArray(doc.revisions)?doc.revisions:[]
   const skills=revisions.map((revision:any)=>{
    const content=revision?.content||{},parts=Array.isArray(content.parts)?content.parts:[]
    return {provider:Array.isArray(revision.providers)?revision.providers[0]:doc.provider,level:revision.level||doc.level,skill:content.skill||'unknown',title:content.title||doc.package_id||id,parts:parts.length,questions:parts.reduce((n:number,part:any)=>n+(Array.isArray(part.questions)?part.questions.length:0),0),audioPending:content.skill==='hoeren'&&String(doc.status||'').includes('audio-pending')}
   })
   return {id,name:path.basename(id),status:doc.status||'draft',skills}
  })
  return reply({packages:rows})
 }catch(error){
  return reply({error:error instanceof ExamAdminError?error.code:'draft_library_unavailable'},error instanceof ExamAdminError?error.status:503)
 }
}
