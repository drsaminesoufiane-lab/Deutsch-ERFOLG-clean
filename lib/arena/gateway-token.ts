import { createHmac, timingSafeEqual } from 'node:crypto'

export type ArenaCapability = {
  sub: string
  sid: string
  iat: number
  exp: number
  admin: boolean
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url')

function signingKey(secret: string) {
  return createHmac('sha256', 'de-arena-gateway-v1').update(secret).digest()
}

function signature(input: string, secret: string) {
  return createHmac('sha256', signingKey(secret)).update(input).digest('base64url')
}

export function issueArenaCapability(userId: string, sessionId: string, admin: boolean, secret: string, now = Math.floor(Date.now() / 1000)) {
  if (!UUID.test(userId) || !UUID.test(sessionId) || !secret) throw new Error('arena_capability_config')
  const head = encode({ alg: 'HS256', typ: 'JWT' })
  const payload = encode({ sub: userId, sid: sessionId, iat: now, exp: now + 300, admin })
  const unsigned = `${head}.${payload}`
  return `${unsigned}.${signature(unsigned, secret)}`
}

export function verifyArenaCapability(token: string, secret: string, now = Math.floor(Date.now() / 1000)): ArenaCapability | null {
  if (!secret || token.length > 4096) return null
  const parts = token.split('.')
  if (parts.length !== 3) return null
  const unsigned = `${parts[0]}.${parts[1]}`
  const expected = Buffer.from(signature(unsigned, secret))
  const actual = Buffer.from(parts[2])
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null
  try {
    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'))
    const body = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as Partial<ArenaCapability> & { typ?: unknown }
    if (header?.alg !== 'HS256' || body?.typ || !body.sub || !UUID.test(body.sub) || !body.sid || !UUID.test(body.sid)) return null
    if (!Number.isInteger(body.iat) || !Number.isInteger(body.exp) || !Number.isInteger(now)) return null
    if (body.iat! > now + 30 || body.exp! <= now || body.exp! - body.iat! > 300) return null
    if (typeof body.admin !== 'boolean') return null
    return body as ArenaCapability
  } catch {
    return null
  }
}
