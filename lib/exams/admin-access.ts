import 'server-only'
import {createClient} from '@supabase/supabase-js'
export class ExamAdminError extends Error{constructor(public status:number,public code:string){super(code)}}
export type ExamAdminPermission='courses'|'exam_drafts'|'exam_editor'
export async function examAdmin(req:Request,required:ExamAdminPermission='courses'){
 const bearer=req.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1]
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,pub=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
 if(!bearer||!url||!pub)throw new ExamAdminError(401,'auth_required')
 const db=createClient(url,pub,{global:{headers:{Authorization:`Bearer ${bearer}`}},auth:{persistSession:false,autoRefreshToken:false}})
 const {data:auth,error}=await db.auth.getUser(bearer)
 if(error||!auth.user)throw new ExamAdminError(401,'auth_required')
 const [{data:profile,error:profileError},{data:access,error:accessError},{data:v46,error:v46Error}]=await Promise.all([
  db.from('profiles').select('role').eq('id',auth.user.id).maybeSingle(),db.rpc('admin_my_access'),required==='courses'?db.rpc('admin_v46_learning_allowed'):Promise.resolve({data:true,error:null})
 ])
 const permissions=Array.isArray(access?.permissions)?access.permissions:[]
 const permitted=access?.owner||permissions.includes(required)||(required==='exam_editor'&&permissions.includes('courses'))||(required==='exam_drafts'&&(permissions.includes('courses')||permissions.includes('exam_editor')))
 if(profileError||accessError||(required==='courses'&&(v46Error||v46!==true))||!profile||profile.role!=='admin'||!permitted)throw new ExamAdminError(403,required==='exam_drafts'?'admin_exam_drafts_required':'admin_courses_required')
 return {user:auth.user.id,db}
}
