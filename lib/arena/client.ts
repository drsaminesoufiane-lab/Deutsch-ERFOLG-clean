import { supabase } from '@/lib/supabase'
import { requiresLiveArenaAuthorization } from '@/lib/arena/live-authorization'
import { readSupabaseSessionClaims } from '@/lib/arena/access-session'

type RpcResult<T> = { data: T | null; error: { message: string; code?: string } | null }
let capability: { token: string; expiresAt: number; sessionId: string } | null = null
let pending: Promise<string> | null = null

async function getCapability() {
  if (capability && capability.expiresAt > Date.now() + 20_000) return capability.token
  if (!pending) pending = (async () => {
    const { data } = await supabase.auth.getSession()
    const accessToken = data.session?.access_token
    if (!accessToken) throw new Error('Connexion requise')
    const claims = readSupabaseSessionClaims(accessToken)
    if (!claims) throw new Error('Session invalide')
    const res = await fetch('/api/arena/session', { method: 'POST', headers: { Authorization: `Bearer ${accessToken}` }, cache: 'no-store' })
    const body = await res.json()
    if (!res.ok || typeof body.token !== 'string') throw new Error(body.error || 'Session Arena indisponible')
    capability = { token: body.token, expiresAt: Date.now() + 270_000, sessionId: claims.sessionId }
    return body.token as string
  })().finally(() => { pending = null })
  return pending
}

/** Backend principal remains the default. Only the server gateway is used when explicitly enabled. */
export async function arenaRpc<T = any>(name: string, args: Record<string, unknown> = {}): Promise<RpcResult<T>> {
  if (process.env.NEXT_PUBLIC_DE_ARENA_BACKEND !== 'arena') {
    const result = await supabase.rpc(name as never, args as never)
    return result as unknown as RpcResult<T>
  }
  try {
    let token = await getCapability()
    const headers: Record<string, string> = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
    if (requiresLiveArenaAuthorization(name, args)) {
      const { data } = await supabase.auth.getSession()
      const accessToken = data.session?.access_token
      if (!accessToken) throw new Error('Connexion requise')
      const claims = readSupabaseSessionClaims(accessToken)
      if (!claims) throw new Error('Session invalide')
      if (capability?.sessionId !== claims.sessionId) {
        capability = null
        token = await getCapability()
        headers.Authorization = `Bearer ${token}`
      }
      headers['X-DE-User-Token'] = accessToken
    }
    const res = await fetch('/api/arena/rpc', { method: 'POST', headers, body: JSON.stringify({ name, args }), cache: 'no-store' })
    const body = await res.json()
    if (!res.ok) return { data: null, error: { message: body.error || 'Arena indisponible', code: String(res.status) } }
    return { data: body.data as T, error: null }
  } catch (error) {
    return { data: null, error: { message: error instanceof Error ? error.message : 'Arena indisponible' } }
  }
}
