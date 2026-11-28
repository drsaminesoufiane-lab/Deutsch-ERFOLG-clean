import {createClient} from '@supabase/supabase-js'
import {NextResponse} from 'next/server'
export const runtime='nodejs'
const reply=(body:Record<string,unknown>,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'no-store'}})
const auth={persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}
export async function POST(request:Request){
 try{
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL, key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, secret=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key||!secret)return reply({error:'Validation Campus non configurée sur le serveur.'},503);
  const body=await request.json();
  if(!body||typeof body!=='object')return reply({error:'Requête invalide.'},400);
  const admin=createClient(url,secret,{auth});
  if(body.action==='signup'){
   const token=typeof body.token==='string'?body.token:'', email=typeof body.email==='string'?body.email.trim().toLowerCase():'', name=typeof body.name==='string'?body.name.trim():'', password=typeof body.password==='string'?body.password:'';
   if(!/^[a-f0-9]{64}$/.test(token)||email.length>254||!email.includes('@')||!name||name.length>150||password.length<8||Buffer.byteLength(password,'utf8')>72)return reply({error:'Informations invalides. Mot de passe : 8 caractères minimum, 72 octets maximum.'},400);
   const {data:id,error:inviteError}=await admin.rpc('campus_v3_manual_signup_invite',{p_token:token,p_email:email});
   if(inviteError)return reply({error:'Vérification du lien indisponible. Contactez Deutsch Erfolg.'},503);
   if(typeof id!=='string')return reply({error:'Lien expiré, utilisé ou adresse incorrecte.'},403);
   const {data,error}=await admin.auth.admin.createUser({email,password,email_confirm:false,user_metadata:{full_name:name,niveau:'A1'},app_metadata:{campus_signup_invite:id}});
   if(error||!data.user)return reply({error:'Création impossible. Si vous avez déjà un compte, utilisez Compte existant ou contactez Deutsch Erfolg pour la validation.'},409);
   return reply({ok:true});
  }
  if(body.action==='confirm'){
   const authorization=request.headers.get('authorization');
   if(!authorization?.startsWith('Bearer '))return reply({error:'Connexion requise.'},401);
   const id=typeof body.id==='string'?body.id:'';
   if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id))return reply({error:'Invitation invalide.'},400);
   const db=createClient(url,key,{auth,global:{headers:{Authorization:authorization}}});
   const {data,error}=await db.rpc('campus_v3_manual_email_targets',{p_id:id});
   if(error)return reply({error:'Accès refusé.'},403);
   const target=Array.isArray(data)?data[0]:null;
   if(!target)return reply({error:'Invitation indisponible.'},404);
   if(target.status==='confirmed')return reply({ok:true});
   if(target.status!=='waiting'||typeof target.user_id!=='string')return reply({error:'Ce compte ne provient pas de la nouvelle inscription Campus. Vérifiez son identité dans Supabase Auth.'},409);
   const {data:found,error:readError}=await admin.auth.admin.getUserById(target.user_id);
   const user=found?.user;
   if(readError||!user||user.email?.toLowerCase()!==target.email||user.app_metadata?.campus_signup_invite!==id)return reply({error:'Compte non conforme à cette invitation.'},409);
   const {error:confirmError}=await admin.auth.admin.updateUserById(user.id,{email_confirm:true});
   if(confirmError)return reply({error:'Validation impossible. Réessayez.'},502);
   return reply({ok:true});
  }
  return reply({error:'Action inconnue.'},400);
 }catch{return reply({error:'Service Campus indisponible.'},500)}
}
