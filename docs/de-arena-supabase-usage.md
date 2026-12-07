# DE Arena — Supabase usage audit

## Scope and measurement method

This audit counts scheduled client RPC calls from the current Arena UI. It is a code-derived estimate per continuously open student tab, not a measurement from Supabase production logs. User actions, page changes, focus/resume events, retries, and reconnects add calls. No production data or Supabase usage dashboard was accessed.

One RPC every `n` seconds is counted as `60 / n` requests per minute. Where an interval fetches two RPCs, both are counted.

## Automatic refresh inventory

| Surface | Before | After | Expected steady-state change |
| --- | ---: | ---: | --- |
| Global `ArenaProvider` (student navigation, invitations/dashboard): `home` + `inbox` | 2 RPC / 10 s = 12/min | 2 RPC / 60 s = 2/min | −83% |
| Global Arena event notices | 1 RPC / 30 s = 2/min | 1 RPC / 60 s = 1/min | −50% |
| Main Arena duel state while active | 1 RPC / 1.5 s = 40/min | 40/min while visible; 0 while hidden; backs off after errors | unchanged for live play |
| DE Battle idle/home | 1 RPC / 1.8 s = 33.3/min | 1 RPC / 30 s = 2/min | −94% |
| DE Battle accepted/waiting room | 1 RPC / 1.8 s = 33.3/min | 1 RPC / 10 s = 6/min | −82% |
| DE Battle active question/review | 1 RPC / 1.8 s = 33.3/min | 33.3/min while visible; 0 while hidden | unchanged for live play |
| Championship tournament waiting | 1 RPC / 1.2 s = 50/min | 1 RPC / 15 s = 4/min | −92% |
| Championship tournament running | 1 RPC / 1.2 s = 50/min | 50/min while visible; 0 while hidden | unchanged for live play |
| Campus Battle waiting | 1 RPC / 1 s = 60/min | 1 RPC / 15 s = 4/min | −93% |
| Campus Battle running | 1 RPC / 1 s = 60/min | 60/min while visible; 0 while hidden | unchanged for live play |
| Championship event calendar | 1 RPC / 15 s = 4/min | 1 RPC / 30 s = 2/min; up to 120 s after errors | −50% normally |
| Finished/cancelled Battle or tournament | Still polled before | Polling stops | −100% |

The global Arena provider and event notices therefore fall from an estimated **14 to 3 RPC/minute per signed-in student tab outside an active game** (−78.6%). This remaining traffic supports invitation badges, dashboard shortcuts, event notifications, and resume freshness. Focus, navigation, and user actions can cause additional one-off refreshes; a busy guard prevents overlapping provider refreshes.

The 200–250 ms and 1 s timers that update clocks, animations, and music are local browser timers and do not call Supabase. The Campus Battle display clock was reduced from 250 ms to 1 s. Result/award RPCs are event-driven one-offs, not polls.

## Error handling and inactive tabs

`startVisiblePolling` pauses its RPC callback while `document.visibilityState` is hidden, immediately refreshes when the page becomes visible, prevents overlapping callbacks, and exponentially backs off failed polling to the configured cap. Live-game read errors now settle at no more than 2 retries/minute (30 s cap); the championship list caps at 0.5 retry/minute (120 s cap). These retry figures exclude manual actions and visibility resumes.

Polling failures were previously caught in the UI and retried at the same short interval; they did not log to the console from these loops. Production RPC error counts were not available to this read-only code audit.

## Realtime assessment

Supabase currently documents the Free plan at **200 concurrent Realtime connections**, **2 million Realtime messages per month**, and **100 messages/second**. A WebSocket connection counts once per client; each delivered event contributes to message usage. The official limits and pricing pages are:

- https://supabase.com/docs/guides/realtime/limits
- https://supabase.com/docs/guides/realtime/pricing

Potential targeted design: one private, short-lived channel per active game; send only an invalidation/version hint after a server-side state transition; keep answer, reward, authorization, and final scoring mutations on the existing RPCs; fetch authoritative state after each hint; resync on reconnect and retain a low-rate heartbeat as a missed-message fallback. Do not use broad table subscriptions or one channel per spectator.

Realtime is **not enabled in this change**. Before replacing active-game RPC polling, measure the project's current Realtime peak connections/messages and active match counts, verify channel RLS and server-side event publication, and test reconnect/order/idempotency. At the Free limit, 200 connected users can consume the full connection allowance; delivered state changes can also consume the monthly message allowance. No migration, subscription, or production setting was changed.

## Verification

- Focused poll/backoff/visibility tests: 3 passed.
- `npx tsc --noEmit`: passed.
- `npm run build`: passed. Next.js emitted the existing Supabase SSR `auth.storage` warning during static rendering.
- `git diff --check`: passed.
- No production RPC, database mutation, migration, deployment, or load test was run.

## Remaining measurement needed

Compare the production Supabase API request count, egress, and RPC error counts for an equivalent signed-in student and time window before/after deployment. This code-only audit cannot establish actual bandwidth, server execution time, event fanout, or production error frequency. Do not claim production savings until those dashboard measurements exist.
