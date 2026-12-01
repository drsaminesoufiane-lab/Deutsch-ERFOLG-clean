import type { Word } from '@/app/espace-etudiant/apprentissage/woerterbuch-b1/vocabulary'
export type DictLanguage = 'fr'|'en'|'ar'|'de'
export const normalize = (s: string) => s.normalize('NFKC').toLocaleLowerCase('de').trim().replace(/\s+/g,' ')
const bare = (s: string) => normalize(s).replace(/^(der|die|das) /,'')
const fuzzy = (s: string) => normalize(s).replace(/ß/g,'ss').normalize('NFD').replace(/\p{M}/gu,'')
export function translation(w: Word, lang: DictLanguage): string {
  return (lang==='de' ? w.definitionDe : w[lang])?.trim() || ''
}
// DE_DICTIONARY_FORMS_V23 — local lemma lookup, no external calls.
const extraTerms: [string,string,string,string,string,string?][] = [
 ['ich','je','I','أنا','Personalpronomen, 1. Person Singular'],
 ['du','tu','you','أنت','Personalpronomen, 2. Person Singular'],
 ['er','il','he','هو','Personalpronomen'], ['sie','elle / ils / elles','she / they','هي / هم','Personalpronomen'], ['es','il / ce','it','هو / هي','Personalpronomen'],
 ['wir','nous','we','نحن','Personalpronomen'], ['ihr','vous / leur / son','you / their / her','أنتم / لهم / لها','Personal- oder Possessivpronomen'],
 ['mein','mon / ma / mes','my','لي / خاصتي','Possessivartikel','meine meinen meinem meiner meines'],
 ['dein','ton / ta / tes','your','لك / خاصتك','Possessivartikel','deine deinen deinem deiner deines'],
 ['sein','son / sa / ses','his / its','له / خاصته','Possessivartikel','seine seinen seinem seiner seines'],
 ['unser','notre / nos','our','لنا','Possessivartikel','unsere unseren unserem unserer unseres'],
 ['ein','un / une','a / an','أداة تنكير','Unbestimmter Artikel','eine einen einem einer eines'],
 ['der','le / la / les (selon le cas)','the','أداة تعريف','Bestimmter Artikel','den dem des das die'],
 ['mit','avec','with','مع','Präposition mit Dativ'], ['und','et','and','و','Konjunktion'], ['aus','de / depuis','from / out of','من','Präposition mit Dativ'],
 ['zu','à / vers','to','إلى','Präposition'], ['in','dans / en','in / into','في / إلى','Präposition'],
 ['der Ball','ballon / balle','ball','كرة','Ein runder Gegenstand zum Spielen','Bälle Bällen Balls Balles'],
 ['der Sohn','fils','son','ابن','Männliches Kind','Söhne Söhnen Sohnes'],
 ['der Vater','père','father','أب','Männlicher Elternteil','Väter Vätern Vaters'],
 ['das Verb','verbe','verb','فعل','Wort für eine Handlung oder einen Zustand','Verben'],
 ['der Akkusativ','accusatif','accusative','حالة النصب','Vierter Fall'], ['der Dativ','datif','dative','حالة الجر','Dritter Fall'], ['der Nominativ','nominatif','nominative','حالة الرفع','Erster Fall'],
 ['wem','à qui','to whom','لمن','Fragewort im Dativ'], ['was','quoi / que','what','ماذا','Fragewort'], ['Indien','Inde','India','الهند','Land in Asien'],
 ['Herr','Monsieur','Mr / gentleman','السيد','Anrede für einen Mann','Herrn'],
 ['die Institution','institution','institution','مؤسسة','Einrichtung','Institutionen'], ['der Empfänger','destinataire','recipient','متلقٍّ','Person, die etwas erhält','Empfängern'],
]
const curatedAliases: Record<string,string[]> = {
 kommen:['komme','kommst','kommt','kam','kamen','kamst','gekommen'], geben:['gebe','gibst','gibt','gab','gaben','gegeben'], bringen:['bringe','bringst','bringt','brachte','brachten','gebracht'],
 sein:['bin','bist','ist','sind','seid','war','waren','gewesen'], haben:['habe','hast','hat','habt','hatte','hatten','gehabt'], werden:['werde','wirst','wird','werdet','wurde','wurden','geworden'],
 nehmen:['nehme','nimmst','nimmt','nahm','nahmen','genommen'], sehen:['sehe','siehst','sieht','sah','sahen','gesehen'], sprechen:['spreche','sprichst','spricht','sprach','sprachen','gesprochen'],
 fahren:['fahre','fährst','fährt','fuhr','fuhren','gefahren'], lesen:['lese','liest','las','lasen','gelesen'], essen:['esse','isst','aß','aßen','gegessen'],
 können:['kann','kannst','könnt','konnte','konnten'], müssen:['muss','musst','müsst','musste','mussten'], dürfen:['darf','darfst','dürft','durfte','durften'], wollen:['will','willst','wollt','wollte','wollten'], wissen:['weiß','weißt','wisst','wusste','wussten'],
}
function inflected(w:Word):string[]{
 const lemma=bare(w.de),out=new Set<string>(); const add=(s:string)=>{if(/^[\p{L}]+$/u.test(s))out.add(normalize(s))}
 const cat=normalize(w.category||'');
 if(cat==='verbe'||cat==='verb'){
  if(/^[\p{L}]+en$/u.test(lemma)&&!['sein','haben','werden','wissen','können','müssen','dürfen','wollen','sollen','mögen'].includes(lemma)){
   const root=lemma.slice(0,-2);if(root.length>=2){for(const ending of (w.forms||curatedAliases[lemma]?['e']:['e','st','t','te','test','ten','tet']))add(root+ending);if(/[td]$/.test(root))for(const ending of ['est','et','ete','eten'])add(root+ending)}
  }
  for(const a of curatedAliases[lemma]||[])add(a)
  // Only a single lexical form; never index auxiliary or a detached prefix alone.
  for(const piece of (w.forms||'').split(/\s*[–—;]\s*/)){
   const p=piece.trim().replace(/^(hat|ist)\s+/,'').replace(/^sich\s+/,'');if(!p.includes(' '))add(p)
  }
 }
 if(w.plural){const p=bare(w.plural);if(/^[\p{L}]+$/u.test(p)&&!/[ns]$/.test(p))add(p+'n')}
 if(cat==='adjectif'||cat==='adjektiv'){if(/^[\p{L}]{3,}$/u.test(lemma))for(const ending of ['e','en','em','er','es'])add(lemma+ending)}
 return [...out]
}

export function buildIndex(words: Word[]) {
  const exact = new Map<string, Word[]>()
  const forms = new Map<string, Word[]>()
  function addForm(term:string,w:Word){const hits=forms.get(term)||[];if(!hits.some(x=>x.id===w.id)){hits.push(w);forms.set(term,hits)}}
  const supplemental:Word[]=extraTerms.map(([de,fr,en,ar,definitionDe],i)=>({id:-23000-i,de,fr,en,ar,definitionDe,category:'Wort',example:'',exampleFr:''}))
  for(const [i,w] of supplemental.entries()){
    for(const term of [normalize(w.de),bare(w.de),...(extraTerms[i][5]||'').split(' ').filter(Boolean).map(normalize)])addForm(term,w)
  }
  const indexed = words.filter(w=>typeof w.de==='string' && w.de.trim()).map(w=>{
    const terms = [normalize(w.de),bare(w.de),...(w.plural?[normalize(w.plural),bare(w.plural)]:[])].filter(Boolean)
    for(const term of new Set(terms)) {
      const hits=exact.get(term)||[]; hits.push(w); exact.set(term,hits)
    }
    for(const term of inflected(w))addForm(term,w)
    return {w,terms,keys:[w.de,w.plural,w.fr,w.en,w.ar,w.definitionDe].filter((x):x is string=>typeof x==='string').map(fuzzy)}
  })
  const order=(hits:Word[],lang:DictLanguage)=>[...hits].sort((a,b)=>Number(!!translation(b,lang))-Number(!!translation(a,lang)))
  return {
    lookup(term:string,lang:DictLanguage){const n=normalize(term),direct=exact.get(n)||[],related=forms.get(n)||[];return order(direct.length?direct:related,lang)},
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
