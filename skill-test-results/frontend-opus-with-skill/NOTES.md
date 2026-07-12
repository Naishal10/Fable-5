# NOTES — accessible searchable sortable data table

## Task (verbatim)
Build an accessible, searchable, sortable data table as a self-contained static page with ZERO external dependencies:
- data.mjs: a hardcoded dataset of 30 employee rows (name, department, salary, hireDate).
- logic.mjs: pure functions for text filtering and sorting (must correctly sort strings, numbers, and dates, both directions).
- index.html + app.js (ES modules): renders the table; text filter box; click-to-sort column headers with a visible direction indicator and keyboard operability; loading state (simulated 500ms delay); empty-after-filter state; error state (triggered by ?fail=1 query param); responsive at 320px; dark mode via prefers-color-scheme.
- tests.mjs: node --test tests over logic.mjs covering the boundaries the testing reference demands.
Done means: "node --test tests.mjs" passes, AND you served the page (e.g. python3 -m http.server) and verified it loads without errors. If you cannot drive a real browser, verify what you can via fetch and say explicitly in your report what was verified by execution vs by code review.
Constraints: Zero external deps; only node/python3 built-ins. Do not create/modify any file outside the frontend dir.

## Done means
- `node --test tests.mjs` passes (real run).
- Page served via python3 -m http.server; index.html + app.js + logic.mjs + data.mjs all fetch 200.
- Honest split: what was verified by execution vs code review (no browser available).

## Plan
- [ ] data.mjs — 30 rows, 4 fields, includes a unicode name + salary/date spread for meaningful sort tests
- [ ] logic.mjs — COLUMNS meta, compareValues(type-aware), filterRows(pure), sortRows(pure, new array, stable)
- [ ] tests.mjs — filter + sort boundaries; run node --test, watch pass
- [ ] index.html — semantic table, filter, sortable header buttons, states, responsive, dark mode
- [ ] app.js — state object, derive displayed rows, render, debounce, 150ms-delayed loading, aria-live, ?fail=1 error+retry
- [ ] Serve + fetch-verify all files 200; check .mjs MIME type
- [ ] node --check app.js (syntax) ; import logic/data in node (module validity)
- [ ] Hostile self-review pass over full diff

## Decisions
- filterRows searches ALL fields (name, department, salary-as-string, hireDate) case-insensitively, trimmed; empty/whitespace query returns all.
- sortRows infers type from COLUMNS; string=localeCompare, number=numeric, date=timestamp; returns NEW array; stable (relies on ES2019 stable sort); unknown direction defaults to asc.
- Loading uses the 150ms-delayed-show pattern; data resolves at 500ms so loading is always visible.
- Error retry re-runs the load (still fails under ?fail=1) — a real retry path, honestly.
- .mjs required by task; will verify what MIME python serves and document browser-module implications.

## Now
DONE. All deliverables built + verified. Server stopped, temp harness removed.

## Verify log
- `node --test tests.mjs` -> 28 pass / 0 fail (run 3x incl. final). EXECUTION.
- mutant proof: lexicographic salary sort -> numeric-sort test FAILS as expected; mutant deleted. Suite bites. EXECUTION.
- `node --input-type=module -e import(logic,data)` -> exports resolve, 4 cols / 30 rows. EXECUTION.
- `node --check` on app.js (copied to .mjs) -> ESM syntax OK. EXECUTION.
- `python3 -m http.server 8137` + curl: index.html 200 text/html; app.js/logic.mjs/data.mjs 200 text/javascript (correct module MIME); ?fail=1 -> 200. EXECUTION.
- DOM-shim harness drove REAL app.js through all 4 states + sort: loading spinner visible mid-load; ready=30 rows sorted name-asc; empty-after-filter message + "Showing 0 of 30"; error panel under ?fail=1 + retry re-runs without throw; click-to-sort salary asc->desc toggles aria-sort/arrows, column switch resets to asc. 5/5 pass. EXECUTION (simulated DOM, not a browser).
- CODE REVIEW ONLY (no browser available): actual CSS rendering, 320px layout/no-h-scroll, prefers-color-scheme dark palette, focus-visible visuals, native Enter/Space button activation, aria-live announcement audibility.

## Plan (final)
- [x] data.mjs — 30 rows, unicode name, salary/date spread
- [x] logic.mjs — COLUMNS, compareValues, filterRows, sortRows (pure/stable)
- [x] tests.mjs — 28 tests, boundaries covered, mutation-proven
- [x] index.html — semantic table, states, responsive, dark mode
- [x] app.js — state machine, derive, debounce, delayed-loading, aria-sort, retry
- [x] serve + fetch verify + module MIME
- [x] hostile self-review (removed dead .dept-tag CSS)
