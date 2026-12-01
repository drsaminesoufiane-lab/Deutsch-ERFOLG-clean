import {NextResponse} from 'next/server'
import {coinAccount,CoinError} from '@/lib/de-coin/server'
export const runtime='nodejs'
export const dynamic='force-dynamic'
const reply=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'no-store'}})
const fail=(e:unknown)=>reply({error:e instanceof CoinError?e.code:'wallet_unavailable'},e instanceof CoinError?e.status:503)
const integer=(v:unknown,min=1)=>typeof v==='number'&&Number.isInteger(v)&&v>=min&&v<=1000000
const uuid=(v:unknown):v is string=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)
export async function GET(req:Request){try{const a=await coinAccount(req,true);return reply(await a.rpc('de_coin_admin_overview_v59'))}catch(e){return fail(e)}}
export async function POST(req:Request){try{
 const a=await coinAccount(req,true);const b=await req.json();if(!b||typeof b!=='object')return reply({error:'invalid_request'},400)
 if(b.action==='settings'){
  if(!integer(b.free,0)||!integer(b.pro,0)||!integer(b.campus,0)||!integer(b.cost))return reply({error:'invalid_settings'},400)
  await a.rpc('de_coin_admin_settings_v59',{p_actor:a.user,p_free:b.free,p_pro:b.pro,p_campus:b.campus,p_cost:b.cost})
 }else if(b.action==='credit'){
  if(!integer(b.amount)||!Array.isArray(b.users)||!b.users.length||b.users.length>10000||!b.users.every(uuid)||!(b.hours===null||[24,48,72,96,120,144,168].includes(b.hours))||typeof b.message!=='string'||b.message.length>500)return reply({error:'invalid_credit'},400)
  await a.rpc('de_coin_admin_credit_v59',{p_actor:a.user,p_users:b.users,p_amount:b.amount,p_hours:b.hours,p_message:b.message})
 }else if(b.action==='debit'){
  if(!uuid(b.user)||!integer(b.amount)||typeof b.message!=='string'||!b.message.trim()||b.message.length>500)return reply({error:'invalid_debit'},400)
  const d=await a.rpc('de_coin_debit_v59',{p_user:b.user,p_kind:'adjustment',p_amount:b.amount,p_actor:a.user,p_note:b.message});if(!d?.allowed)return reply({error:'insufficient_coins'},409)
 }else return reply({error:'invalid_action'},400)
 return reply(await a.rpc('de_coin_admin_overview_v59'))
}catch(e){return fail(e)}}
