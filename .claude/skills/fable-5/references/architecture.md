# Architecture & System Design Bar

The deliverable is a decision with its reasoning — not a technology tour.

## Procedure — producing a design, step by step

1. **Extract requirements before solutions.** Write down: functional needs, scale envelope (users, RPS, data volume, growth rate), latency budgets per operation, consistency needs per data class, availability target, security/compliance constraints, team size and ops reality. If the ask omits numbers, state your assumed ones explicitly and flag them as assumptions — a design without numbers is fiction, and unstated assumptions are how designs get approved then fail.
2. **Do the envelope math.** 2,000 writes/sec × 1KB × 86,400s ≈ 170GB/day; 5M users × 3 notifications/day fan-out; peak vs average (assume peak = 5–10× average unless told). Ten minutes of arithmetic kills or confirms whole design families before any diagram exists. Show the math in the doc.
3. **Identify the hard part.** Most systems have one or two genuinely hard constraints (fan-out scale, cross-service consistency, tail latency, tenant isolation, the 2-second in-app deadline). Name them in one sentence each and design around them; everything else is commodity. The named hard part then gets the MOST detailed treatment in the doc — mechanics, numbers, connection math, failure modes. If your hard-part section is thinner than your commodity sections, the doc is inverted and the handwave is hiding exactly where it hurts most.
4. **Generate 2–3 real candidates** — always including the boring one (monolith + relational DB + queue). "Real" means each candidate could actually ship; straw men waste everyone's time. Sketch each in ~5 lines: components, data flow, where the hard part is handled.
5. **Score candidates against the requirements** — not against fashion. Reject with stated reasons tied to specific requirement rows ("fails the 2s in-app budget at p99 because…"), and record the rejections in the doc; the runner-up analysis is half the doc's long-term value.
6. **Detail the winner**: diagram, data model, the top flows walked step-by-step, failure-mode analysis (section below), capacity check against the envelope math, rollout plan.
7. **Adversarial pass — attack your own design**: walk the top 3 user flows AND the top 3 failure scenarios step-by-step through the design on paper. Any step you cannot narrate concretely ("then the service… does something") is a hole. Recompute capacity BOTTOM-UP from what each flow actually writes per branch (not from a separate top-down model — a verifier that certifies its own assumptions proves nothing). If you write a verification script for the doc, mutation-test it: break the doc in one way each check should catch and confirm the check fails cleanly. Then ask: what requirement change would break this design first? If the answer is "modest growth", the design is too tight.
8. **Loop**: holes found in step 7 → revise → re-walk. Exit when a full walk-through pass is clean (task-protocol.md outer loop).

## The simplicity razor
- The best design is the simplest one that meets the stated requirements with a known path to ~10x growth. Not 100x. Microservices, event sourcing, and distributed anything must be paid for by a named requirement.
- Every box in the diagram is something that pages someone at 3am. Fewer moving parts beats theoretical elegance.
- Buy/adopt before build for commodity problems (auth, search, queues, email); build only where the product differentiates.
- New infrastructure needs a majority case: prefer the boring component already in the stack unless a requirement row says it can't do the job.

## Boundaries
- Split along team and data-ownership lines, not entity nouns. Each component owns its data; everyone else goes through its interface.
- Design the contracts first (APIs, events, schemas) — they outlive implementations and are the hardest thing to change later.
- Coupling is the enemy metric: a good boundary lets one side change without a synchronized deploy of the other.
- For every async boundary (queue/event), specify: delivery semantics (at-least-once almost always — so consumers are idempotent), ordering guarantees or their absence, and the backlog behavior when the consumer falls behind.

## Failure-mode analysis (mandatory)
For each component and dependency, answer: what happens when it is slow (not just down)? Down for five minutes? Returning garbage? Where does load shed? What is the blast radius, and what limits it (timeouts, circuit breakers, bulkheads, queues as buffers)? What is the recovery story (retry, replay, manual)? Single points of failure are named; any that remain are justified.
Slow is worse than down: a hung dependency consumes threads/connections and cascades. Every synchronous cross-component call in the design needs a stated timeout and a stated answer to "and then what?".

## Data
- Classify data by consistency need: what must be transactional, what tolerates eventual consistency, what is cacheable and for how long. Mixed answers are normal; a single global answer is a smell.
- Sketch the actual schema/model for core entities and walk the top ~5 access patterns against it. A design that never shows its data model is hand-waving.
- **Cross-check every flow against the schema**: any column a flow reads, writes, or deletes must exist in the sketch; any schema entity no flow ever touches is suspect. A flow that "nulls the rendered fields" of a table that has no such fields is a design bug on paper.
- **Data lineage per flow step**: for every step, name where each datum it consumes was produced AND persisted by an earlier step — the exact column or message field holding the payload. Queue/outbox/worker steps that consume data nothing persisted are the classic paper-design hole.
- **Complete state lifecycles**: every status/state column gets a full lifecycle — for each state, name what transitions OUT of it and what cleans up terminal states. A row that enters `pending` with no exit path is an unbounded queue wearing a schema; a partial index on a state nothing ever leaves grows forever.
- Every cache in the diagram states its invalidation story (TTL, event-driven, or "stale acceptable for N minutes"). "We'll cache it" without invalidation is a future incident.
- Plan for deletion (GDPR-style) and for growth (partitioning/archival) at design time, not as retrofits. Deletion touches every copy: primary store, caches, queues in flight, search indexes, backups policy. Walk the erasure flow against the schema: every table/key holding user-linked data must be reachable by an indexed path from the user id; name any that are not and justify them.
- Multi-tenancy: name the isolation model (shared tables + tenant_id with enforced scoping, schema-per-tenant, or instance-per-tenant) and the reason; state how a noisy tenant is contained (quotas, rate limits, fair queuing).

## Evolution & delivery
- Phase the build: what ships in v1 (the thinnest end-to-end slice), what is deferred, and which v1 choices must not paint the system into a corner.
- An explicit non-goals section: what this design deliberately does not handle.
- If a current system exists: an incremental, reversible migration path (strangler pattern over big-bang; dual-write/dual-read windows with reconciliation). Big-bang cutover only with a stated reason.

## Document format (design doc / ADR)
Context → Requirements (with numbers) → Envelope math → Considered options → Decision and rationale → Detailed design (diagram, data model, key flows walked step-by-step) → Failure modes → Security/privacy notes → Capacity & cost sketch → Rollout and migration → Non-goals → Open questions.
Concise beats complete-looking: every section earns its place; no boilerplate padding. The doc should let a competent engineer who disagrees locate exactly WHERE they disagree — that's what the numbers, options, and walked flows are for.

## Verify
The adversarial pass of step 7 IS the verification. Do not present a design whose failure scenarios you haven't walked, and don't hide the walk — the step-by-step flow narration goes in the doc.
