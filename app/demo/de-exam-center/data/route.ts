import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {withoutSolutions,type PreviewCatalog} from '@/lib/exam-center/preview-sanitize'
export const dynamic='force-dynamic'
export async function GET(request:Request){
 if(process.env.NODE_ENV==='production')return new Response(null,{status:404})
 const url=new URL(request.url),model=url.searchParams.get('model')||'01',level=url.searchParams.get('level')||'b1'
 if(!['b1','b2'].includes(level)||!(level==='b2'?/^(0[1-9]|10)$/.test(model):/^(0[1-9]|10)$/.test(model)))return new Response(null,{status:400})
 if(level==='b2'){
  const providers=['goethe','oesd','telc'] as const
  const catalog=Object.fromEntries(await Promise.all(providers.map(async provider=>{
   const raw=await readFile(path.join(process.cwd(),'lib/exam-center/catalog/b2-full',provider+'-m'+model+'.json'),'utf8')
   return [provider,JSON.parse(raw)]
  }))) as PreviewCatalog
  return Response.json(url.searchParams.get('mode')==='exam'?withoutSolutions(catalog):catalog,{headers:{'Cache-Control':'no-store'}})
 }
 const raw=await readFile(path.join(process.cwd(),'lib/exam-center/catalog',level+'-m'+model+'.json'),'utf8')
 const catalog=JSON.parse(raw) as PreviewCatalog
 return Response.json(url.searchParams.get('mode')==='exam'?withoutSolutions(catalog):catalog,{headers:{'Cache-Control':'no-store'}})
}
