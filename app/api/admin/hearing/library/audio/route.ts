import 'server-only'
import {NextResponse} from 'next/server'
import {createClient} from '@supabase/supabase-js'
import {examAdmin,ExamAdminError} from '@/lib/exams/admin-access'
import {fetchHearingCloudinary,hearingCloudinaryConfigured} from '@/lib/exams/hearing-cloudinary'
export const runtime='nodejs'
export const dynamic='force-dynamic'
const reply=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'private, no-store'}})
export async function POST(req:Request){try{
 const admin=await examAdmin(req,'exam_editor')
 if(!hearingCloudinaryConfigured())return reply({error:'cloudinary_not_configured'},503)
 const {asset}=await req.json() as {asset?:string};if(!asset)return reply({error:'invalid_asset'},400)
 const {error:scopeError}=await admin.db.rpc('de_exam_v8_pedagogy_hearing_scope',{p_links:[],p_asset:asset})
 if(scopeError)return reply({error:'editable_asset_required'},403)
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!url||!key)return reply({error:'metadata_store_unavailable'},503)
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}}),{data,error}=await db.rpc('de_exam_v8_hearing_library')
 if(error)return reply({error:'library_metadata_unavailable'},503)
 const row=(data as any[]).find(item=>item.id===asset&&['review','approved','rejected'].includes(item.state))
 if(!row)return reply({error:'asset_not_found'},404)
 const bytes=await fetchHearingCloudinary(row.object_key,row.cloudinary_version);if(row.byte_size&&bytes.length!==row.byte_size)return reply({error:'audio_integrity_error'},503)
 return new Response(new Uint8Array(bytes),{headers:{'Content-Type':'audio/mpeg','Content-Length':String(bytes.length),'Cache-Control':'private, no-store'}})
}catch(e){if(e instanceof ExamAdminError)return reply({error:e.code},e.status);return reply({error:'audio_unavailable'},503)}}
