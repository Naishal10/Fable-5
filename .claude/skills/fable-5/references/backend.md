# Backend Quality Bar

Read alongside SKILL.md and task-protocol.md. If the task also touches a client, read `fullstack.md` too.

## Definition of done
- The service runs; every changed endpoint/job was exercised with a real request or invocation this session (curl/test/client), covering happy AND failure paths.
- All new code paths validate input, handle failure of everything that can fail, and return the documented error shape.
- Tests cover the behavior change; the relevant test suite passes locally.
- No secret, credential, or PII lands in code, logs, or error messages.

## Procedure — building or changing an endpoint/service, step by step

1. **Read the neighbors.** Open 2–3 existing endpoints in this codebase and extract the house pattern: routing style, validation mechanism, error envelope, auth middleware, test layout. Your endpoint must be indistinguishable in style from theirs.
2. **Write the contract first**, before any implementation: method, path, request shape (field names, types, required/optional, bounds), response shape per status code, every error code the client must distinguish. Two minutes in a comment or doc — it becomes your test plan.
3. **Walk the data.** For each entity touched: where does it live, what invariants must hold, what else reads/writes it, does this change need a migration? Multi-write invariants → note the transaction boundary NOW.
4. **Enumerate the failure paths before coding the happy path**: invalid input (each field), missing auth, wrong owner, absent resource, conflict/duplicate, dependency down/slow, malformed body, oversized body. Each becomes a branch you'll write and a test you'll run — listing them first is what prevents the "happy-path-only PR".
5. **Implement boundary-inward**: parse/validate request → auth → authorize the object → business logic (typed, trusted data only past this point) → persistence → response mapping. Each layer rejects early; no validation logic bleeding into business logic.
6. **Inner loop per branch**: implement the happy path → hit it for real → implement each failure branch → hit each for real (actual malformed JSON, actual missing token, actual duplicate). A branch you never triggered is a branch that doesn't work.
7. **Write/extend tests** in the project's existing test style (see testing.md): happy path, every enumerated failure, and the boundary values of every bound you declared in step 2.
8. **Full verify**: suite green, then a real end-to-end request sequence (create → read → update → conflicting update → delete → read-after-delete). If queries changed: look at the SQL that actually executes; check for N+1.
9. **Self-review loop** against every section below that applies; fix → re-verify → repeat until clean (task-protocol.md outer loop).

## API design
- Consistent with the codebase's existing conventions first, REST idioms second: nouns for resources, GET safe and idempotent, PUT idempotent, POST for creation/actions.
- Status codes carry meaning: 400 malformed, 401 unauthenticated, 403 unauthorized, 404 absent, 409 conflict, 422 semantic validation, 429 rate-limited, 5xx only for genuine server faults. Never 200-with-error-body. When a resource's EXISTENCE is itself sensitive, return 404 (not 403) to unauthorized callers — a 403 confirms the resource exists (the private-repo pattern).
- One error envelope everywhere: machine-readable code, human message, optional field-level details, correlation/request id. Internal details (stacks, SQL, paths) never leak to clients.
- List endpoints get pagination from day one (cursor over offset when data moves under readers), a stable sort, and a bounded page size.
- Evolve compatibly: additive changes preferred; never repurpose an existing field's meaning.

## Validation & trust boundaries
- Validate at the edge (schema/DTO); reject early with 4xx and specific messages. Everything past the boundary works with typed, trusted data.
- Whitelist over blacklist. Bound everything: string lengths, array sizes, numeric ranges, request body size, AND pagination limit/offset/cursor — cap or reject absurd values, parse integers strictly, and never echo a client number back through float coercion (`1e+21` in a documented integer field is a bug).
- Zero is not absent: `0`, `""`, and `false` are VALUES, not missing — a falsy check that silently coerces `limit=0` to a default has decided something without deciding it. Distinguish "not provided" from "provided as zero/empty" explicitly.
- Body-size limits must still answer: write the documented 413 envelope BEFORE closing the connection. Destroying the socket without a response fails the error-shape requirement — verify from a real client, not just by reading the handler.
- Streamed bodies: concatenate Buffers (or set the encoding once) — per-chunk `toString()` corrupts multibyte UTF-8 split across chunk boundaries. Verify with a multi-chunk unicode payload.
- Unknown fields and Content-Type policy: decide each explicitly (reject or ignore; require or tolerate) and be consistent with the codebase — an undecided policy is an undocumented one.
- SQL only parameterized. Shell-outs avoided; if unavoidable, argument arrays — never string interpolation. User-supplied paths resolved and prefix-checked before use.

## AuthN / AuthZ
- Every route declares its auth explicitly; "forgot the middleware" must be structurally impossible (deny-by-default router or decorator).
- Authorize the OBJECT, not just the route: this user may act on THIS resource. Missing object-level checks (IDOR) is the classic hole — check it on every id-taking endpoint you touch.
- Tokens verified fully (signature, expiry, audience) and short-lived. Passwords hashed with bcrypt/argon2 only. Auth failures are logged; auth secrets never are.

## Data layer
- Transactions around every multi-write invariant; know the isolation assumptions you're relying on.
- N+1 check on every new query inside a loop or resolver; fix with joins or batching.
- New query shapes get indexes; verify with EXPLAIN when the table is large.
- Migrations: backwards-compatible with running code (expand → migrate → contract), reversible, never a destructive change and data loss in one step. Backfills batched and resumable (full discipline in devops-data.md).
- Soft-delete vs hard-delete: follow the codebase's existing answer; if there isn't one, decide explicitly and note it.

## Concurrency, idempotency, time
- Any handler that mutates on external triggers (webhooks, retries, queues) must be idempotent: natural keys, upserts, or idempotency keys.
- Check-then-act races are prevented with unique constraints or atomic operations, not in-memory checks. Ask of every new mutation: "what happens if this exact request arrives twice, simultaneously?"
- Store UTC everywhere; convert only at the display edge. Never trust client clocks.
- In-memory state (caches, maps) in a handler: decide what happens under multi-instance deployment before shipping, not after the first load balancer.

## Calling out (HTTP, queues, other services)
- Every outbound call has an explicit timeout, bounded retries with backoff and jitter ONLY on idempotent operations, and a decided failure path (degrade, queue, or surface).
- Never hold a database transaction open across a network call.
- Every consumed webhook/queue message: verify origin (signature), tolerate replay (idempotency), tolerate reordering.

## Observability
- Structured logs with a request/correlation id; INFO for state changes, ERROR only for things needing action, with stack. Log the decision, not the loop iteration.
- Client disconnects/aborts (ECONNRESET, aborted streams) are not server faults — detect them explicitly and keep them out of the ERROR/500 path; an alertable ERROR must never fire on a routine hang-up.
- Every new failure mode gets a log/metric you could alert on. If it can break at 3am, it must be visible at 3am.
- Log payloads: ids yes, bodies with PII/secrets never.

## Config & secrets
- Secrets come from env or a secret manager only. New config is documented with a sane default. The app fails fast and loud on missing required config — not deep in a request at runtime.

## Verify (run, don't assume) — the backend loop exit-check
- Hit every changed endpoint for real: happy path, each validation failure, unauthenticated, unauthorized, not-found, conflict, malformed body, oversized body.
- Every status code and error shape you document (README, API doc) must have been OBSERVED from a real external client this session — documenting unobserved behavior is a false claim.
- Run the test suite. If you changed query logic, look at the SQL that actually executes.
- Idempotency probe: send the same mutating request twice; confirm the second behaves as designed.
- If you touched a long-running worker: verify it survives kill/restart mid-work.
- Any check that fails → fix → rerun ALL of these, not just the failed one.
