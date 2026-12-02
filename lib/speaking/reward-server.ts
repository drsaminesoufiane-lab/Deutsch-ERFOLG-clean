import 'server-only'
import { createHmac, timingSafeEqual } from 'node:crypto'
import {coinAccount} from '@/lib/de-coin/server'

type Context={user:string;session:string;level:string;mode:string;topic:string;issued:number}
function sign(value:string){const secret=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!secret)throw new Error('configuration');return createHmac('sha256',secret).update('DE-SPEAKING-XP-V72:'+value).digest('base64url')}
export function speakingRewardTicket(context:Context){const payload=Buffer.from(JSON.stringify(context)).toString('base64url');return payload+'.'+sign(payload)}
export function verifySpeakingRewardTicket(ticket:unknown,match:Omit<Context,'session'|'issued'>):Context|null{
 if(typeof ticket!=='string'||ticket.length>4096)return null
 try{const [payload,sig,extra]=ticket.split('.');if(!payload||!sig||extra!==undefined)return null;const a=Buffer.from(sig),b=Buffer.from(sign(payload));if(a.length!==b.length||!timingSafeEqual(a,b))return null
 const c=JSON.parse(Buffer.from(payload,'base64url').toString('utf8')) as Context
 if(c.user!==match.user||c.level!==match.level||c.mode!==match.mode||c.topic!==match.topic||typeof c.session!=='string'||!/^\w{8}-\w{4}-\w{4}-\w{4}-\w{12}$/.test(c.session)||!Number.isFinite(c.issued)||Date.now()-c.issued<0||Date.now()-c.issued>1800000)return null
 return c}catch{return null}
}
const seconds=(n:unknown)=>typeof n==='number'&&Number.isFinite(n)?Math.max(0,Math.min(600,Math.floor(n))):0
export async function awardSpeakingXp(account:Awaited<ReturnType<typeof coinAccount>>,context:Context,score:number,duration:unknown,voice:unknown,words:number){
 return account.rpc('de_speaking_award_v72',{p_user:account.user,p_session:context.session,p_level:context.level,p_mode:context.mode,p_topic:context.topic,p_score:score,p_duration:Math.min(seconds(duration),seconds((Date.now()-context.issued)/1000)),p_voice:seconds(voice),p_words:words})
}

// DE_SPEAKING_XP_V72
