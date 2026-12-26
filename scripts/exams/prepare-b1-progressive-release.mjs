// Export only the approved B1 release scope. No network or database writes.
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve,relative,isAbsolute} from 'node:path'
import {parseExamImportPackage} from '../../lib/exams/import-package.ts'
const output=process.argv[2]
if(!output)throw Error('Usage: node --experimental-strip-types scripts/exams/prepare-b1-progressive-release.mjs /absolute/external/file.json')
const destination=resolve(output), rel=relative(process.cwd(),destination)
if(!rel.startsWith('..')&&!isAbsolute(rel))throw Error('Export must be outside the repository')
const revisions=[]
for(const [provider,folder] of [['goethe','de-original-skills-b1'],['oesd','de-original-skills-multi']]){
 for(let n=1;n<=10;n++){
  const number=String(n).padStart(2,'0')
  const source=JSON.parse(readFileSync('content-production/'+folder+'/'+provider+'-b1-modelltest-'+number+'-skills.json','utf8'))
  for(const original of source.revisions){
   const r=structuredClone(original),skill=r.content.skill
   if(!['schreiben','sprechen'].includes(skill)&&!(skill==='hoeren'&&n===1))continue
   r.model ||= provider+'-b1-m'+number+'-'+skill
   r.content.catalog_number=n
   r.content.exam_group_id=source.package_id
   revisions.push(r)
  }
 }
}
const validated=parseExamImportPackage(revisions)
if(validated.length!==42||validated.some(r=>r.level!=='b1'||!['goethe','oesd'].includes(r.providers[0])))throw Error('Unexpected release scope')
writeFileSync(destination,JSON.stringify({revisions:validated},null,2),{mode:0o600,flag:'wx'})
console.log('42 brouillons exportés, dont 40 modules Schreiben/Sprechen et 2 Hören M01.')
