/** Only independently checked boundaries for the exact approved recording are usable in exams.
 * Update this registry from reviewed playback plans when new audio is validated.
 */
export type HearingCue={start:number;end:number}
const verified:Record<string,readonly HearingCue[]>={
 '019e86bcdac6ededfec8a997ec16327fe57747664085730e48c621507ca8d69d':[
  {start:0,end:12.047},{start:12.047,end:22.322},{start:22.322,end:32.435},
  {start:32.435,end:41.326},{start:41.326,end:51.364}
 ]
}
export async function verifiedHearingCues(blob:Blob):Promise<readonly HearingCue[]|undefined>{
 if(!globalThis.crypto?.subtle)return undefined
 const digest=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())
 const hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')
 return verified[hash]
}
