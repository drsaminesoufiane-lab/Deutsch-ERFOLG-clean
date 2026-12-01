import {NextResponse} from 'next/server'
import {coinAccount,CoinError} from '@/lib/de-coin/server'
export const runtime='nodejs'
export const dynamic='force-dynamic'
const reply=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'no-store'}})
const fail=(e:unknown)=>reply({error:e instanceof CoinError?e.code:'wallet_unavailable'},e instanceof CoinError?e.status:503)
export async function GET(req:Request){try{const a=await coinAccount(req);return reply(await a.wallet())}catch(e){return fail(e)}}
export async function POST(req:Request){try{const a=await coinAccount(req);const body=await req.json();if(typeof body?.gift!=='string'||! /^[0-9a-f-]{36}$/i.test(body.gift))return reply({error:'invalid_gift'},400);await a.rpc('de_coin_seen_v59',{p_user:a.user,p_gift:body.gift});return reply(await a.wallet())}catch(e){return fail(e)}}
