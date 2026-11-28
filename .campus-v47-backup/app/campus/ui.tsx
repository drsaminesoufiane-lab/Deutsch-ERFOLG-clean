'use client'
import {useCampus} from './CampusLanguage'
import { useState, type ReactNode, type FormEvent } from 'react'
import { supabase } from '@/lib/supabase'
export type Row = Record<string, any>
export const themes: Record<string,[string,string,string]> = {navy:['Royal Navy','#192B43','#B49760'],burgundy:['Bordeaux Prestige','#391021','#D6B56D'],emerald:['Emerald Prestige','#123D32','#B49760'],purple:['Royal Purple','#442459','#CBB1DB'],ocean:['Ocean Blue','#12517B','#79BDDB'],black:['Black Edition','#202124','#D6B56D'],terracotta:['Terracotta','#80432F','#E0B59A'],slate:['Modern Slate','#344454','#93B5B5']}
export const money=(n:unknown)=>new Intl.NumberFormat('fr-MA',{style:'currency',currency:'MAD'}).format(Number(n)||0)
export async function rpc(name:string,args:Record<string,unknown>={}) {const {data,error}=await supabase.rpc(name,args);if(error)throw new Error(error.message);return data}
export const err=(e:unknown)=>e instanceof Error?e.message:'Une erreur est survenue.'
export function Field({label,name,type='text',required=true,defaultValue='',children}:{label:string;name:string;type?:string;required?:boolean;defaultValue?:string|number;children?:ReactNode}){const {t}=useCampus();return <label className="cp-field"><span>{t(label)}</span>{children?<select name={name} required={required} defaultValue={defaultValue}>{children}</select>:<input name={name} type={type} required={required} defaultValue={defaultValue} {...(type==='number'?{min:0,step:'0.01'}:{})}/>}</label>}
export function Form({title,children,onSave,busy,label='Enregistrer'}:{title:string;children:ReactNode;onSave:(data:Record<string,string>)=>Promise<boolean>;busy:boolean;label?:string}){const {t}=useCampus();async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();const f=e.currentTarget;const d=Object.fromEntries(Array.from(new FormData(f).entries()).map(([k,v])=>[k,String(v)]));if(await onSave(d))f.reset()}return <form className="cp-panel" onSubmit={submit}><h2>{t(title)}</h2><div className="cp-fields">{children}</div><button disabled={busy}>{t(label)}</button></form>}
export function Table({headers,children}:{headers:string[];children:ReactNode}){const {t}=useCampus();return <div className="cp-panel cp-table"><table><thead><tr>{headers.map(h=><th key={h}>{t(h)}</th>)}</tr></thead><tbody>{children}</tbody></table></div>}
export const empty=<option value="">— Sélectionner —</option>
export function RoleFields({initial=[]}:{initial?:string[]}){return <div className="cp-checks">{[['students','Dossiers et inscriptions'],['classes','Classes et horaires (toutes les classes)'],['finance','Tarifs, échéances et paiements'],['settings','Apparence']].map(([v,l])=><label key={v}><input type="checkbox" name={'perm_'+v} defaultChecked={initial.includes(v)}/>{l}</label>)}</div>}
export function roleData(d:Record<string,string>){return {...d,permissions:['students','classes','finance','settings'].filter(p=>d['perm_'+p]==='on')}}
