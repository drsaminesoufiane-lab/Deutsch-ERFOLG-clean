import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { verifyArenaCapability } from '@/lib/arena/gateway-token'
import { requiresLiveArenaAuthorization } from '@/lib/arena/live-authorization'
import { readSupabaseSessionClaims } from '@/lib/arena/access-session'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
const rpcAllowlist = new Set([
  'de_arena_v76','de_arena_identity_v1','de_arena_inbox_v79','de_arena_event_notices_v848','de_arena_admin_v75','de_arena_rematch_v791','de_arena_sanction_status_v75','de_arena_blocked_v75',
  'de_battle_v83','de_solo_v843','de_campus_battle_v847','de_campus_league_v853','de_champ_v845','de_champ_play_v846','de_champ_rank_v846',
  'de_hall_v851','de_rank_v852','de_seasons_v854','de_arena_claim_v844','de_finale_claim_v849',
])
const adminOnly = new Set(['de_arena_admin_v75'])
const authOptions = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }
const fail = (status: number, error: string) => NextResponse.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } })

export async function POST(req: Request) {
  if (process.env.DE_ARENA_BACKEND !== 'arena' || process.env.NEXT_PUBLIC_DE_ARENA_BACKEND !== 'arena') return fail(404, 'Arena indépendante désactivée')
  const secret = process.env.SUPABASE_ARENA_SECRET_KEY
  const auth = req.headers.get('authorization') || ''
  const cap = secret && auth.startsWith('Bearer ') ? verifyArenaCapability(auth.slice(7), secret) : null
  if (!cap) return fail(401, 'Session Arena invalide ou expirée')
  try {
    const body = await req.json()
    if (!body || typeof body.name !== 'string' || !rpcAllowlist.has(body.name) || !body.args || typeof body.args !== 'object' || Array.isArray(body.args)) return fail(400, 'Appel Arena invalide')
    const args = { ...(body.args as Record<string, unknown>) }
    if (requiresLiveArenaAuthorization(body.name, args)) {
      const liveAccessToken = req.headers.get('x-de-user-token')
      const mainUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
      const mainKey = process.env.SUPABASE_SERVICE_ROLE_KEY
      const currentSession = liveAccessToken && readSupabaseSessionClaims(liveAccessToken)
      if (!currentSession || currentSession.sessionId !== cap.sid || !mainUrl || !mainKey) return fail(401, 'Session révoquée ou invalide')
      const primary = createClient(mainUrl, mainKey, authOptions)
      const { data: context, error: contextError } = await primary.rpc('de_arena_context_live_v1', { p_user: cap.sub, p_session_id: cap.sid })
      if (contextError || !context || !['free', 'pro', 'campus', 'admin'].includes(context.tier)) return fail(403, 'Droits Arena révoqués ou indisponibles')
      if (adminOnly.has(body.name) || (body.name === 'de_champ_v845' && ['create', 'cancel', 'admin_list'].includes(String(args.p_action))) || (body.name === 'de_campus_battle_v847' && ['create', 'cancel'].includes(String(args.p_action)))) {
        if (context.tier !== 'admin') return fail(403, 'Accès administrateur révoqué')
      }
      if (body.name === 'de_campus_battle_v847' && !['create', 'cancel'].includes(String(args.p_action))) {
        if (!['campus', 'admin'].includes(context.tier) || !context.campus_school_active) return fail(403, 'Accès Campus révoqué')
      }
      if (body.name === 'de_finale_claim_v849' && args.p_source === 'campus' && (!['campus', 'admin'].includes(context.tier) || !context.campus_school_active)) return fail(403, 'Accès Campus révoqué')
    }
    if (body.name === 'de_arena_claim_v844' && !['solo','battle'].includes(String(args.p_source))) return fail(400, 'Source de récompense invalide')
    if (body.name === 'de_finale_claim_v849' && !['championship','campus'].includes(String(args.p_source))) return fail(400, 'Source de récompense invalide')
    // No client can choose another player's identity, even if an old RPC accepts p_user.
    if ('p_user' in args || body.name === 'de_arena_blocked_v75' || body.name === 'de_arena_sanction_status_v75') args.p_user = cap.sub
    const url = process.env.SUPABASE_ARENA_URL
    if (!url || !secret) return fail(503, 'Configuration Arena incomplète')
    const arena = createClient(url, secret, authOptions)
    const { data, error } = await arena.rpc('de_arena_gateway_v1', { p_name: body.name, p_args: args, p_user: cap.sub })
    if (error) return fail(400, 'Opération Arena refusée')
    // Reward claims are infrequent finalization calls. Apply the Arena-computed receipt once to the canonical primary wallet/XP ledger.
    if (body.name === 'de_arena_claim_v844' || body.name === 'de_finale_claim_v849') {
      if (!data || typeof data !== 'object') return fail(502, 'Reçu Arena invalide')
      const source = typeof args.p_source === 'string' ? args.p_source : ''
      const game = typeof args.p_game === 'string' ? args.p_game : ''
      const mainUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
      const mainKey = process.env.SUPABASE_SERVICE_ROLE_KEY
      if (!game || !mainUrl || !mainKey) return fail(503, 'Pont de récompense indisponible')
      const gameQuery = source === 'solo'
        ? arena.from('de_solo_runs_v843').select('level,mode').eq('id', game).maybeSingle()
        : source === 'battle'
          ? arena.from('de_battle_rooms_v83').select('level,mode').eq('id', game).maybeSingle()
          : source === 'championship'
            ? arena.from('de_champ_events_v845').select('level').eq('id', game).maybeSingle()
            : arena.from('de_campus_events_v847').select('level').eq('id', game).maybeSingle()
      const { data: gameRow, error: gameError } = await gameQuery
      if (gameError || !gameRow || !['A1','A2','B1','B2'].includes(gameRow.level)) return fail(502, 'Résultat Arena indisponible')
      const primary = createClient(mainUrl, mainKey, authOptions)
      const result = data as { xp?: number; coins?: number; outcome?: string }
      const mode = 'mode' in gameRow ? gameRow.mode : source
      const applied = await primary.rpc('de_arena_reward_apply_v1', { p_source: source, p_game: game, p_user: cap.sub, p_mode: mode || source, p_level: gameRow.level, p_xp: result.xp || 0, p_coins: result.coins || 0, p_outcome: result.outcome || null })
      if (applied.error) return fail(503, 'Récompense en attente de validation')
      return NextResponse.json({ data: applied.data }, { headers: { 'Cache-Control': 'no-store, private' } })
    }
    // Duel XP/coins are flushed only on the final state transition, never during ordinary polling.
    if (body.name === 'de_arena_v76' && data && typeof data === 'object' && (data as { state?: string }).state === 'finished') {
      const gameId = (data as { id?: string }).id
      const mainUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
      const mainKey = process.env.SUPABASE_SERVICE_ROLE_KEY
      if (gameId && mainUrl && mainKey) {
        const { data: awards, error: outboxError } = await arena.from('de_arena_reward_outbox_v1').select('award_key,student_id,level,mode,requested_xp,requested_coins,result').eq('game_id', gameId).eq('source','duel').in('status',['pending','failed'])
        if (outboxError) return fail(503, 'Récompenses du duel en attente')
        if (awards?.length) {
          const primary = createClient(mainUrl, mainKey, authOptions)
          for (const award of awards) {
            const applied = await primary.rpc('de_arena_reward_apply_v1', { p_source:'duel', p_game:gameId, p_user:award.student_id, p_mode:award.mode, p_level:award.level, p_xp:award.requested_xp, p_coins:award.requested_coins, p_outcome:null })
            if (applied.error) return fail(503, 'Récompenses du duel en attente')
            const saved = await arena.from('de_arena_reward_outbox_v1').update({ status:'delivered', delivered_at:new Date().toISOString(), primary_receipt:applied.data }).eq('award_key', award.award_key).neq('status','delivered')
            if (saved.error) return fail(503, 'Récompense appliquée ; confirmation Arena en attente')
          }
        }
      }
    }
    return NextResponse.json({ data }, { headers: { 'Cache-Control': 'no-store, private' } })
  } catch {
    return fail(503, 'Opération Arena temporairement indisponible')
  }
}
