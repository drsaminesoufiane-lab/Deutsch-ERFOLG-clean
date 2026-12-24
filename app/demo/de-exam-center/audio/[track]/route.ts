import {readFile} from 'node:fs/promises'
import path from 'node:path'
export const dynamic='force-dynamic'
export async function GET(request:Request,{params}:{params:Promise<{track:string}>}){
 if(process.env.NODE_ENV==='production')return new Response(null,{status:404})
 const {track}=await params
 if(!/^goethe-oesd-b1-m01-hoeren-[1-4]$/.test(track))return new Response(null,{status:404})
 const n=track.slice(-1)
 const bytes=await readFile(path.join(process.cwd(),'lib/exam-center/preview-audio','goethe-oesd-b1-m01-hoeren-'+n+'.mp3'))
 const headers={'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Cache-Control':'private, max-age=3600'}
 const range=request.headers.get('range')
 if(range){
  const match=/^bytes=(\d+)-(\d*)$/.exec(range)
  if(!match)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+bytes.length}})
  const start=Number(match[1]),end=Math.min(match[2]?Number(match[2]):bytes.length-1,bytes.length-1)
  if(start>end||start>=bytes.length)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+bytes.length}})
  return new Response(new Uint8Array(bytes.subarray(start,end+1)),{status:206,headers:{...headers,'Content-Range':`bytes ${start}-${end}/${bytes.length}`,'Content-Length':String(end-start+1)}})
 }
 return new Response(new Uint8Array(bytes),{headers:{...headers,'Content-Length':String(bytes.length)}})
}
