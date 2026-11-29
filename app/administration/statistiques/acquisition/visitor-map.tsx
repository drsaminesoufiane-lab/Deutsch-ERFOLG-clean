'use client'
import {useState} from 'react'
import {landPaths,countryPoints} from './world-map-data'
type Item={name:string;value:number}
export default function VisitorMap({rows,name,format,empty,unavailable,title}:{rows:Item[]|null|undefined;name:(s:string)=>string;format:(n:number)=>string;empty:string;unavailable:string;title:string}){
 const [selected,setSelected]=useState<string|null>(null)
 const active=rows?.find(r=>r.name===selected)
 const max=Math.max(1,...(rows||[]).map(r=>r.value))
 const describe=(r:Item)=>name(r.name)+' · '+format(r.value)
 return <div dir="ltr"><svg className="de-acq-map" viewBox="0 0 720 300" role="group" aria-label={title}><g fill="#e6dfdc" stroke="#f7f5f4" strokeWidth=".35" fillRule="evenodd">{landPaths.map((p,i)=><path key={i} d={p}/>)}</g>{(rows||[]).filter(r=>r.value>0&&countryPoints[r.name]).map(r=>{const [cx,cy]=countryPoints[r.name];return <circle key={r.name} cx={cx} cy={cy} r={4+9*Math.sqrt(r.value/max)} fill={selected===r.name?'var(--admin-ink,#361020)':'var(--admin-gold-text,#806337)'} opacity=".86" stroke="white" strokeWidth="1.4" role="button" tabIndex={0} aria-label={describe(r)} aria-pressed={selected===r.name} onClick={()=>setSelected(r.name)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setSelected(r.name)}}}><title>{describe(r)}</title></circle>})}</svg><p className="de-acq-map-caption" aria-live="polite">{active?describe(active):rows==null?unavailable:rows.length?title:empty}</p><div className="de-acq-map-list">{(rows||[]).map(r=><button type="button" key={r.name} aria-pressed={selected===r.name} onClick={()=>setSelected(r.name)}>{describe(r)}</button>)}</div></div>
}
