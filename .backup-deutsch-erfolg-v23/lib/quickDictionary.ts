import type { Word } from '@/app/espace-etudiant/apprentissage/woerterbuch-b1/vocabulary'
export type DictLanguage = 'fr'|'en'|'ar'|'de'
export const normalize = (s: string) => s.normalize('NFKC').toLocaleLowerCase('de').trim().replace(/\s+/g,' ')
const bare = (s: string) => normalize(s).replace(/^(der|die|das) /,'')
const fuzzy = (s: string) => normalize(s).replace(/ß/g,'ss').normalize('NFD').replace(/\p{M}/gu,'')
export function translation(w: Word, lang: DictLanguage): string {
  return (lang==='de' ? w.definitionDe : w[lang])?.trim() || ''
}
export function buildIndex(words: Word[]) {
  const exact = new Map<string, Word[]>()
  const indexed = words.filter(w=>typeof w.de==='string' && w.de.trim()).map(w=>{
    const terms = [normalize(w.de),bare(w.de),...(w.plural?[normalize(w.plural),bare(w.plural)]:[])].filter(Boolean)
    for(const term of new Set(terms)) {
      const hits=exact.get(term)||[]; hits.push(w); exact.set(term,hits)
    }
    return {w,terms,keys:[w.de,w.plural,w.fr,w.en,w.ar,w.definitionDe].filter((x):x is string=>typeof x==='string').map(fuzzy)}
  })
  const order=(hits:Word[],lang:DictLanguage)=>[...hits].sort((a,b)=>Number(!!translation(b,lang))-Number(!!translation(a,lang)))
  return {
    lookup(term:string,lang:DictLanguage){return order(exact.get(normalize(term))||[],lang)},
    search(query:string,lang:DictLanguage){
      const q=fuzzy(query), n=normalize(query); if(!q)return []
      const matches=indexed.flatMap(({w,terms,keys})=>{
        const rank=terms.includes(n)?0:terms.some(t=>fuzzy(t)===q)?1:terms.some(t=>fuzzy(t).startsWith(q))?2:keys.some(k=>k===q)?3:keys.some(k=>k.includes(q))?4:99
        return rank===99?[]:[{w,rank}]
      })
      matches.sort((a,b)=>a.rank-b.rank||Number(!!translation(b.w,lang))-Number(!!translation(a.w,lang)))
      return matches.slice(0,30).map(x=>x.w)
    }
  }
}
let pending:Promise<ReturnType<typeof buildIndex>>|undefined
export function loadDictionary(){
  if(!pending) pending=import('@/app/espace-etudiant/apprentissage/woerterbuch-b1/vocabulary').then(m=>buildIndex(m.vocabulary)).catch(e=>{pending=undefined;throw e})
  return pending
}
