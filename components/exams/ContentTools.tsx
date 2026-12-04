'use client'
import {useState} from 'react'
import type {Part} from './data'

type Draft={title:string;minutes:number;pass:number;parts:Part[]}
export default function ContentTools({raw,update}:{raw:string;update:(text:string)=>void}){
 const [partIndex,setPart]=useState(0)
 let doc:Draft
 try{doc=JSON.parse(raw);if(!Array.isArray(doc.parts))return null}catch{return null}
 const index=Math.min(partIndex,doc.parts.length-1),part=doc.parts[index]
 function change(edit:(draft:Draft)=>void){edit(doc);update(JSON.stringify(doc,null,2))}
 return <fieldset><legend>Paramètres et structure</legend>
 <label>Titre <input value={doc.title||''} onChange={e=>change(d=>{d.title=e.target.value})}/></label>
 <label>Durée en minutes <input type="number" min="1" value={doc.minutes} onChange={e=>change(d=>{d.minutes=e.target.valueAsNumber})}/></label>
 <label>Seuil sur 100 <input type="number" min="0" max="100" value={doc.pass} onChange={e=>change(d=>{d.pass=e.target.valueAsNumber})}/></label>
 <button onClick={()=>{change(d=>{d.parts.push({title:'Teil '+(d.parts.length+1),instruction:'',texts:[],questions:[]})});setPart(doc.parts.length-1)}}>Ajouter une partie</button>
 {part&&<><select aria-label="Partie à éditer" value={index} onChange={e=>setPart(Number(e.target.value))}>{doc.parts.map((p,i)=><option key={i} value={i}>{p.title}</option>)}</select>
 <button onClick={()=>change(d=>{d.parts[index].texts.push({title:'',body:''})})}>Ajouter un texte</button>
 <button onClick={()=>change(d=>{d.parts[index].questions.push({id:crypto.randomUUID(),prompt:'',options:['',''],why:''})})}>Ajouter une question</button></>}
 </fieldset>
}
