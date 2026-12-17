import {createHmac,randomUUID,timingSafeEqual} from 'node:crypto'
const SPEAKING_AUDIO_POLICY_VERSION = '2026-12-v1'
export type SpeakingConsentScope={user:string;attempt:string;question:string;purpose?:'live'|'transcript'}
type Claims=SpeakingConsentScope&{version:string;issued:number;nonce:string}
function signature(payload:string,key:string){
  if(!key?.trim())throw Error('configuration')
  return createHmac('sha256',key).update('DE-SPEAKING-AUDIO-CONSENT-v1:'+payload).digest()
}
export function signSpeakingConsent(scope:SpeakingConsentScope,key:string,now=Date.now()){
  const claims:Claims={...scope,version:SPEAKING_AUDIO_POLICY_VERSION,issued:now,nonce:randomUUID()}
  const payload=Buffer.from(JSON.stringify(claims)).toString('base64url')
  return payload+'.'+signature(payload,key).toString('base64url')
}
export function checkSpeakingConsent(token:unknown,scope:SpeakingConsentScope,key:string,now=Date.now()):boolean {
  if(typeof token!=='string'||token.length>1500)return false
  try{
    const [payload,mac,extra]=token.split('.')
    if(!payload||!mac||extra!==undefined)return false
    const received=Buffer.from(mac,'base64url'),expected=signature(payload,key)
    if(received.length!==expected.length||!timingSafeEqual(received,expected))return false
    const c=JSON.parse(Buffer.from(payload,'base64url').toString()) as Claims
    return c.user===scope.user&&c.attempt===scope.attempt&&c.question===scope.question&&
      (c.purpose??'live')===(scope.purpose??'live')&&c.version===SPEAKING_AUDIO_POLICY_VERSION&&Number.isFinite(c.issued)&&
      now>=c.issued&&now-c.issued<2*60*60*1000
  }catch{return false}
}
