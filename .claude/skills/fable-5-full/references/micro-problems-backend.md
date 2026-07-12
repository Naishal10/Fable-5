# The Backend Micro-Problems Audit — nothing small survives the API either

Run before any "done" on work that includes a server, API, job, or data surface. Same rules as the frontend audit: executed passes against the REAL running service (never unit-test-only, never by reading the handler), every item **pass / fixed / N/A (with reason)** in the verify log. Each check is here because it has shipped from a strong model before.

## Pass 1 — Contract & HTTP surface (drive with a real external client)

1. Every status code and error shape you document was OBSERVED from a real client this session — documenting unobserved behavior is a false claim.
2. One error envelope on EVERY error path — including framework-generated 404/405/500 — never a default HTML page or bare string on some routes.
3. Never 200-with-error-body; never 5xx for a client mistake.
4. Wrong method on a real route → 405 with `Allow` header (not 404).
5. Malformed JSON body → 400 with envelope; server does not crash and does not leak a stack.
6. Content-Type policy decided and enforced consistently (reject vs tolerate wrong/missing) — probe with `text/plain` bodies.
7. Oversized body → the documented 413 envelope WRITTEN BEFORE the connection closes — a real client must receive the body, not a connection reset (`req.destroy()` without a response fails this).
8. Response headers correct: right Content-Type + charset everywhere; no `Content-Type: application/json` on a 204; 204 has no body; HEAD works where GET does.
9. Trailing-slash and path-case behavior consistent across routes.
10. Unknown query params: one policy (ignore or reject), applied everywhere.
11. Caching intent explicit: private/dynamic responses send `Cache-Control: no-store` (or deliberate alternative); anything cacheable has correct validators (ETag/Last-Modified) — probe with a caching proxy mindset.
12. CORS exact and minimal (origins, methods, headers); preflight actually issued and observed; `credentials` intentional.
13. Pagination: stable total order (unique tiebreak column — `ORDER BY created_at` alone reorders twins), bounded max limit, `limit=0`/negative handled as VALUES, out-of-range page → empty list (not error, not `1e+21` float echo), `hasMore`/`total` semantics true under concurrent inserts.
14. Compression enabled for large text responses; not double-compressing already-compressed content.

## Pass 2 — Input & validation (send hostile payloads, not nice ones)

15. Every string length-bounded, every number ranged, every array size-capped — probe each at limit, limit+1 (paired boundaries: exactly-N must be ACCEPTED).
16. Zero/empty/false are values, not absence: send `limit=0`, `name=""`, `flag=false` through every validator — silent falsy-coercion to defaults is a bug.
17. Unknown body fields: one policy (reject or strip) — and mass assignment impossible (send `id`, `role`, `createdAt`, `isAdmin` in the body; confirm ignored/rejected).
18. Type confusion: string-where-number, array-where-object, `null`-where-string, deeply nested object bomb — each → 400/422 envelope, never 500.
19. Unicode end-to-end: multibyte and 4-byte emoji in every text field stored and returned byte-perfect (utf8mb4-class storage); normalization (NFC) decided where equality matters.
20. Streamed bodies concatenated as Buffers (or single encoding set) — send a multi-chunk payload with a multibyte character split across chunks; per-chunk `toString()` corrupts it.
21. Duplicate JSON keys and duplicate query params: behavior known and harmless.
22. Numeric parsing strict: integers validated as integers (no float round-trip), 64-bit ids as strings, no `parseInt` without radix on user input.
23. Dates parsed strictly (garbage rejected), timezone-explicit; leap day and DST-boundary values survive a store/load round-trip.
24. Injection sweep at every sink: SQL parameterized (grep the diff for interpolation into queries), NoSQL operator injection (`{"$gt":""}`) stripped from JSON, shell-outs use arg arrays, user paths resolved+prefix-checked (probe `..%2f`), user values never enter response headers unsanitized (CRLF probe).
25. SSRF: any user-supplied URL the server fetches (webhooks, imports, avatars) blocked from private ranges/localhost/link-local and re-checked after redirects.
26. ReDoS: no user input reaches a regex with nested quantifiers/backtracking bombs — audit every regex touching request data.
27. Uploads: size and type enforced server-side by content sniffing (not extension or client header); filenames sanitized; stored outside any executable/web-served path.

## Pass 3 — AuthN / AuthZ (probe as the wrong user, not just no user)

28. Deny-by-default proven: hit an endpoint with no token → 401 envelope; a route added WITHOUT explicit auth must be unreachable, not open.
29. IDOR probe on EVERY id-taking endpoint touched: authenticate as user B, request user A's resource by id — read AND mutate AND delete.
30. Existence-sensitivity: where existence is private, unauthorized access returns 404, not 403 (a 403 confirms the resource exists).
31. Token probes: expired, signature-tampered, wrong audience/issuer, `alg:none` — each rejected with the auth envelope; clock-skew tolerance bounded and deliberate.
32. Revocation real: logout/rotate, then REPLAY the old token — must fail.
33. Role/permission changes take effect without a stale-grant window; admin routes probed as non-admin.
34. Auth endpoints rate-limited (login, OTP, password reset); no account enumeration via message OR timing differences between exists/not-exists.
35. Reset/magic tokens: single-use, expiring, invalidated by password change; not logged.
36. Secrets never in URLs (they end up in access logs), never in error messages; grep the test run's logs for token/password fragments — zero hits.
37. Cookies (if any): HttpOnly/Secure/SameSite each deliberate. Security headers on responses (`X-Content-Type-Options: nosniff` minimum; CSP/frame headers for HTML surfaces).

## Pass 4 — Data layer

38. Multi-write invariants transactional — PROVE it by injecting a failure between the writes (throw mid-handler in a test) and confirming no orphaned half-state.
39. Every uniqueness rule backed by a DB constraint, not only an app check — race probe: two concurrent creates of the same natural key → exactly one success and one 409, never two rows.
40. N+1 audit: enable query logging, hit every list endpoint — query count must not scale with row count.
41. Every new query shape EXPLAINed against realistic row counts; an index exists for each new WHERE/ORDER path.
42. Delete behavior deliberate: FK cascade/restrict chosen per relation; orphan probe after deletes.
43. Soft-delete (if used) filtered EVERYWHERE — lists, gets, counts, and uniqueness checks (a unique-email check that ignores soft-deleted rows resurrects ghosts).
44. Migrations: run forward on a data-bearing copy AND rolled back; compatible with currently-running code (expand→migrate→contract); no long-lock ALTER on large tables without a strategy.
45. Connection pool sized and exhaustion-tested (saturate it — requests must queue/timeout with envelopes, not deadlock); connections released on EVERY error path (leak probe: error-storm then check pool stats).
46. No transaction held open across a network call — audit the spans of every transaction added.
47. Money/precision: integer minor units or DECIMAL, never binary floats; round-trip a 0.1+0.2-class value and a large amount.
48. Lookup case-sensitivity matches intent (is email uniqueness case-insensitive? then the constraint must be too — `citext`/functional index, not app-side lowercase).

## Pass 5 — Concurrency, idempotency, time

49. The same mutating request fired TWICE CONCURRENTLY (not just twice serially) — outcome matches the idempotency design; no double-charge/double-create.
50. Webhook/queue handlers: same event delivered 3× → one effect; events delivered out of order → converges correctly.
51. Every check-then-act closed by a constraint or atomic operation — parallel-request probe on each.
52. Counters/balances mutated atomically in the store (`SET x = x + 1`, row locks) — never read-modify-write in app code.
53. In-memory state (caches, rate buckets, sessions, dedupe sets) audited for multi-instance deployment: shared store, or explicitly documented single-instance constraint.
54. Any locks: have timeouts; consistent acquisition order (deadlock audit when >1 lock).
55. All persistence in UTC; every date-bucketing/reporting boundary probed at midnight, month-end, DST transition, and Feb 29.
56. Expiry comparisons checked at the instant of expiry (`>` vs `>=` off-by-one — a token/cache entry AT its expiry timestamp behaves as designed).

## Pass 6 — Outbound calls & integrations

57. Every outbound call has explicit connect AND read timeouts — prove by pointing at a black-hole address and timing the failure.
58. Retries: only on idempotent operations, bounded, backoff + jitter; a retry budget/circuit makes storms impossible.
59. Dependency-DOWN drill: kill each dependency, hit the endpoints — designed degradation with envelope errors; no cascade, no crash.
60. Dependency-SLOW drill (worse than down): make the dependency hang 30s — callers time out and shed load; threads/connections don't pile up to exhaustion.
61. Third-party RESPONSES validated like user input (schema/bounds) — their malformed payload must become your 502/degradation, never your unhandled 500.
62. Consumed webhooks signature-verified; produced webhooks signed; both replay-tolerant.
63. Degraded-dependency state is observable (log/metric that could page someone).

## Pass 7 — Errors, logging, observability

64. Client aborts (ECONNRESET, closed socket mid-response, aborted uploads) recognized and EXCLUDED from ERROR logs and 5xx metrics — a routine hang-up must never page anyone.
65. Every 5xx logs stack + correlation id; the same id returns in the envelope; demonstrate the join (take an id from a response, find its log line).
66. Log hygiene: ERROR = action needed only; no per-iteration spam; request bodies/PII/secrets never logged — grep the run's logs to prove it.
67. Global unhandled-rejection/exception handlers exist, log with stack, and exit-or-continue DELIBERATELY (a zombie process serving garbage is worse than a restart).
68. Every new failure mode has a metric or structured log you could alert on — name the alert condition in the report.
69. Boot logs a redacted config summary + version; shutdown logs what drained.

## Pass 8 — Config, lifecycle, resources

70. Each new required config var: unset it, boot → fast, loud failure naming the variable (not a deep-request-time crash).
71. Graceful shutdown proven under load: SIGTERM → stops accepting, drains in-flight requests, closes pools — zero dropped in-flight work.
72. Worker killed mid-task (`kill -9`) → on restart the task resumes or re-runs safely (idempotent); no permanently-stuck "in progress" rows (complete state lifecycle).
73. Memory flat under sustained load (leak probe: RSS after 10k requests ≈ after 1k); every cache/array/map bounded (LRU/TTL/cap).
74. File descriptors, streams, and temp files closed/cleaned on ALL paths including error paths (`lsof` count before/after an error-storm).
75. Health endpoints: liveness cheap and dependency-free; readiness checks real dependencies; neither leaks internals.
76. Environment independence: the full test suite passes with `TZ=America/New_York` and a non-English locale — timezone/locale bugs surface here, not in production.

## Pass 9 — Jobs, queues, scheduled work (when present)

77. Overlap protection proven by forcing an overlap (trigger while running) — lock or skip, per design.
78. Poison message → dead-letter with reason after N attempts; never an infinite retry loop, never a silent drop.
79. Backlog behavior: bounded or monitored; consumer lag visible; producer backpressure decided.
80. Schedule timezone explicit; missed-run policy (catch-up vs skip) decided and correct after a simulated downtime window.
81. "Hasn't succeeded in N hours" detection exists (silent-death alarm), not just on-failure alerting.
82. Long batches: checkpointed and resumable; progress logged; kill switch usable mid-run.
83. Job side effects idempotent across the rerun the checkpoint implies (the overlap of re-processed work is safe).
84. Queue/job payloads versioned or tolerant: yesterday's in-flight message survives today's deploy.

## Execution protocol

- Enumerate 1–84 in the verify log with verdicts; "category looked fine" is not a verdict.
- Anything **fixed** re-runs its whole pass (fixes break neighbors).
- Environment-untestable items → `N/A: <reason>`, surfaced in the final report — visible, never silent.
- Pairs with `micro-problems.md` (frontend); a full-stack pass runs both.
