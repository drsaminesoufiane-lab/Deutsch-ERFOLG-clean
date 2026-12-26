// Read-only inventory of publication candidates. Never publishes or calls a service.
import {readFileSync,readdirSync} from 'node:fs'
const read=p=>JSON.parse(readFileSync(p,'utf8'))
const base='content-production'
const refs=read(base+'/audio-preparation/cloudinary-references.json').assets
const quality=read(base+'/audio-preparation/audio-quality.json').assets
const plans=read(base+'/audio-preparation/playback-plans.json').assets
const manifest=read(base+'/audio-preparation/goethe-oesd-b1-manifest.json').assets
const result=[]
for(const provider of ['goethe','oesd','telc'])for(const skill of ['lesen','hoeren','schreiben','sprechen',...(provider==='telc'?['sprachbausteine']:[])]){
 const dir=provider==='goethe'?'de-original-skills-b1':'de-original-skills-multi'
 let candidates=[]
 for(const file of readdirSync(base+'/'+dir).filter(f=>f.endsWith('-skills.json')&&f.startsWith(provider+'-b1-modelltest-'))){
  const doc=read(base+'/'+dir+'/'+file)
  const rev=doc.revisions.find(r=>r.content?.skill===skill)
  if(!rev)continue
  const n=doc.catalog_number
  const reasons=[]
  if(skill==='hoeren'){
   for(let part=1;part<=rev.content.parts.length;part++){
    const asset=manifest.find(a=>a.references.some(r=>r.provider===provider&&r.package===doc.package_id&&r.part===part))
    if(!asset||!refs[asset.fingerprint]||quality[asset.fingerprint]?.sha256!==refs[asset.fingerprint].sha256||
      quality[asset.fingerprint]?.state!=='automated-approved'||!plans[asset.fingerprint]?.audio_available||
      (plans[asset.fingerprint]?.playback_unit==='each_text'&&!['verified','separate-takes'].includes(plans[asset.fingerprint]?.cue_status)))reasons.push('audio_part_'+part)
   }
  }
  if(!rev.content.parts?.length)reasons.push('missing_parts')
  candidates.push({number:n,model:rev.model,technical:reasons.length?'hold':'candidate',reasons})
 }
 if(skill==='lesen'&&['goethe','oesd'].includes(provider)){
  const name=provider==='goethe'?'goethe-b1-lesen-complet':'oesd-b1-lesen'
  candidates=read(base+'/de-original-lesen-b1/bundles/'+name+'.json').map((rev,i)=>({
   number:i+1,model:rev.model,technical:rev.content?.parts?.length?'candidate':'hold',
   reasons:rev.content?.parts?.length?[]:['missing_parts']
  }))
 }
 result.push({provider,level:'b1',skill,candidates:candidates.sort((a,b)=>a.number-b.number),
  note:skill==='hoeren'?'Audio receipts are automated; publication still requires authorization.':'Candidate only, pending editorial and rights review.'})
}
for(const provider of ['goethe','oesd','telc'])for(const skill of ['lesen','hoeren','schreiben','sprechen',...(provider==='telc'?['sprachbausteine']:[])]){
 result.push({provider,level:'b2',skill,candidates:Array.from({length:10},(_,i)=>({
  number:i+1,technical:'hold',reasons:['editorial_and_format_review_required']
 }))})
}
console.log(JSON.stringify({note:'Local candidates only. Existing production publication and student permissions are not inferred.',result},null,2))
