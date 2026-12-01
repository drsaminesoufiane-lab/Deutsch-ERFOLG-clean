import 'server-only'
import {createClient} from '@supabase/supabase-js'
export class CoinError extends Error{constructor(public status:number,public code:string){super(code)}}
export async function coinAccount(req:Request,owner=false){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL
 const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
 const service=process.env.SUPABASE_SERVICE_ROLE_KEY
 const bearer=req.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1]
 if(!bearer)throw new CoinError(401,'auth_required')
 if(!url||!key||!service)throw new CoinError(503,'wallet_config')
 const auth={persistSession:false,autoRefreshToken:false}
 const client=createClient(url,key,{auth,global:{headers:{Authorization:`Bearer ${bearer}`}}})
 const {data,error}=await client.auth.getUser(bearer)
 if(error||!data.user)throw new CoinError(error?.status&&error.status>=500?503:401,'auth_required')
 if(owner){const {data:access,error:e}=await client.rpc('admin_my_access');if(e||!access||access.owner!==true)throw new CoinError(e?503:403,'owner_required')}
 const db=createClient(url,service,{auth})
 const user=data.user.id
 const rpc=async(name:string,args:Record<string,unknown>={})=>{const {data,error}=await db.rpc(name,args);if(error){console.warn('[DE Coin]',name,error.code);throw new CoinError(error.message==='account_not_allowed'?403:503,error.message==='account_not_allowed'?'wallet_denied':'wallet_unavailable')}return data}
 return {user,rpc,wallet:()=>rpc('de_coin_wallet_v59',{p_user:user}),debit:(cost:number)=>rpc('de_coin_debit_v59',{p_user:user,p_expected_cost:cost}),finalize:(id:string,issued:boolean)=>rpc('de_coin_finalize_v59',{p_user:user,p_reservation:id,p_issued:issued})}
}
