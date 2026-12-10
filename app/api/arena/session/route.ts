import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { issueArenaCapability } from '@/lib/arena/gateway-token'
import { readSupabaseSessionClaims } from '@/lib/arena/access-session'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
const authOptions = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }
const fail = (status: number, error: string) => NextResponse.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } })

export async function POST(req: Request) {
  if (process.env.DE_ARENA_BACKEND !== 'arena' || process.env.NEXT_PUBLIC_DE_ARENA_BACKEND !== 'arena') return fail(404, 'Arena indépendante désactivée')
  const bearer = req.headers.get('authorization')
  const accessToken = bearer?.startsWith('Bearer ') ? bearer.slice(7) : ''
  const mainUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const mainAnon = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  const mainService = process.env.SUPABASE_SERVICE_ROLE_KEY
  const arenaUrl = process.env.SUPABASE_ARENA_URL
  const arenaSecret = process.env.SUPABASE_ARENA_SECRET_KEY
  if (!accessToken) return fail(401, 'Connexion requise')
  if (!mainUrl || !mainAnon || !mainService || !arenaUrl || !arenaSecret) return fail(503, 'Configuration Arena incomplète')
  try {
    const auth = createClient(mainUrl, mainAnon, authOptions)
    const { data: { user }, error: authError } = await auth.auth.getUser(accessToken)
    if (authError || !user) return fail(401, 'Session invalide')
    const session = readSupabaseSessionClaims(accessToken)
    if (!session) return fail(401, 'Session invalide')
    const main = createClient(mainUrl, mainService, authOptions)
    const { data: context, error: contextError } = await main.rpc('de_arena_context_v1', { p_user: user.id })
    if (contextError || !context) return fail(403, 'Contexte Arena indisponible')
    const tier = ['free','pro','campus','admin'].includes(context.tier) ? context.tier : 'free'
    const admin = tier === 'admin'
    const level = ['A1','A2','B1','B2'].includes(context.level) ? context.level : 'A1'
    const arena = createClient(arenaUrl, arenaSecret, authOptions)
    if (context.campus_school_id) {
      const { error: schoolError } = await arena.from('de_arena_school_refs').upsert({ id: context.campus_school_id, display_name: context.campus_school_name || 'Campus', active: Boolean(context.campus_school_active), synced_at: new Date().toISOString() }, { onConflict: 'id' })
      if (schoolError) return fail(503, 'Synchronisation Campus temporairement indisponible')
    }
    const validUntil = new Date(Date.now() + 5 * 60_000).toISOString()
    const { error: syncError } = await arena.from('de_arena_player_context_v1').upsert({
      id: user.id, level, role: admin ? 'admin' : 'student', is_pro: tier === 'pro', pro_until: context.pro_until,
      tier, pseudonym: context.pseudonym || user.id.slice(0, 8), joined_at: new Date().toISOString(),
      participating: Boolean(context.participating), chosen: Boolean(context.chosen), campus_school_id: context.campus_school_id || null,
      campus_active: tier === 'campus', avatar: context.avatar || 'student', reward_badge: context.reward_badge || null,
      is_admin: admin, valid_until: validUntil, synced_at: new Date().toISOString(),
    }, { onConflict: 'id' })
    if (syncError) return fail(503, 'Synchronisation Arena temporairement indisponible')
    return NextResponse.json({ token: issueArenaCapability(user.id, session.sessionId, admin, arenaSecret), expiresIn: 300 }, { headers: { 'Cache-Control': 'no-store, private' } })
  } catch {
    return fail(503, 'Session Arena temporairement indisponible')
  }
}
