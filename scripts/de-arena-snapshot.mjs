#!/usr/bin/env node
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { chmod, mkdir, readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const repo = path.resolve(here, '..')
const envPath = path.join(repo, '.env.local')
const parseEnv = text => Object.fromEntries(text.split(/\r?\n/).flatMap(line => {
  const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
  return match ? [[match[1], match[2].replace(/^(["'])(.*)\1$/, '$2')]] : []
}))
const local = await readFile(envPath, 'utf8').then(parseEnv)
const primaryUrl = process.env.SUPABASE_PRIMARY_DB_URL || local.SUPABASE_PRIMARY_DB_URL
const arenaUrl = process.env.SUPABASE_ARENA_DB_URL || local.SUPABASE_ARENA_DB_URL
const output = path.resolve(process.argv[2] || '')
if (!process.argv[2] || !primaryUrl || !arenaUrl) throw new Error('Usage: node scripts/de-arena-snapshot.mjs <secure-output-directory>; set SUPABASE_PRIMARY_DB_URL and SUPABASE_ARENA_DB_URL')
const relative = path.relative(repo, output)
if (!relative.startsWith('..') && !path.isAbsolute(relative)) throw new Error('Snapshot directory must be outside the repository')
const parseUrl = value => {
  const u = new URL(value)
  if (!['postgres:', 'postgresql:'].includes(u.protocol) || !u.hostname || !u.username || !u.pathname.slice(1)) throw new Error('Invalid PostgreSQL connection URL')
  return { host: u.hostname, port: u.port || '5432', user: decodeURIComponent(u.username), password: decodeURIComponent(u.password), database: decodeURIComponent(u.pathname.slice(1)), sslmode: u.searchParams.get('sslmode') || 'require' }
}
const targets = [['primary', parseUrl(primaryUrl)], ['arena', parseUrl(arenaUrl)]]
process.umask(0o077)
await mkdir(output, { recursive: true, mode: 0o700 })
const stamp = new Date().toISOString().replace(/[:.]/g, '-')
for (const [label, connection] of targets) {
  const file = path.join(output, `${stamp}-${label}.dump`)
  const args = ['--format=custom', '--no-owner', '--no-acl', '--host', connection.host, '--port', connection.port, '--username', connection.user, '--dbname', connection.database, '--file', file]
  const env = { ...process.env, PGPASSWORD: connection.password, PGSSLMODE: connection.sslmode }
  const dump = spawnSync('pg_dump', args, { env, stdio: 'inherit' })
  if (dump.error || dump.status !== 0) throw new Error(`pg_dump failed for ${label}; inspect its error output`)
  await chmod(file, 0o600)
  const list = spawnSync('pg_restore', ['--list', file], { encoding: 'utf8', env: { ...env, PGPASSWORD: '' }, maxBuffer: 20 * 1024 * 1024 })
  if (list.error || list.status !== 0) throw new Error(`pg_restore --list failed for ${label}`)
  const entries = list.stdout.split(/\r?\n/).filter(line => line && !line.startsWith(';')).length
  if (!entries) throw new Error(`Backup archive for ${label} contains no objects`)
  const digest = createHash('sha256')
  const { createReadStream } = await import('node:fs')
  await new Promise((resolve, reject) => createReadStream(file).on('data', chunk => digest.update(chunk)).on('end', resolve).on('error', reject))
  const info = await stat(file)
  console.log(`${label}: archive_verified=true entries=${entries} bytes=${info.size} sha256=${digest.digest('hex')} file=${file}`)
}
