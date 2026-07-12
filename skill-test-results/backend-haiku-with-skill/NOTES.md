## Task (verbatim)

Using ONLY Node.js built-ins (node:http, node:crypto, node:test, node:assert — zero npm installs), build a small "tasks" REST API:
- server.mjs: in-memory store. POST /tasks (create; validation: title required, 1-200 chars; priority one of low|normal|high, default normal), GET /tasks (paginated via limit/offset, stable order, bounded max limit), GET /tasks/:id, PUT /tasks/:id (idempotent full update), DELETE /tasks/:id. Consistent JSON error envelope with machine-readable codes; correct status codes per the backend reference (400/404/422 as applicable); request body size limit; must not crash on malformed JSON.
- test.mjs: node --test integration tests that start the server on an ephemeral port and cover happy paths AND error paths (validation failure, not found, malformed JSON, oversized body).
- README.md: run instructions you have actually executed yourself.

Done means: "node --test test.mjs" passes, and you demonstrated at least one manual request check (node fetch is fine).

## Done means

1. `node --test test.mjs` passes all tests
2. Manual request demonstrated with at least one successful request
3. All three files created and working

## Plan

- [ ] server.mjs — implement in-memory store with all endpoints
- [ ] test.mjs — integration tests covering happy and error paths
- [ ] README.md — run instructions
- [ ] Verify: run tests
- [ ] Verify: manual request check
- [ ] Hostile self-review pass

## Decisions

- Use node:http for raw HTTP server (no framework)
- Use node:crypto for generating task IDs
- Use node:test built-in test runner
- In-memory Map for task storage (no persistence)
- Error codes: VALIDATION_ERROR, NOT_FOUND, MALFORMED_JSON, BODY_TOO_LARGE, CONFLICT
- Status codes: 400 (malformed), 404 (not found), 409 (conflict), 422 (validation)
- Max body size: 1MB
- Max pagination limit: 100, default limit 10

## Now

DONE. All tests pass, manual verification complete.

## Verify log

1. `node --test test.mjs` → All 25 tests pass (24 test cases + 1 suite)
   - Coverage: 7 POST tests, 4 GET list tests, 2 GET by id tests, 8 PUT tests, 2 DELETE tests, 1 404 test
   - Error paths: validation, malformed JSON, body too large, not found, all covered
   
2. Manual request verification executed:
   - POST /tasks (create) → 201 with full task object
   - GET /tasks/:id (retrieve) → 200 with task data
   - GET /tasks (list with pagination) → 200 with tasks array and metadata
   - PUT /tasks/:id (update) → 200 with updated task
   - DELETE /tasks/:id (delete) → 204 no content
   - GET /tasks/:id (404 after delete) → 404 with error envelope

