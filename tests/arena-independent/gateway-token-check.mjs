import assert from 'node:assert/strict'
import { issueArenaCapability, verifyArenaCapability } from '../../lib/arena/gateway-token.ts'

const user = '123e4567-e89b-42d3-a456-426614174000'
const session = '123e4567-e89b-42d3-a456-426614174001'
const token = issueArenaCapability(user, session, false, 'synthetic-test-secret', 1000)
assert.equal(verifyArenaCapability(token, 'synthetic-test-secret', 1001)?.sub, user)
assert.equal(verifyArenaCapability(token, 'synthetic-test-secret', 1001)?.sid, session)
assert.equal(verifyArenaCapability(token, 'wrong-secret', 1001), null)
assert.equal(verifyArenaCapability(`${token}tampered`, 'synthetic-test-secret', 1001), null)
assert.equal(verifyArenaCapability(token, 'synthetic-test-secret', 1300), null)
assert.equal(verifyArenaCapability(issueArenaCapability(user, session, true, 'synthetic-test-secret', 1000), 'synthetic-test-secret', 1001)?.admin, true)
console.log('gateway capability tests passed (synthetic keys only)')
