/** Goethe-Zertifikat B1 / ÖSD Zertifikat B1 share the modular format.
 * Sources: bfu.goethe.de/b1_mod/{schreiben,sprechen}.php and ÖSD ZB1 rules.
 * AI ratings remain pedagogical estimates. Pronunciation cannot be inferred from text.
 */
export const isModularB1 = (provider: unknown, level: unknown) =>
  (provider === 'goethe' || provider === 'oesd') && String(level).toLowerCase() === 'b1'

export const writingZeroWordLimit = (part:number) => part === 2 ? 20 : 40
export const writingMaxima = (part: number): number[] => part === 2 ? [4, 4, 6, 6] : [10, 10, 10, 10]
export const writingCriteria = ['Erfüllung', 'Kohärenz', 'Wortschatz', 'Strukturen'] as const
export const speakingMaxima = (part: number): number[] =>
  part === 0 ? [8, 4, 8, 8] : part === 1 ? [12, 4, 12, 12] : [16]
export const speakingCriteria = (part: number): string[] =>
  part === 2 ? ['Erfüllung'] : ['Erfüllung', part === 1 ? 'Kohärenz' : 'Interaktion', 'Wortschatz und Register', 'Strukturen']
export const speakingSeconds = (part: number) => part === 2 ? 120 : 180

/** Tasks may carry the actual stimulus in the part's instruction or texts. */
export function composeB1Task(part:{instruction?:unknown;texts?:unknown},prompt:unknown):string {
  const texts=Array.isArray(part.texts)?part.texts.filter(t=>t&&typeof t.body==='string')
    .map(t=>(typeof t.title==='string'?t.title+'\n':'')+t.body):[]
  return [...new Set([part.instruction,...texts,prompt].filter((v):v is string=>typeof v==='string'&&Boolean(v.trim())))]
    .join('\n\n').slice(0,5000)
}


/** The rubric uses A–E bands. Apply weights on the server, never accept model totals. */
export function rubricPoints(bands: unknown, maxima: number[], zeroOnTask = false): number[] | null {
  if (!Array.isArray(bands) || bands.length !== maxima.length ||
      bands.some(x => !Number.isInteger(x) || x < 0 || x > 4)) return null
  if (zeroOnTask && bands[0] === 0) return maxima.map(() => 0)
  return maxima.map((max, i) => max * (bands[i] as number) / 4)
}

export type SpokenLine = { role: 'student' | 'examiner'; text: string }
export function parseSpokenAnswer(raw: unknown): SpokenLine[] | null {
  if (typeof raw !== 'string' || raw.length > 30000) return null
  try {
    const rows: unknown = JSON.parse(raw)
    if (!Array.isArray(rows) || rows.length > 300) return null
    if (rows.some(r => !r || !['student','examiner'].includes(r.role) ||
      typeof r.text !== 'string' || r.text.length > 5000)) return null
    return rows as SpokenLine[]
  } catch { return null }
}
export function serializeSpokenAnswer(lines: SpokenLine[]): string {
  const safe = lines.filter(l => l.text.trim()).map(l => ({role:l.role,text:l.text.trim().slice(0,5000)}))
  const raw = JSON.stringify(safe)
  if (raw.length > 30000) throw Error('response_size')
  return raw
}

export function aggregateB1(
  skill:'schreiben'|'sprechen',
  reports:({points?:number;maximum?:number;part?:number;unanswered?:boolean;acoustic?:{pronunciation?:{score:number;maxScore:number}}}|undefined)[]
):{points:number;maximum:number;complete:boolean}|null {
  if(reports.length!==3)return null
  const expected=skill==='schreiben'?[40,40,20]:[28,40,16]
  let points=0,complete=true
  for(let i=0;i<3;i++){
    const r=reports[i]
    if(!r){complete=false;continue}
    if(r.part!==i||r.maximum!==expected[i]||typeof r.points!=='number'||
      !Number.isFinite(r.points)||r.points<0||r.points>expected[i])return null
    points+=r.points
  }
  if(skill==='sprechen'){
    // Pronunciation is assessed across the speech actually produced.
    // An unanswered part earns no task points but supplies no acoustic evidence.
    const pronunciation=reports.filter(r=>!r?.unanswered).map(r=>r?.acoustic?.pronunciation)
    if(pronunciation.length===0)return {points,maximum:84,complete}
    if(pronunciation.every(p=>p&&p.maxScore===16&&Number.isFinite(p.score)&&p.score>=0&&p.score<=16)){
      if(pronunciation.length)points+=Math.round(pronunciation.reduce((sum,p)=>sum+(p?.score??0),0)/pronunciation.length)
    }else if(complete&&pronunciation.length>0&&pronunciation.every(p=>!p)){
      return {points,maximum:84,complete}
    }else complete=false
    return {points,maximum:100,complete}
  }
  return {points,maximum:expected.reduce((a,b)=>a+b,0),complete}
}
