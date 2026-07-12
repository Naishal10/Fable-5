# NOTES — tasks REST API (Node built-ins only)

## Task (verbatim)
Using ONLY Node.js built-ins (node:http, node:crypto, node:test, node:assert — zero npm installs), build a small "tasks" REST API:
- server.mjs: in-memory store. POST /tasks (create; validation: title required, 1-200 chars; priority one of low|normal|high, default normal), GET /tasks (paginated via limit/offset, stable order, bounded max limit), GET /tasks/:id, PUT /tasks/:id (idempotent full update), DELETE /tasks/:id. Consistent JSON error envelope with machine-readable codes; correct status codes per the backend reference (400/404/422 as applicable); request body size limit; must not crash on malformed JSON.
- test.mjs: node --test integration tests that start the server on an ephemeral port and cover happy paths AND error paths (validation failure, not found, malformed JSON, oversized body).
- README.md: run instructions you have actually executed yourself.
Done means: "node --test test.mjs" passes, and you demonstrated at least one manual request check (node fetch is fine).
Constraints: Zero external deps; only node/python3 built-ins. Do not touch files outside this dir.

## Done means
- `node --test test.mjs` passes (all tests green).
- At least one manual request check demonstrated (node fetch against a running server).
- README.md documents commands I actually ran.

## Plan
- [x] Read SKILL.md + backend.md + testing.md + long-run.md
- [x] Env check: node v22.14.0
- [ ] Write server.mjs (store, routing, validation, error envelope, body limit, malformed-JSON safe)
- [ ] Write test.mjs (happy + error paths, fresh server per test = no order dependence)
- [ ] Run `node --test test.mjs` -> green
- [ ] Manual request check via node fetch
- [ ] Write README.md with executed commands
- [ ] Hostile self-review pass

## Decisions
- Status codes: 422 semantic validation (title/priority), 400 malformed JSON + bad query params, 404 not found/unknown route, 405 method not allowed (Allow header), 413 body too large. Never 200-with-error.
- Error envelope: { error: { code, message, requestId, details? } }. Codes: VALIDATION_ERROR, MALFORMED_JSON, NOT_FOUND, METHOD_NOT_ALLOWED, PAYLOAD_TOO_LARGE, INVALID_QUERY_PARAM, INTERNAL_ERROR.
- Store: Map keyed by id -> insertion (creation) order = stable list order.
- Pagination: default limit 20, MAX_LIMIT 100 (clamped down = bounded), offset>=0; non-integer/negative -> 400.
- Body limit: 16 KiB -> 413; reader stops accumulating past limit (bounded memory) but drains socket for a clean response.
- Title: string, 1..200 chars, whitespace-only rejected. Stored as-provided (not trimmed) for fidelity.
- PUT bumps updatedAt ONLY when title/priority actually change -> repeated identical PUTs are fully idempotent.
- Each test starts its OWN fresh server on an ephemeral port -> full isolation, no shared state / order dependence.

## Now
DONE. All deliverables written and verified; hostile self-review applied.

## Verify log
- `node --version` -> v22.14.0
- `node --check server.mjs` -> SYNTAX_OK
- `node --test test.mjs` (initial 26 tests) -> 26 pass / 0 fail
- Probe (node:http) -> /tasks/%zz & /tasks/% => 400 INVALID_ID; unsafe x-request-id replaced; safe x-request-id echoed
- Added 3 hardening tests; `node --test test.mjs` -> 29 pass / 0 fail
- `node manual-check.mjs` -> create 201(+Location) / list 200 / get 200 / put 200(updatedAt advanced, createdAt preserved) / invalid 422(details) / bad-json 400 / delete 204 / gone 404
- Post-refactor (wrap catch, drop dead store surface, reuse sendError): node --check OK; node --test -> 29 pass / 0 fail; manual-check OK
- Import/dep audit: only node: built-ins + local ./server.mjs; no node_modules, no package.json

## Plan (final)
- [x] Read SKILL.md + backend.md + testing.md + long-run.md
- [x] Env check: node v22.14.0
- [x] server.mjs (store, routing, validation, error envelope, body limit, malformed-JSON safe, hardened)
- [x] test.mjs (29 tests: happy + error paths, fresh server per test = no order dependence)
- [x] node --test test.mjs -> 29/29 green
- [x] Manual request check via node fetch (manual-check.mjs)
- [x] README.md with executed commands
- [x] Hostile self-review pass (fixed: unhandled-rejection crash vector, id-decode 500, request-id injection, dead surface, envelope duplication)
