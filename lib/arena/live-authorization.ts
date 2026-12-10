/**
 * Sensitive mutations bypass the five-minute cached Arena context and ask the
 * primary Auth/entitlement services again. Polling and ordinary reads stay cached.
 */
export function requiresLiveArenaAuthorization(name: string, args: Record<string, unknown>) {
  const action = typeof args.p_action === 'string' ? args.p_action : ''
  if (name === 'de_arena_admin_v75' || name === 'de_arena_claim_v844' || name === 'de_finale_claim_v849') return true
  if (name === 'de_champ_v845') return ['create', 'cancel', 'admin_list'].includes(action)
  if (name === 'de_campus_battle_v847') return ['create', 'join', 'confirm', 'withdraw', 'cancel', 'answer'].includes(action)
  return false
}
