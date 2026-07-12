## Task (verbatim)
Write DESIGN.md for this system, following the architecture reference exactly (process, simplicity razor, failure-mode analysis, document format):
"A multi-tenant notification service for a B2B SaaS: 10,000 tenant companies, 5M end users, peak 2,000 notifications/second, channels are in-app (must appear in under 2 seconds) and email (may lag up to 5 minutes), tenants define templates and per-user notification preferences, GDPR deletion is required, the team is 4 backend engineers, the existing stack is PostgreSQL + Redis + one Node.js monolith."
The doc must include: a requirements table with numbers, 2-3 candidate designs with stated rejection reasons, the chosen design with a data model sketch and the top flows walked step-by-step, failure-mode analysis, a rollout plan, and explicit non-goals.

Constraints: follow skill operating loop (NOTES.md, verification by execution, hostile self-review). Zero external deps; only node/python3 built-ins. Do not create/modify any file outside the target architecture/ dir.

## Done means
- DESIGN.md exists in target dir, follows architecture.md document format:
  Context -> Requirements(numbers) -> Considered options -> Decision+rationale -> Detailed design(diagram, data model, key flows step-by-step) -> Failure modes -> Security/privacy -> Rollout/migration -> Non-goals -> Open questions.
- Requirements table with real numbers; 2-3 candidates each WITH a WHY-NOT; chosen design w/ data model + top flows walked step by step; failure-mode analysis; rollout plan; explicit non-goals.
- verify.py (python3 stdlib only) executes and PASSES: (a) structural completeness of DESIGN.md, (b) recomputes the sizing/capacity numbers and asserts internal consistency + that stated numbers match.
- Hostile self-review pass done against architecture.md's bar.

## Plan
- [x] Read SKILL.md + architecture.md + long-run.md in full
- [x] Create dir + NOTES.md
- [x] Lock canonical capacity numbers via python calc
- [x] Write DESIGN.md (full architecture.md doc format)
- [x] Write verify.py (stdlib): capacity math asserts + arithmetic<->prose lock + structure
- [x] Run verify.py — 60/60 PASS
- [x] Verify: top flows + failure scenarios walked step-by-step in the doc (narratable, no holes)
- [x] Hostile self-review vs architecture.md bar; fixed 2 real gaps (idempotency crash race; dispatcher stuck-row sweep); re-ran verify 60/60
- [ ] Final report via StructuredOutput

## Decisions
- Governing reference = architecture.md (design doc). long-run.md for state file.
- "Verification by execution" for a design doc = python3 script that (1) checks required sections exist, (2) recomputes capacity/sizing math and asserts consistency with the numbers written in the doc. This is honest execution, not inspection.
- Chosen design = extend the existing monolith (boring one): Postgres system-of-record + transactional outbox, Redis for in-app push (pub/sub + hot feed) + Streams email dispatch + rate limit, adopt an ESP for email. Reject Kafka pipeline and per-channel microservices for a 4-eng team at 2000/s.
- Define "notification" unit explicitly (logical notification -> <=2 channel sends) since ask is ambiguous; state assumed avg rate (peak=10x avg) since ask omits it.

## Now
Complete. All plan items done except final StructuredOutput report (next action).

## Verify log
- python3 (calc capacity) -> avg=200/s, daily=17.3M, peak channel=3000/s, 30d store=130GB, redis feed=120MB, batched PG=250/s, email inflight=160, 8x20 workers. Locked into doc.
- python3 verify.py (initial) -> EXIT=0, 60 checks run, 0 failed, ALL CHECKS PASSED.
- edited DESIGN.md (idempotency race + dispatcher stuck-row sweep) from hostile self-review.
- python3 verify.py (post-edit) -> EXIT=0, 60 checks run, 0 failed, ALL CHECKS PASSED.
