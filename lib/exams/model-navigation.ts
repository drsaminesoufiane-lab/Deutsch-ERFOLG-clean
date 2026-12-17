/** Read the editorial Modelltest number from its human-facing title. */
export function modelltestNumber(input: string | { title?: string; catalog_number?: number | null }): number | null {
  if (typeof input !== 'string' && Number.isInteger(input.catalog_number) && Number(input.catalog_number) > 0) return Number(input.catalog_number)
  const title = typeof input === 'string' ? input : input.title || ''
  const named = title.match(/\bmodelltest\s*(?:nr\.?\s*)?0*(\d+)\b/i)
  if (named) return Number(named[1])
  const trailing = title.match(/\b0*(\d+)\s*$/)
  return trailing ? Number(trailing[1]) : null
}

type NamedRevision={id:string;title:string}

/** Match a displayed model to a skill revision without guessing between duplicates. */
export function matchingModelRevision<T extends NamedRevision>(model:NamedRevision,rows:readonly T[]):T|undefined {
 const exact=rows.find(row=>row.id===model.id)
 if(exact)return exact
 const number=modelltestNumber(model.title)
 if(number===null)return undefined
 const matches=rows.filter(row=>modelltestNumber(row.title)===number)
 return matches.length===1?matches[0]:undefined
}

export function revisionSkill<T extends string>(revision:string,catalogs:readonly {skill:T;rows:readonly {id:string}[]}[]):T|undefined {
 const matches=catalogs.filter(c=>c.rows.some(row=>row.id===revision))
 return matches.length===1?matches[0].skill:undefined
}
