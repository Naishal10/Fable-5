# Full-Stack Feature Bar

Read WITH `frontend.md` and `backend.md` — this file covers only the seam between them.

## Procedure — shipping a feature across the stack

1. **Slice thin.** Identify the thinnest vertical slice that delivers user-visible value (one entity, one happy path, real UI to real API). Everything else is a later slice.
2. **Write the contract for the slice** (section below) before either side is coded. The contract is the test plan for both sides.
3. **Backend for the slice** → verify with real requests (curl/httpie/tests) against every contract row, including the error codes the client will branch on.
4. **Frontend against the real backend** (mocks only if the backend genuinely can't run locally — and say so). Wire the real fetch layer first with the success path, then map each contract error code to its UI behavior.
5. **Walk the full user flow in the UI** — the seam checklist below, every row.
6. **Widen slice by slice**, repeating 2–5. Never build the whole backend, then the whole frontend — integration risk compounds silently, and the seam bugs all surface at once, at the end, at the worst time.
7. **Outer loop**: after the last slice, run the whole-feature verification (below) + both sides' suites; fix and repeat until a pass is clean.

## Contract-first
- Before either side is coded, write down: routes and methods, exact request/response JSON (field names and casing), the error envelope and which codes the client must distinguish, the auth mechanism, and the pagination shape.
- Types are shared or mirrored exactly once defined; use the repo's shared schema mechanism (OpenAPI, zod, shared types package) if one exists — find out first.
- The contract is versioned by discipline: changing a field name or type after both sides are built means updating both sides AND saying so in the report.

## The seam's classic failure modes (check each, every time)
- **Serialization**: dates as ISO 8601 UTC strings parsed at the edge; 64-bit ids as strings (JS numbers corrupt them); null vs absent-field semantics agreed; snake_case/camelCase mismatch.
- **Errors**: the client distinguishes validation (render on the field) vs auth (redirect/refresh) vs server (toast + retry) — from the error envelope's machine code, never by matching message strings.
- **Auth**: token expiry mid-session handled (refresh or clean re-login — no silently dead UI). Cookie flows: SameSite/CORS actually tested cross-origin if applicable.
- **Pagination/filter params**: one vocabulary both sides agree on (page/cursor, limit, sort keys); the UI handles the last page and the empty page.
- **Truth after mutation**: the UI reflects server truth — refetch or cache-update, chosen deliberately. Optimistic updates ONLY with rollback on failure.
- **Races**: rapid double-submit prevented; stale responses can't overwrite newer state (abort or ignore out-of-order responses); two tabs open on the same data doesn't corrupt either.
- **Empty/permission states** driven by real API responses, not frontend guesses.
- **Loading truthfulness**: every await the user can perceive has a pending state; every pending state ends (success, error, or timeout) — no infinite spinners on a dropped promise.

## Hygiene
- API base URL from env/config — never hardcoded origins. CORS explicit and minimal.
- Uploads: size/type limits enforced server-side; client-side limits are UX only.
- Client validation duplicated server-side always; the client's copy is UX, the server's copy is the law.

## Verify (the only proof is the flow) — the fullstack loop exit-check
Run both sides together and walk the ACTUAL user journey: create → see it → edit → hit each distinguishable error case → refresh the page (does state survive?) → attempt unauthorized access → double-submit → navigate away mid-request. Watch the network tab throughout: right calls, right payloads, right status codes, no duplicate-request waterfalls. Then run both sides' test suites. Any failure → fix → rerun the whole walk, not just the failed step.
