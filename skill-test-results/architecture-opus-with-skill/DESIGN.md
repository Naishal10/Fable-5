# Design: Multi-Tenant Notification Service

Status: Proposed · Owner: Platform team (4 backend engineers) · Last updated: 2026-07-12

## Context

We run a B2B SaaS. Product teams across the company need to send notifications to end
users of our tenant companies. Today notification code is scattered and inconsistent.
We want one service, owned by the 4-person platform team, that any product surface can
call to deliver a notification to an end user over **in-app** and **email**, honoring
tenant-defined templates and per-user preferences, and satisfying GDPR erasure.

Existing stack we must reuse (not expand lightly): **PostgreSQL**, **Redis**, and a
single **Node.js monolith**. Adding a new stateful system (Kafka, Cassandra, a second
datastore) costs this team more than it is worth unless a requirement forces it.

### The hard parts (design around these; everything else is commodity)

1. **Two latency classes from one event.** In-app must be visible in < 2 s (a *push*
   problem); email may lag 5 min (a *throughput/batch* problem). One ingest, two very
   different delivery paths.
2. **Tenant isolation at 10,000 tenants.** A single tenant blasting a 1M-recipient
   campaign must not starve another tenant's transactional in-app alert (noisy-neighbor).
3. **GDPR erasure across every store.** PII (rendered content, email address) can land in
   Postgres, Redis, and the email provider. Deletion must reach all three, and be provable.
4. **A 4-engineer ops budget.** Every box we add pages someone at 3 a.m. Simplicity and
   "buy/adopt over build" are first-class constraints, not aesthetics.

## Requirements

Numbers the ask gave are marked **[given]**; numbers we assumed to make the design
concrete are marked **[assumed]** and revisited in Open Questions.

### Definitions
A **logical notification** = one message to one end user, triggered by one API call.
It fans out to **0–2 channel sends** (in-app and/or email) after preference resolution.
"2,000 notifications/second" is read as **2,000 logical notifications/s accepted at
peak** (post-recipient-resolution, pre-channel-fan-out).

### Functional
| # | Requirement |
|---|-------------|
| F1 | Accept a notification for `(tenant, user, category, data)` via one API and deliver per that user's preferences. |
| F2 | In-app channel: a persisted feed per user + unread count + live push to connected clients. |
| F3 | Email channel: rendered and delivered via an email provider, with retry. |
| F4 | Tenants create/version **templates** per `(category, channel, locale)`. |
| F5 | Per-user **preferences**: enable/disable each `(category, channel)`; a global "unsubscribe from email". |
| F6 | **GDPR erasure**: delete/anonymize all of a user's notification PII on request, across all stores. |
| F7 | Idempotent ingest: a client retry with the same idempotency key must not double-send. |

### Non-functional (scale envelope, budgets, targets)
| # | Attribute | Target | Source |
|---|-----------|--------|--------|
| N1 | Tenants | 10,000 | given |
| N2 | End users (total) | 5,000,000 (avg **500 users/tenant**) | given + derived |
| N3 | Peak ingest | **2,000 logical notif/s** | given |
| N4 | Avg ingest (diurnal factor 10×) | **200 notif/s** → **~17.3M/day** | assumed |
| N5 | Channel fan-out | avg **1.5 sends/notif** → **3,000 channel-sends/s** peak, ~25.9M/day | assumed |
| N6 | In-app latency (accept → visible to connected client) | **p95 < 2 s** | given |
| N7 | Email latency (accept → handed to provider) | **< 5 min** | given |
| N8 | In-app durability | at-least-once, never silently dropped | derived from F2 |
| N9 | Email delivery semantics | at-least-once + dedup (exactly-once is a non-goal) | derived |
| N10 | GDPR erasure completion | **within 30 days**, all stores | given (GDPR) + assumed window |
| N11 | In-app retention | **30 days**, then archived/dropped | assumed |
| N12 | Availability (ingest + in-app read) | **99.9%** ("three nines") | assumed |
| N13 | Team / ops budget | 4 backend engineers, no new stateful system without a named requirement | given |

### Derived capacity (validated in `verify.py`)
- In-app store: ~8.64M rows/day × ~500 B ≈ **4.3 GB/day → ~130 GB at 30-day retention** — comfortable for partitioned Postgres.
- Redis hot-feed (online users only, ~5% = 250k, feed capped at 20): **~120 MB** — trivial.
- Peak Postgres writes: 5,000 rows/s unbatched; with 20-row batched inserts → **~250 insert statements/s** — well within one primary.
- Peak email: 2,000 sends/s → **~160 concurrent provider calls** (80 ms each) → **8 workers × ~20 concurrency**.

## Considered options

We generate three real candidates (including the boring one) and reject two for reasons
tied to the requirements above.

### Option A — Extend the monolith: Postgres system-of-record + Redis + adopted ESP (**CHOSEN**)
Keep one Node codebase. Add: a partitioned Postgres schema as the durable source of truth
with a **transactional outbox**; Redis for the low-latency in-app push (pub/sub + a small
hot feed) and for email dispatch (Redis Streams) and rate limiting; a pool of worker
processes (same repo, separate deploy) draining the outbox to an **adopted email provider
(SES/SendGrid)**. See Decision + Detailed design.

### Option B — Event-sourced pipeline on Kafka
Publish every notification event to Kafka; stream processors do fan-out; per-channel
consumers deliver. **Why not:** Kafka is a whole new stateful system — brokers, ZK/KRaft,
partitions, consumer-group ops, its own failure and upgrade story — for a 4-engineer team.
It buys ~100k/s of headroom we do not need: 2,000/s (25.9M sends/day) sits comfortably on
Redis Streams + Postgres. This violates the simplicity razor (distributed log must be paid
for by a named requirement, and none of N1–N13 demands it). Revisit only past ~10× growth.

### Option C — Microservices split by channel
Separate `notification-api`, `inapp-service`, `email-service`, `preference-service`, each
with its own datastore. **Why not:** splits along *entity nouns*, not team/data-ownership
lines — 4 engineers would run 4 services + 4 datastores and pay cross-service consistency
tax (a notification committed in one service but its delivery lost in another) plus
synchronized deploys for any change spanning ingest→delivery. Coupling and ops cost go up,
nothing in the requirements demands the split. Premature; revisit if the team and traffic
grow enough to give each service an owner.

### Also weighed: buy the whole thing (Knock / Courier / OneSignal)
Right instinct (buy over build). **Why not for the core:** notifications are a product
surface we differentiate on (per-tenant templates, our own preference model), and routing
5M users' PII + GDPR erasure through a third party adds data-residency, cost-at-scale, and
lock-in risk on a core path. **We do adopt a third party for the commodity sub-problem:
email transport (an ESP).** We do not build SMTP, deliverability, or bounce handling.

## Decision and rationale

**Chosen: Option A.** It is the simplest design that meets every requirement with a clear
path to ~10× growth, and it reuses exactly the stack the team already operates.

Key rationale, requirement by requirement:
- **N6 (< 2 s in-app)** needs a *push* path → Redis pub/sub to connected clients over
  SSE/WebSocket. Postgres remains the source of truth so a Redis flush never loses a
  notification (N8).
- **N7 (< 5 min email)** is throughput, not latency → an async **transactional outbox**:
  ingest commits the notification *and* a `pending` delivery row in one Postgres
  transaction; a dispatcher moves it to a Redis Stream; workers call the ESP. Durability
  survives Redis loss because the outbox lives in Postgres.
- **Isolation (hard part 2)** → per-tenant token-bucket rate limit at ingest (429 on
  breach) + **weighted-fair email queues** (a `bulk` stream separate from a `transactional`
  stream) so a campaign cannot starve alerts.
- **GDPR (hard part 3)** → all PII hangs off `(tenant_id, user_id)`; erasure is an indexed
  delete/anonymize across live partitions + Redis key purge + ESP suppression/redaction +
  a **tombstone** so late-arriving data for a deleted user is dropped.
- **4 engineers (hard part 4)** → zero new stateful systems; managed/HA Postgres; one repo.

**Consistency classes** (mixed answers are expected):
| Data | Class |
|------|-------|
| Notification row, delivery row, idempotency key | Transactional (one Postgres tx) |
| Email send status, in-app "read" flag | Eventual (async worker / client) |
| Redis hot feed + unread counter | Cache — reconstructable from Postgres, TTL'd |
| Templates, preferences | Transactional on write; cached read (short TTL) |

## Detailed design

### Component diagram (text)
```
                         ┌──────────────────────────────────────────────┐
  product surfaces  ───▶ │  Node monolith — Ingest API                   │
  (internal callers)     │  validate → rate-limit(Redis) → idempotency   │
                         │  → resolve prefs+template → RENDER            │
                         │  ── single Postgres tx: ──                    │
                         │     • notification row                        │
                         │     • delivery rows (status=pending)          │
                         │     • outbox marker                           │
                         └───────┬───────────────────────┬──────────────┘
                                 │ in-app                 │ email (outbox)
                                 ▼                        ▼
                    ┌───────────────────────┐   ┌──────────────────────────┐
                    │ Redis                 │   │ Dispatcher (poll outbox)  │
                    │ • PUBLISH user:{t}:{u}│   │  → XADD email:{prio}      │
                    │ • ZADD feed (cap 20)  │   └───────────┬──────────────┘
                    │ • INCR unread         │               ▼
                    └──────────┬────────────┘   ┌──────────────────────────┐
                               │ SSE/WS push     │ Email workers (consumer  │
                               ▼                 │ group, 8×~20 concurrency)│
                    ┌───────────────────────┐   │  → ESP (SES/SendGrid)     │
                    │ Connected clients     │   │  retry/backoff → DLQ      │
                    │ (browser / app)       │   │  write status to Postgres│
                    └───────────────────────┘   └──────────────────────────┘

  PostgreSQL = system of record (partitioned) · Redis = accelerator/queue · ESP = adopted
```

### Data model sketch (Postgres)
```
tenants(
  tenant_id        uuid PK,
  name             text,
  plan             text,
  ingest_rate_limit int,           -- tokens/sec, feeds Redis bucket
  created_at       timestamptz)

users(
  tenant_id        uuid,
  user_id          uuid,
  external_ref     text,           -- tenant's own id for the user
  email            citext,         -- PII
  created_at       timestamptz,
  deleted_at       timestamptz,    -- GDPR tombstone (NULL = active)
  PRIMARY KEY (tenant_id, user_id))          -- ~5M rows

templates(
  template_id      uuid PK,
  tenant_id        uuid,
  category         text,           -- e.g. 'invoice.paid'
  channel          text,           -- 'in_app' | 'email'
  locale           text,
  version          int,
  subject          text,           -- email only
  body             text,           -- template source (validated on save)
  is_active        bool,
  created_at       timestamptz,
  UNIQUE (tenant_id, category, channel, locale, version))

preferences(
  tenant_id        uuid,
  user_id          uuid,
  category         text,           -- '*' = default for all categories
  channel          text,
  enabled          bool,
  PRIMARY KEY (tenant_id, user_id, category, channel))

notifications(                     -- durable in-app store + audit; PARTITION BY RANGE(created_at) monthly
  tenant_id        uuid,
  user_id          uuid,
  notification_id  uuid,
  category         text,
  rendered_body    jsonb,          -- rendered in-app content (PII) — deletable unit
  created_at       timestamptz,
  read_at          timestamptz,
  expires_at       timestamptz,    -- in-app TTL (retention N11)
  PRIMARY KEY (tenant_id, user_id, notification_id, created_at))
  -- INDEX (tenant_id, user_id, created_at DESC)   -- feed reads + GDPR delete
  -- INDEX (created_at)                            -- partition pruning / archival

deliveries(                        -- outbox + status; PARTITION BY RANGE(created_at) monthly
  delivery_id      uuid,
  tenant_id        uuid,
  user_id          uuid,
  notification_id  uuid,
  channel          text,           -- 'in_app' | 'email'
  priority         text,           -- 'transactional' | 'bulk'
  status           text,           -- pending|dispatched|sent|failed|dead
  provider_msg_id  text,           -- ESP message id (for dedup + suppression)
  attempts         int DEFAULT 0,
  last_error       text,
  created_at       timestamptz,
  updated_at       timestamptz,
  PRIMARY KEY (delivery_id, created_at))
  -- INDEX (status, priority, created_at) WHERE status='pending'   -- dispatcher poll (outbox)
  -- INDEX (tenant_id, user_id)                                    -- GDPR delete

idempotency_keys(
  tenant_id        uuid,
  idem_key         text,
  notification_id  uuid,
  created_at       timestamptz,
  PRIMARY KEY (tenant_id, idem_key))
```
Redis keys: `feed:{t}:{u}` ZSET capped to 20 · `unread:{t}:{u}` counter ·
`stream email:transactional` / `email:bulk` (consumer groups) ·
`ratelimit:{t}` token bucket · `idem:{t}:{key}` SET NX (fast-path guard, Postgres is truth).

### Top access patterns walked step-by-step

**Flow 1 — Ingest (write path, the primary flow).**
1. `POST /v1/notifications` with `{tenant_id, user_id, category, data, idempotency_key}`.
2. Rate limit: `CL.THROTTLE`/token-bucket on `ratelimit:{t}`; over budget → **429** (isolation).
3. Idempotency: the `idempotency_keys` **Postgres unique constraint** (committed in the
   same tx as step 6) is the authoritative guard; `SET idem:{t}:{key} NX` in Redis is only
   an advisory fast-path. On a Redis hit we look up the prior `notification_id` and return
   it (**200, no re-send**); on a *hit but no committed row* (a crash between this SET and
   the commit) we fall through and let the Postgres unique constraint decide — so a retry is
   always safe and never double-sends (F7/N9).
4. Resolve **preferences**: which of in-app/email are `enabled` for this `(user, category)`
   (specific row wins over `'*'` default; a global email-unsubscribe suppresses email).
5. Load the active **template** per `(tenant, category, channel, locale)`; **render** body
   (in-app) and subject/body (email) from `data`. Render errors → 422 (no partial commit).
6. **Single Postgres transaction:** insert `notifications` row (if in-app enabled) +
   one `deliveries` row per enabled channel (`status=pending`) + `idempotency_keys` row.
   Commit. *This is the durability boundary — after commit nothing is lost.*
7. In-app side effects (best-effort, post-commit): `ZADD feed:{t}:{u}` (trim to 20),
   `INCR unread:{t}:{u}`, `PUBLISH user:{t}:{u}` the notification. Connected client renders
   it in **< 2 s** (N6). If any of these fail, the notification is still in Postgres and the
   client picks it up on next feed fetch/reconnect — the SLO degrades, delivery does not.
8. Return **202** with `notification_id`.

**Flow 2 — Fetch in-app feed (read path).**
1. `GET /v1/feed?cursor=` from a client.
2. Try Redis `ZREVRANGE feed:{t}:{u}` for the hot page; on hit, hydrate bodies.
3. Miss / older page / cold user → `SELECT … FROM notifications WHERE (tenant_id,user_id)
   ORDER BY created_at DESC` (covered by the index), then warm the Redis feed.
4. `unread:{t}:{u}` gives the badge count in one `GET`.

**Flow 3 — Email delivery (async, the throughput path).**
1. **Dispatcher** polls `deliveries WHERE status='pending' AND channel='email'` (partial
   index), marks rows `dispatched` (with `updated_at`), and `XADD`s them to
   `email:transactional` or `email:bulk` by priority. The mark and the `XADD` are not
   atomic, so the same poll also re-sweeps any `dispatched` row older than a timeout (crash
   between mark and enqueue) back onto the stream — at-least-once, never stuck. (Poll-from-
   Postgres is the fallback that makes us Redis-loss tolerant; the Stream is the fast path.)
2. **Workers** (consumer group, 8 × ~20 concurrency = ~160 in-flight, meeting the 2,000
   email/s peak) read a batch, call the ESP with the delivery_id as the ESP idempotency key.
3. On success → `status=sent`, store `provider_msg_id`, `XACK`. On transient failure →
   exponential backoff, `attempts++`; after N attempts → `status=dead` + DLQ + alert.
4. Bounces/complaints webhook from ESP → update delivery + set the user's email preference.
5. End-to-end well under **5 min** (N7) even with several retries.

**Flow 4 — GDPR erasure.**
1. `DELETE /v1/users/{user_id}` (or async erasure job) → set `users.deleted_at = now()`
   (tombstone) so any late ingest for this user is dropped at step 3 of Flow 1.
2. `DELETE FROM notifications WHERE (tenant_id,user_id)` and
   `UPDATE deliveries SET rendered fields/last_error NULL, status='sent'` (keep non-PII
   `delivery_id/status/timestamp` for audit) — both indexed by `(tenant_id,user_id)`.
3. Purge Redis: `DEL feed:{t}:{u}`, `unread:{t}:{u}`, any `idem:{t}:*` for the user.
4. Call ESP **suppression/redaction API** for that address; we already minimize PII sent.
5. Record an erasure receipt (user_id hash, timestamp, stores touched) for provability.
   Completes far inside the **30-day** window (N10).

**Flow 5 — Tenant edits a template / user edits preferences.**
1. `PUT /v1/templates/…` validates the template body in a **sandbox** (no network, size &
   time bounded — see Security) and inserts a new `version`; old versions stay for audit.
2. Reads are cached in Redis with a short TTL; a write bumps the cache key. Eventual
   consistency here is fine (a template change need not be transactional to in-flight sends).

## Failure modes

For each dependency: slow / down 5 min / returns garbage → blast radius & what limits it →
recovery.

| Component | Slow | Down 5 min | Garbage | Blast radius & limiter | Recovery |
|-----------|------|-----------|---------|------------------------|----------|
| **Redis** | In-app push lags; ingest rate-limit check slows | No live push; no fast feed. **Nothing lost** — Postgres is source of truth; feed reads fall back to Postgres; email dispatch falls back to outbox polling. Rate-limit fails **closed** to a conservative global cap. | Bad feed cache | In-app SLO (N6) only; delivery intact | Redis restart; feeds re-warm lazily; dispatcher drains outbox |
| **ESP (email)** | Email latency climbs toward/past 5 min | Deliveries stay `pending`/retrying; **circuit breaker** opens to stop hammering; alert | Bad status | Email channel only; in-app unaffected (bulkhead) | Backoff + replay from outbox on recovery; DLQ for the dead |
| **PostgreSQL (primary)** | Ingest p95 climbs | **SPOF** — ingest returns 503, clients retry (idempotency makes retry safe); reads can serve from replica | Constraint/tx protects integrity | Whole service — the one justified SPOF | **HA managed Postgres**: streaming replica + automatic failover; RPO≈0 |
| **Ingest API (Node)** | Backpressure via 429/503 | Stateless — replicas behind LB; one instance down is invisible | Input validation at boundary | Contained to dropped requests | Autoscale/replace instances |
| **Email worker** | Queue depth grows | Streams buffer (durable) until workers return | Poison message | Email only; `bulk` isolated from `transactional` | Stream retains; scale workers; poison → DLQ |
| **Noisy tenant** | — | — | 1M-recipient blast | Contained by per-tenant rate limit (429) + `bulk` queue separate from `transactional` (weighted fair) | No action — by design |
| **Poison template** | — | — | Render throws / infinite loop | Contained: validated in sandbox on save; runtime render error → 422 at ingest or `dead` delivery, worker never crashes | Fix template; replay from outbox |

**Single points of failure:** PostgreSQL is the only one, and it is *justified* — a
4-engineer team is far better served by one HA-managed relational primary than by a
self-run distributed store. Redis and the ESP are explicitly non-SPOF by the fallbacks above.

## Security & privacy notes

- **Tenant isolation:** every query is scoped by `tenant_id`; row-level security or a
  mandatory `tenant_id` predicate in the data-access layer prevents cross-tenant reads.
  Redis keys are tenant-prefixed. API auth carries the tenant; callers cannot spoof it.
- **Template rendering is the top injection surface.** Tenant-authored templates are
  rendered server-side → treat as hostile: use a **logic-less/sandboxed** template engine
  with **no filesystem/network access**, output size and CPU-time bounds, and
  **context-aware escaping** (HTML-escape for email/in-app) to stop stored XSS and SSRF.
- **PII minimization:** send the ESP the minimum (address + rendered body); prefer the
  ESP's short retention. All PII columns identified above for erasure (F6/N10).
- **Idempotency & injection:** parameterized queries only; idempotency keys scoped per
  tenant so one tenant cannot probe another's keyspace.
- **Secrets** (ESP key, DB creds) from the environment/secret manager, never in code or logs;
  logs redact email addresses and rendered bodies.
- **Transport:** TLS everywhere; SSE/WebSocket auth per connection, re-checked on reconnect.

## Rollout and migration

Incremental and reversible; each phase is feature-flagged and ships behind the existing
monolith path so we can roll back without a cutover. **v1 = the thinnest end-to-end slice
(Phases 0–2).**

- **Phase 0 — Schema & guardrails.** Create partitioned `notifications`/`deliveries`,
  `templates`, `preferences`, `idempotency_keys`; Redis key conventions; per-tenant rate
  limiter. No traffic yet. *v1 must not paint us in: partition by time from day one, index
  by `(tenant_id,user_id)` from day one — both are painful to retrofit.*
- **Phase 1 — In-app slice (thinnest E2E).** Ingest API → Postgres tx → Redis feed/pub-sub
  → SSE to a client, for **one internal pilot tenant**. Verify **p95 < 2 s** under load.
- **Phase 2 — Email path.** Transactional outbox → dispatcher → Redis Streams → workers →
  **adopted ESP** → status + retry + DLQ. Verify **< 5 min** end-to-end.
- **Phase 3 — Tenant self-service.** Template CRUD + sandbox validation; preference API;
  per-tenant rate limits live; `transactional` vs `bulk` fair queues.
- **Phase 4 — GDPR & retention.** Erasure endpoint/job across all stores + tombstone; monthly
  partition drop for retention; erasure receipts + audit.
- **Phase 5 — Scale hardening.** Load-test to **2,000 notif/s** and **3,000 channel-sends/s**;
  Postgres HA replica + failover drill; dashboards & alerts (queue depth, dispatch lag,
  DLQ rate, in-app push p95). Onboard tenants in waves, watching per-tenant metrics.

Migration of existing scattered notification code: strangler-fig — route one product
surface at a time to the new API behind a flag; keep the old path until each is verified.

## Non-goals

Explicitly **out of scope** for this design (each a deliberate simplification):
- **Channels beyond in-app and email** — no SMS, mobile push, webhooks, Slack (v1).
- **Sub-second in-app** — the bar is < 2 s, not real-time collaboration latency.
- **Exactly-once delivery** — we provide at-least-once + idempotency/dedup (N9).
- **Multi-provider ESP failover / multi-region / data residency per tenant.**
- **Scheduling / digests / send-later / batching windows** — ingest is deliver-now only.
- **Rich tenant-facing analytics dashboards** — we emit metrics; product analytics is separate.
- **Beyond ~10× growth** (≈20k notif/s) — that is the trigger to revisit Option B (Kafka),
  not something v1 pays for now.
- **In-app read-state sync across devices beyond the shared server feed.**

## Open questions

1. **Fan-out semantics:** is "2,000/s" pre- or post-recipient-resolution, and what is the
   real channel fan-out ratio? (Drives N5 and worker/Postgres sizing.)
2. **Diurnal factor** (assumed 10× peak:avg) and **in-app retention** (assumed 30 days) —
   confirm; both drive storage (N4, N11).
3. **Availability SLA** (assumed 99.9%) — drives how much we invest in Postgres HA and
   whether an ESP failover (currently a non-goal) becomes required.
4. **Template authoring model:** do tenants supply arbitrary HTML, or a constrained
   block/DSL? (Changes the sandbox strength needed — Security.)
5. **Email transactional:bulk mix** — sets the weighting on the two fair queues.
6. **Erasure SLA** — is 30 days acceptable, or does any tenant contract require faster?
