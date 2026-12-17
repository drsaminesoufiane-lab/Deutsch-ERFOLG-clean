import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import ts from 'typescript'
function load(name,dependencies={}){
 const source=readFileSync(new URL('../../lib/speaking/'+name+'.ts',import.meta.url),'utf8')
 const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText
 const module={exports:{}}
 runInNewContext(js,{module,exports:module.exports,require:n=>{if(n in dependencies)return dependencies[n];throw Error('unexpected import')}})
 return module.exports
}
const topics=load('topics')
const {buildExaminerPrompt}=load('prompt',{'./topics':topics})
test('each B1 examiner and part keeps the task and neutral redirection rules',()=>{
 for(const voiceGender of ['male','female'])for(const examPart of [0,1,2]){
  const prompt=buildExaminerPrompt({level:'B1',topic:'Freizeit',mode:'planning',voiceGender,examPart,
   taskPrompt:'Planen Sie einen Ausflug in den Park.'})
  assert.match(prompt,/Planen Sie einen Ausflug in den Park/)
  assert.match(prompt,voiceGender==='male'?/Herr Müller/:/Frau Zvenia/)
  assert.match(prompt,/Bei Themenwechseln/)
  assert.match(prompt,/DE_EXAM_REFOCUS/)
  assert.match(prompt,/Keine Korrekturen, Lösungen/)
 }
})
