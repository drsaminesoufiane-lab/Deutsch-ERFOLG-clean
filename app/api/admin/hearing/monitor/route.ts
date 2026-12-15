import {NextResponse} from 'next/server'
import {coinAccount,CoinError} from '@/lib/de-coin/server'
import {checkHearingCloudinary,hearingCloudinaryConfigured} from '@/lib/exams/hearing-cloudinary'
export const runtime='nodejs'
export const dynamic='force-dynamic'
export async function GET(req:Request){try{
 const account=await coinAccount(req,true)
 let library:any=null,cloudinary:any=null
 try{library=await account.rpc('de_exam_v8_hearing_library_monitor')}catch{}
 try{cloudinary=await checkHearingCloudinary()}catch(e){cloudinary={connected:false,reason:e instanceof Error?e.name:'connection_error'}}
 const quota={rpm:3,rpd:10,model:'gemini-3.8-flash-lite-tts',source:'Limites gratuites fournies par le propriétaire du projet Gemini'}
 const u=cloudinary?.usage||{},credits=u.credits||{},bandwidth=u.bandwidth||{},storage=u.storage||{}
 return NextResponse.json({provider:quota,storage:{provider:'Cloudinary',configured:hearingCloudinaryConfigured(),connected:Boolean(cloudinary?.connected),bytes:library?.bytes??null,deliveryType:'authenticated'},cloudinary:{connected:Boolean(cloudinary?.connected),status:cloudinary?.status||null,credits:{used:credits.usage??null,limit:credits.limit??null,percent:credits.used_percent??null},bandwidth:{used:bandwidth.usage??null,limit:bandwidth.limit??null},storage:{used:storage.usage??null,limit:storage.limit??null},accountUsage:cloudinary?.connected?{credits,bandwidth,storage,resources:u.resources||null,requests:u.requests||null}:null},library:library||null,audio:{format:'audio/mpeg',channels:1,bitrateKbps:64,sampleRate:24000,persistentProvider:'Cloudinary',supabaseBytes:0,studentGeneration:false},cost:{geminiEstimatedUsd:null,cloudinaryPlan:'free-only',additionalServiceCreated:false}},{headers:{'Cache-Control':'private, no-store'}})
 }catch(e){return NextResponse.json({error:e instanceof CoinError?e.code:'forbidden'},{status:e instanceof CoinError?e.status:503,headers:{'Cache-Control':'no-store'}})}}
