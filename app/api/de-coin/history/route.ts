import {NextResponse} from 'next/server'
import {coinAccount,CoinError} from '@/lib/de-coin/server'
export const runtime='nodejs'
export const dynamic='force-dynamic'
export async function GET(req:Request){try{const a=await coinAccount(req);return NextResponse.json(await a.rpc('de_coin_history_v59',{p_user:a.user}),{headers:{'Cache-Control':'no-store'}})}catch(e){return NextResponse.json({error:e instanceof CoinError?e.code:'wallet_unavailable'},{status:e instanceof CoinError?e.status:503})}}
