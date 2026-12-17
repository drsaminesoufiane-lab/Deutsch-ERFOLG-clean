import {studentAcousticEnabled} from './student-speaking-policy'
import {getSpeakingEvidence,clearSpeakingEvidence} from './speaking-audio'
export async function evaluateB1Speaking(token:string,attempt:string,question:string,language:string){
  if(!studentAcousticEnabled())throw Error('student_audio_disabled')
  const evidence=getSpeakingEvidence(attempt,question)
  if(!evidence)throw Error('audio_missing')
  const form=new FormData()
  form.set('attempt',attempt);form.set('question',question);form.set('language',language)
  form.set('consentToken',evidence.consent);form.set('audio',evidence.blob,'response.wav')
  const response=await fetch('/api/exams/speaking/audio-evaluate',{
    method:'POST',headers:{Authorization:'Bearer '+token},body:form,cache:'no-store',
    signal:AbortSignal.timeout(60000)
  })
  const result=await response.json()
  if(!response.ok)throw Error(response.status===429?'quota':result.error||'evaluation_failed')
  clearSpeakingEvidence(attempt,question)
  return result
}
