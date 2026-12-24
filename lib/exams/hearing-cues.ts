import verified from './hearing-cues.generated.json'

/** Boundaries are usable only for the exact reviewed recording digest. */
export type HearingCue={start:number;end:number}
export async function verifiedHearingCues(blob:Blob):Promise<readonly HearingCue[]|undefined>{
 if(!globalThis.crypto?.subtle)return undefined
 const digest=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())
 const hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')
 return (verified as Record<string,HearingCue[]>)[hash]
}
