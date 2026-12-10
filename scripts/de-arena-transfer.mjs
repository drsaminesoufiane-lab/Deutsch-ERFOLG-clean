import { createClient } from '@supabase/supabase-js'
import { createHash } from 'node:crypto'

const tables = [
  ['de_arena_questions_v74','id'],['de_champ_events_v845','id'],['de_champ_questions_v846','event_id,idx'],
  ['de_arena_matches_v74','id'],['de_arena_answers_v74','match_id,player,idx'],['de_arena_sanctions_v75','student_id'],['de_arena_sanction_log_v75','id'],
  ['de_battle_rooms_v83','id'],['de_battle_players_v83','room_id,player'],['de_battle_answers_v83','room_id,player,idx'],
  ['de_champ_entries_v845','event_id,student_id'],['de_champ_tournaments_v846','event_id'],['de_champ_players_v846','event_id,stage,player'],['de_champ_answers_v846','event_id,player,idx'],
  ['de_solo_daily_v843','day,level'],['de_solo_runs_v843','id'],['de_campus_events_v847','id'],['de_campus_entries_v847','event_id,student_id'],['de_campus_answers_v847','event_id,student_id,idx'],
]
const apply = process.argv.includes('--apply')
const reverse = process.argv.includes('--reverse')
const syncDeletes = process.argv.includes('--sync-deletes')
const verify = apply || syncDeletes || process.argv.includes('--verify') || process.argv.includes('--diff')
if (syncDeletes && (!apply || process.env.DE_ARENA_DRAIN_CONFIRMED !== '1')) {
  throw new Error('--sync-deletes requires --apply and DE_ARENA_DRAIN_CONFIRMED=1 after all active games are drained')
}
const required = ['NEXT_PUBLIC_SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY','SUPABASE_ARENA_URL','SUPABASE_ARENA_SECRET_KEY']
for (const key of required) if (!process.env[key]) throw new Error(`Missing environment variable: ${key}`)
const primary = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}})
const independent = createClient(process.env.SUPABASE_ARENA_URL,process.env.SUPABASE_ARENA_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false}})
const source = reverse ? independent : primary
const target = reverse ? primary : independent
let failed = false
const stable = value => Array.isArray(value) ? value.map(stable) : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map(key => [key, stable(value[key])])) : value
async function fingerprint(client, table, conflictKeys) {
  const hash = createHash('sha256')
  const keys = conflictKeys.split(',').map(key => key.trim())
  const seen = new Set()
  const rowHashes = new Map()
  const rowKeys = new Map()
  let offset = 0
  let rows = 0
  let duplicates = 0
  for (;;) {
    let query = client.from(table).select('*')
    for (const key of keys) query = query.order(key, { ascending: true })
    const { data, error } = await query.range(offset, offset + 249)
    if (error) return { error: error.code || 'read_error' }
    if (!data?.length) break
    for (const row of data) {
      const key = JSON.stringify(keys.map(name => row[name] ?? null))
      if (seen.has(key)) duplicates++
      seen.add(key)
      rowKeys.set(key, keys.map(name => row[name] ?? null))
      const rowHash = createHash('sha256').update(JSON.stringify(stable(row))).digest('hex')
      rowHashes.set(key, rowHash)
      hash.update(key)
      hash.update(':')
      hash.update(rowHash)
      hash.update('\n')
      rows++
    }
    if (data.length < 250) break
    offset += data.length
  }
  return { rows, duplicates, digest: hash.digest('hex'), rowHashes, rowKeys }
}
// Arena event rows reference school UUIDs. Mirror only the minimum school reference before copying event data.
if (!reverse) {
  const {data: eventRows, error: eventError}=await primary.from('de_campus_events_v847').select('school_a,school_b')
  if (eventError) { console.log(`campus school refs: source unavailable (${eventError.code||'error'})`); failed=true }
  else {
    const ids=[...new Set((eventRows||[]).flatMap(row=>[row.school_a,row.school_b]).filter(Boolean))]
    if (ids.length) {
      const {data: schools,error}=await primary.from('campus_schools').select('id,name,active').in('id',ids)
      if (error) { console.log(`campus school refs: lookup failed (${error.code||'error'})`); failed=true }
      else {
        console.log(`campus school refs: ${schools?.length||0} minimal references${apply?' (sync enabled)':' (dry-run; no writes)'}`)
        if (apply && schools?.length) {
          const rows=schools.map(s=>({id:s.id,display_name:s.name||'Campus',active:Boolean(s.active)}))
          const {error: writeError}=await independent.from('de_arena_school_refs').upsert(rows,{onConflict:'id'})
          if (writeError) { console.log(`campus school refs: target upsert failed (${writeError.code||'error'})`); failed=true }
        }
      }
    }
  }
}
for (const [table,onConflict] of tables) {
  const {count,error: countError}=await source.from(table).select('*',{count:'exact',head:true})
  if (countError) { console.log(`${table}: source unavailable (${countError.code||'error'})`); failed=true; continue }
  console.log(`${table}: ${count??0} source rows${apply?(reverse?' (rollback sync enabled)':' (copy enabled)'):' (dry-run; no writes)'}`)
  if (!apply || !count) continue
  for (let from=0;from<count;from+=250) {
    let page=source.from(table).select('*')
    for (const key of onConflict.split(',')) page=page.order(key.trim(),{ascending:true})
    const {data,error}=await page.range(from,Math.min(from+249,count-1))
    if (error) { console.log(`${table}: source page failed (${error.code||'error'})`); failed=true; break }
    const writeError=table==='de_arena_sanction_log_v75'
      ? (await target.rpc('de_arena_transfer_sanction_logs_v1',{p_rows:data||[]})).error
      : (await target.from(table).upsert(data||[],{onConflict,ignoreDuplicates:false})).error
    if (writeError) { console.log(`${table}: target upsert failed (${writeError.code||'error'})`); failed=true; break }
  }
}
console.log(`Direction: ${reverse?'Arena → primary (rollback sync)':'primary → Arena (initial transfer)'}`)
console.log('Excluded intentionally: auth.users, profiles, wallets/coin lots, XP history, DE Arena XP reward ledger, and Exams V8 data.')
if (!apply) console.log(`Dry-run complete (${reverse?'Arena → primary rollback direction':'primary → Arena initial transfer'}). A separate explicit --apply is required after approval.`)
if (failed) process.exitCode=1
if (verify) {
  for (const [table, keys] of tables) {
    const [from, to] = await Promise.all([fingerprint(source, table, keys), fingerprint(target, table, keys)])
    if (from.error || to.error) {
      console.log(`${table}: verification unavailable (${from.error || to.error})`)
      failed = true
      continue
    }
    let missing = 0
    let changed = 0
    for (const [key, digest] of from.rowHashes) {
      if (!to.rowHashes.has(key)) missing++
      else if (to.rowHashes.get(key) !== digest) changed++
    }
    let targetOnlyKeys = [...to.rowHashes.keys()].filter(key => !from.rowHashes.has(key))
    let targetOnly = targetOnlyKeys.length
    const unique = from.duplicates === 0 && to.duplicates === 0
    if (syncDeletes && targetOnlyKeys.length) {
      const keyNames = keys.split(',').map(key => key.trim())
      for (let offset = 0; offset < targetOnlyKeys.length; offset += 20) {
        const filters = targetOnlyKeys.slice(offset, offset + 20).map(key => {
          const values = to.rowKeys.get(key)
          return `and(${keyNames.map((name, index) => `${name}.${filterOperator(values[index])}`).join(',')})`
        }).join(',')
        const { error: deleteError } = await target.from(table).delete().or(filters)
        if (deleteError) {
          console.log(`${table}: differential delete failed (${deleteError.code || 'error'})`)
          failed = true
          break
        }
      }
      if (!failed) {
        const after = await fingerprint(target, table, keys)
        if (after.error) {
          console.log(`${table}: post-delete verification unavailable (${after.error})`)
          failed = true
        } else {
          targetOnlyKeys = [...after.rowHashes.keys()].filter(key => !from.rowHashes.has(key))
          targetOnly = targetOnlyKeys.length
        }
      }
    }
    console.log(`${table}: source/target_rows=${from.rows}/${to.rows}, missing=${missing}, changed=${changed}, target_only_preserved=${targetOnly}, duplicate_keys=${from.duplicates}/${to.duplicates}`)
    if (missing || changed || targetOnly || !unique) failed = true
  }
  if (!reverse) {
    const { data: eventRows, error: eventsError } = await primary.from('de_campus_events_v847').select('school_a,school_b')
    if (eventsError) { console.log(`campus school verification unavailable (${eventsError.code || 'read_error'})`); failed = true }
    else {
      const ids = [...new Set((eventRows || []).flatMap(row => [row.school_a, row.school_b]).filter(Boolean))]
      if (ids.length) {
        const [from, to] = await Promise.all([
          primary.from('campus_schools').select('id,name,active').in('id', ids),
          independent.from('de_arena_school_refs').select('id,display_name,active').in('id', ids),
        ])
        if (from.error || to.error) { console.log(`campus school verification unavailable (${from.error?.code || to.error?.code || 'read_error'})`); failed = true }
        else {
          const left = (from.data || []).map(row => ({ id: row.id, display_name: row.name || 'Campus', active: Boolean(row.active) })).sort((a,b) => a.id.localeCompare(b.id))
          const right = (to.data || []).map(row => ({ id: row.id, display_name: row.display_name, active: Boolean(row.active) })).sort((a,b) => a.id.localeCompare(b.id))
        const rightById = new Map(right.map(row => [row.id, JSON.stringify(row)]))
        const missing = left.filter(row => !rightById.has(row.id)).length
        const changed = left.filter(row => rightById.has(row.id) && rightById.get(row.id) !== JSON.stringify(row)).length
        const targetOnly = Math.max(0, right.length - left.length + missing)
        console.log(`campus school refs: source/target_rows=${left.length}/${right.length}, missing=${missing}, changed=${changed}, target_only_preserved=${targetOnly}`)
        if (missing || changed) failed = true
        }
      }
    }
  }
  console.log(`Verification ${failed ? 'FAILED' : 'PASSED'}; source rows checked by key and SHA-256; target-only rows ${syncDeletes ? 'synchronized after drain confirmation' : 'retained (read-only diff)'}.`)
  if (failed) process.exitCode = 1
}

function filterOperator(value) {
  if (value === null) return 'is.null'
  const text = String(value)
  if (!/^[A-Za-z0-9_:.+-]+$/.test(text)) throw new Error('Unsafe key value for differential delete; no delete was issued for this table')
  return `eq.${text}`
}
