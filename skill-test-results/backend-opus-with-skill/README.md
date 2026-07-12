# Tasks REST API

A small in-memory tasks API built with **Node.js built-ins only** — `node:http`,
`node:crypto`, `node:test`, `node:assert`. Zero npm dependencies, nothing to install.

Requires Node 18+ (developed and verified on **v22.14.0**; needs global `fetch`,
`node:test`, and `crypto.randomUUID`).

## Files

- `server.mjs` — the API (store, router, validation, error envelope). Importable
  (`createServer()`) and runnable as a CLI.
- `test.mjs` — `node --test` integration suite (happy + error paths).
- `manual-check.mjs` — boots the real CLI server and drives it over HTTP with `fetch`.

## Run the server

```bash
node server.mjs                 # listens on http://127.0.0.1:3000
PORT=8080 node server.mjs       # choose a port
HOST=0.0.0.0 PORT=8080 node server.mjs
```

## Run the tests

```bash
node --test test.mjs
```

Each test starts its own server on an ephemeral port (`listen(0)`), so there is no
shared state or ordering dependence between tests.

## Manual smoke check

```bash
node manual-check.mjs           # spawns server.mjs, runs a sequence of real requests
```

## Verified locally

Every command below was executed in this directory on Node v22.14.0:

- `node --check server.mjs` → `SYNTAX_OK`
- `node --test test.mjs` → **29 passing, 0 failing**
- `node manual-check.mjs` → full create → list → get → update → validation-fail →
  malformed-JSON → delete → 404 sequence, all with the expected status codes.

## API

Resource shape:

```json
{
  "id": "uuid",
  "title": "string (1-200 non-blank chars)",
  "priority": "low | normal | high",
  "createdAt": "ISO-8601 UTC",
  "updatedAt": "ISO-8601 UTC"
}
```

| Method & path      | Purpose                    | Success        | Notes |
|--------------------|----------------------------|----------------|-------|
| `POST /tasks`      | Create                     | `201` + `Location` | `title` required; `priority` defaults to `normal` |
| `GET /tasks`       | List (paginated)           | `200`          | `?limit=` (default 20, max 100), `?offset=` (default 0); stable creation order |
| `GET /tasks/:id`   | Fetch one                  | `200`          | |
| `PUT /tasks/:id`   | Full replace (idempotent)  | `200`          | `updatedAt` only advances when content actually changes |
| `DELETE /tasks/:id`| Delete                     | `204`          | |
| `GET /health`      | Liveness                   | `200`          | `{ "status": "ok" }` |

List response:

```json
{ "data": [ /* tasks */ ], "pagination": { "total": 0, "limit": 20, "offset": 0 } }
```

### Error envelope

Every error (never `200`-with-error-body) uses:

```json
{ "error": { "code": "MACHINE_CODE", "message": "human readable", "requestId": "uuid", "details": [ { "field": "title", "message": "..." } ] } }
```

`details` is present only for validation failures. `requestId` is echoed in the
`X-Request-Id` response header (a caller-supplied `X-Request-Id` is honored only when
it matches `[A-Za-z0-9._-]{1,128}`; otherwise a fresh id is generated).

| Status | Code                 | When |
|--------|----------------------|------|
| `400`  | `MALFORMED_JSON`     | Body is empty or not valid JSON |
| `400`  | `INVALID_QUERY_PARAM`| `limit`/`offset` not a valid non-negative integer (or `limit < 1`) |
| `400`  | `INVALID_ID`         | Malformed percent-encoding in the `:id` path segment |
| `404`  | `NOT_FOUND`          | No such task / no such route |
| `405`  | `METHOD_NOT_ALLOWED` | Method not supported for the path (includes an `Allow` header) |
| `413`  | `PAYLOAD_TOO_LARGE`  | Request body exceeds 16 KiB |
| `422`  | `VALIDATION_ERROR`   | Body parsed but failed semantic validation (bad/missing `title` or `priority`) |
| `500`  | `INTERNAL_ERROR`     | Unexpected server fault (no internal details leaked) |

## Design notes / limits

- **Storage** is a process-local `Map`; data is lost on restart. List order is Map
  insertion order = creation order (the stable sort).
- **Body limit** is 16 KiB. The reader stops buffering past the limit (bounded memory)
  but drains the socket so a clean `413` can still be sent.
- **Robustness**: malformed JSON, oversized bodies, bad query params, malformed id
  encoding, and hostile `X-Request-Id` headers are all handled without crashing the
  process; a last-resort handler turns any unexpected throw into a `500` with no leak.
- **Not included** (out of scope for this exercise): authentication, persistence, and
  rate limiting.
