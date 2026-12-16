import 'server-only'
import {NextResponse} from 'next/server'
import {examAdmin,ExamAdminError} from '@/lib/exams/admin-access'
export const runtime='nodejs'
export const dynamic='force-dynamic'
export async function GET(req:Request){
 try{const admin=await examAdmin(req,'exam_editor');const {data,error}=await admin.db.rpc('de_exam_v8_pedagogy_hearing_missing');if(error)return NextResponse.json({error:'missing_audio_query_failed'},{status:503});return NextResponse.json({items:data||[]},{headers:{'Cache-Control':'private, no-store'}})}
 catch(e){return NextResponse.json({error:e instanceof ExamAdminError?e.code:'admin_only'},{status:e instanceof ExamAdminError?e.status:403})}
}
