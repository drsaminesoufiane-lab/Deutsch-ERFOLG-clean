import {createClient} from '@supabase/supabase-js'
import {NextResponse} from 'next/server'
export const runtime='nodejs'
const escapeHtml=(s:unknown)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]||c))
export async function POST(request:Request){
 try{
 const token=request.headers.get('authorization');if(!token?.startsWith('Bearer '))return NextResponse.json({error:'Connexion requise'},{status:401});
 const body=await request.json();const id=String(body.id||'');if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))return NextResponse.json({error:'Identifiant invalide'},{status:400});
 const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,{global:{headers:{Authorization:token}},auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 const {data:info,error}=await db.rpc('campus_v3_platform',{p_action:'welcome_info',p_data:{id}});
 if(error||!info)return NextResponse.json({error:'Accès refusé ou demande non approuvée'},{status:403});
 if(info.sent)return NextResponse.json({sent:true});
 const apiKey=process.env.RESEND_API_KEY,from=process.env.CAMPUS_MAIL_FROM;
 if(!apiKey||!from)return NextResponse.json({error:'Envoi non configuré : RESEND_API_KEY et CAMPUS_MAIL_FROM requis.'},{status:503});
 const origin=(process.env.CAMPUS_SITE_URL||'https://www.deutsch-erfolg.com').replace(/\/$/,'');const url=escapeHtml(origin+'/campus/connexion');
 const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json','Idempotency-Key':`campus-welcome/${id}`},body:JSON.stringify({from,to:[info.email],subject:'Bienvenue chez Deutsch Erfolg Campus',html:`<div style="background:#f3f6f2;padding:24px;font-family:Arial,sans-serif;color:#123d32"><div style="max-width:580px;margin:auto;background:white;border-radius:16px;overflow:hidden"><div style="background:#123d32;padding:32px;text-align:center;color:#fff"><h1 style="margin:0">Deutsch <span style="color:#b49760">Erfolg</span></h1><p style="color:#d1bd94;letter-spacing:5px">CAMPUS</p></div><div style="padding:30px"><h2>Bienvenue dans Campus !</h2><p>Bonjour ${escapeHtml(info.owner_name)},</p><p>Nous avons accepté la demande de votre établissement <b>${escapeHtml(info.name)}</b>. Votre espace professionnel est désormais disponible.</p><p>Connectez-vous avec votre adresse e-mail et le mot de passe que vous avez choisi. Vous pourrez configurer votre école, vos classes et votre équipe.</p><p style="margin:32px 0"><a href="${url}" style="background:#123d32;color:#fff;padding:14px 22px;border-radius:8px;text-decoration:none">Accéder à mon établissement</a></p><p>Nous vous souhaitons beaucoup de succès.<br>L’équipe Deutsch Erfolg Campus</p></div></div></div>`,text:`Bienvenue chez Deutsch Erfolg Campus ! Votre établissement ${info.name} est accepté. Connectez-vous : ${origin}/campus/connexion`}),signal:AbortSignal.timeout(12000)});
 if(!response.ok)return NextResponse.json({error:'Le fournisseur mail a refusé l’envoi. Vérifiez la configuration puis réessayez.'},{status:502});
 const result=await response.json();if(typeof result.id!=='string')return NextResponse.json({error:'Réponse mail inconnue.'},{status:502});
 const {error:saveError}=await db.rpc('campus_v3_platform',{p_action:'welcome_sent',p_data:{id,provider_id:result.id}});if(saveError)return NextResponse.json({error:'Mail accepté par le fournisseur, mais statut non enregistré. Vérifiez avant de renvoyer.'},{status:502});
 return NextResponse.json({sent:true});
 }catch{return NextResponse.json({error:'Envoi indisponible. Vérifiez le statut avant de réessayer.'},{status:502})}
}
