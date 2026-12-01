import 'server-only'
import {createClient} from '@supabase/supabase-js'
export async function speakingAuth(req:Request):Promise<number>{
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL
 const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
 const bearer=req.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1]
 if(!bearer)return 401
 if(!url||!key)return 503
 try{const {data,error}=await createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}}).auth.getUser(bearer);if(error)return error.status&&error.status<500?401:503;return data.user?200:401}catch{return 503}
}
