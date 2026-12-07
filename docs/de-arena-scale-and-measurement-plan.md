# DE Arena — isolation, scale and measurement plan

Status: design only. No second project has been created, no account or paid service has been added, and no schema/data migration has been run.

## Before/after consumption protocol

### Baseline and comparison windows

1. Capture the current production baseline before deployment, using a 24-hour window and a matched 24-hour window after deployment. Also capture a same-day 60-minute controlled observation when the Arena dashboard is quiet enough to interpret.
2. Record the deployed commit, time zone, active student-minutes, match-minutes by mode, and whether each interval includes an Arena home page, waiting room, live round, or hidden tab.
3. From the Supabase Usage and Logs dashboards record API requests, database egress, RPC volume and errors, database CPU, query latency, Realtime peak connections/messages, and connection saturation where available.
4. Normalize totals as requests/minute/student, bytes/minute/student, RPC errors/1,000 calls, p50/p95/p99 RPC latency, and state-update delay from an action to the peer UI.
5. Compare matched activity mixes. Separate background notifications from live game reads. Exclude admin/test activity from student denominators.

This supplies actual production measurements. The existing code-derived table in `de-arena-supabase-usage.md` is a forecast, not a production measurement.

### Functional and scale test sequence

Run only against a disposable local database or isolated staging project with synthetic users and seeded test matches. Do not use production students, wallet tables, or reward RPCs for load generation. Begin with a fake RPC adapter for the high-volume client timing tests, then repeat functional latency tests against isolated Supabase staging.

For each cohort of **100, 200, 500 and 1,000 virtual students**:

- Ramp gradually over 5 minutes, hold for 15 minutes, then drain over 5 minutes; run three repetitions.
- Use a documented mix: 30% Arena home/invitations, 20% waiting rooms, 40% active rounds, 10% calendar/results. Include different modes, plus a separate identical-event burst.
- Exercise invitation creation/accept/decline, answer submission, server countdown and round transitions, disconnect/reconnect, tab hidden/resume, tournament spectator/participant, rematch, final score, and idempotent XP/DE coin receipts.
- Verify no duplicate answers/rewards, no early correction/reveal, no stale peer state beyond the threshold, and that local UI clocks do not generate RPCs.
- Record request counts, bytes, errors, latency percentiles, server CPU, active connections, message fanout, and per-user rates. Keep client traces and dashboard time windows together.

Suggested live-play acceptance gate: p95 peer-state propagation at or below 2 seconds, p95 answer action below 1 second, error rate below 1%, no reward duplication, and no sustained quota/saturation warnings. These are test gates, not claims that any cohort currently passes. Advance to the next cohort only after all three repetitions pass. If a gate fails, stop at that size and diagnose before increasing load. A result against a fake RPC adapter is not a Supabase capacity result.

## Second Supabase architecture (not yet provisioned)

### Ownership boundaries

Keep the current Supabase as the authority for student identity, profile, Campus permissions, PRO/Free entitlements, XP, and DE coins. A future Arena project would own only Arena operational state: rooms, invitations, answers, live events, ranking snapshots, and Arena-specific audit/idempotency records. It must not own a second wallet or independently award XP/coins.

### Authentication and access

- The browser must never receive the second project's service-role key.
- A server-side gateway validates the existing student session and entitlements, then issues a short-lived, narrowly scoped Arena credential for the second project. Its subject maps to the existing primary user UUID; an Arena user mirror stores only the minimum mapping required.
- Arena RPCs remain authoritative for match transitions. Realtime channels, if used, are private and scoped to one match; messages are invalidation/version hints, never trusted answers or scores.
- Awarding XP/DE coins remains an idempotent claim through the primary project. If the projects are separated, use an Arena receipt/outbox plus a primary-side unique claim key and retryable delivery. Preserve current values and award rules.
- Configure quotas and RLS before copying any data; test both participant and spectator access with synthetic identities.

### Migration without destructive transfer

Use a feature flag such as `DE_ARENA_BACKEND=primary|shadow|arena`. Begin in `primary`; build and test the new schema in the isolated project. A later approved `shadow` phase may mirror only explicitly selected Arena events and compare results without serving reads. A future `arena` cutover requires a separately reviewed backfill plan, count/checksum reconciliation, rollback switch to the old project, and a dual-project idempotency test. Keep every old Arena table and its data untouched until the owner separately approves a retention/deletion plan. No dual-write or cutover is authorized by this design document.

### Gates before provisioning/cutover

1. Measure current project capacity with the sequence above.
2. Confirm a second Free project can meet the expected storage, egress, database and Realtime allowances; do not add billing or a paid service.
3. Implement and test the server credential bridge and cross-project reward receipt in staging.
4. Run the 100→200→500→1,000 sequence separately on each architecture and report actual pass/fail limits. Do not infer 1,000-user support from UI simulation alone.
5. Review and approve any schema migration, identity mapping, backfill, or read/write cutover before it is applied.
