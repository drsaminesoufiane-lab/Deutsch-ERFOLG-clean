const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export function readSupabaseSessionClaims(accessToken: string) {
  try {
    const parts = accessToken.split('.')
    if (parts.length !== 3) return null
    const encoded = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(atob(encoded.padEnd(Math.ceil(encoded.length / 4) * 4, '='))) as { session_id?: unknown; exp?: unknown }
    if (typeof payload.session_id !== 'string' || !UUID.test(payload.session_id)) return null
    if (!Number.isInteger(payload.exp) || Number(payload.exp) <= Math.floor(Date.now() / 1000)) return null
    return { sessionId: payload.session_id, expiresAt: Number(payload.exp) }
  } catch {
    return null
  }
}
