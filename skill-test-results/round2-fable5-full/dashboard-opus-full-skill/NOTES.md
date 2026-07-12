# Meridian — build notes

## One-sentence concept

**A night control room that reads a fleet of solar farms like a sky — cool instrument
dark holding steady while generation glows amber where the sun is landing.**

## Chosen design direction, and why

**Base: Neo-Grotesque Product (SaaS dashboard) + Terminal/instrument accent layer.**

An operations team watches this all shift; density, tabular data, and a quiet ground
are non-negotiable, which is squarely Neo-Grotesque Product territory (direction #5).
That direction is also flagged as the AI-slop default zone, so it is deliberately
lifted with a Terminal/night-engineering accent (direction #6): monospace for every
*datum* — timestamps, MW/MWh values, axis ticks, site codes, `— range` flags — so the
interface reads as an instrument, not a marketing card. The concept's premium move is
the classic one from design-mastery §3: **warm energy on a cool instrument**. Cool
blue-slate is the ground and the only neutral; a single **solar-amber accent** carries
everything that represents *generated power* (the chart, the live-output hero, the
active-nav rail). Temperature does the storytelling: the room is cool, the sun is warm.

Mood words: **vigilant, warm, precise.** Any later choice that reads as sleepy, cold-
all-over, or loose gets rejected.

## Signature element (exactly one)

**Solar-lit generation** — energy rendered as warm light collected on a cool instrument.
A single idea executed in three places, everything else quiet support:
1. **The generation chart** (primary): amber columns filled top-down by a "sun" gradient
   (bright at the cap, deepening to the baseline), the latest/current day carrying an
   extra amber glow and a brighter cap — light being harvested across the week.
2. **The "Current output" hero KPI** (echo): the live-output value sits over a faint
   amber sparkline-arc of the day's generation.
3. **The active nav item** (small echo): a solar-amber rail with a soft glow.

## Token decisions

**Type.** Two families, contrast on one axis (grotesque sans vs mono):
- Sans (UI, headings, prose): `system-ui, -apple-system, "Segoe UI", Roboto, …` — the
  neutral product voice.
- Mono (all data, labels, timestamps, codes): `ui-monospace, "SF Mono", "JetBrains Mono",
  Menlo, Consolas, …` — the instrument voice.
- Scale ratio **1.2 (minor third)** — dense product/dashboard per design-mastery §2.
  Body **14px**. Steps: 11 (mono eyebrow/caption) · 12 · 13 · 14 (body) · 17 · 20 (card
  title) · 24 · 34 (KPI value) · 44 (hero live output). KPI/hero values use **proportional**
  figures (design guidance: tabular only in columns); tables/axis ticks use `tabular-nums`.
- ALL-CAPS eyebrows tracked +0.14em; display/large sizes tracked negative.

**Color — roles, derived from the concept (cool instrument, warm sun).**
Dark is the primary design (ops teams live dark); light is a second, daylit design.

| Role | Dark | Light |
|---|---|---|
| Page plane (bg-0) | `#0B0F17` blue-slate (never #000) | `#EAEEF5` cool light |
| Surface / card (bg-1) | `#131A28` | `#FFFFFF` |
| Elevated / hover (bg-2) | `#1B2436` | `#F3F6FB` |
| Line / border | `#273143` | `#DBE2ED` |
| Text primary | `#EDF1F8` | `#1A2233` |
| Text secondary | `#98A4BA` | `#55617A` |
| Text muted (axis) | `#66728A` | `#8792A6` |
| **Accent — solar** (marks/fills, active) | `#F4C33D` gold, hover `#FFD65C` | mark `#DE9A18`, text `#9A6600` |
| Success (online / good delta) | `#37C978` | `#0E9C55` |
| Warning (degraded) | `#E8955A` orange | `#C06A1F` |
| Danger (offline / bad delta) | `#F26A63` | `#CF4038` |

- **60-30-10:** ~60% cool ground, ~30% surfaces + secondary text, ~10% amber accent.
- Accent is warm gold and lands only on *generation*. Status warm-family congestion is
  avoided by keeping the accent **yellow-gold** (~90° OKLCH hue) and Degraded **orange**
  (~50°), and by rendering status as soft tinted pills, never saturated fills — different
  hue, different shape context.
- Chart series (single series) = solar amber. Amber vs the light surface is sub-3:1, so
  the **relief rule** applies: an always-present data table + on-mark value labels carry
  identity where hue can't. Validated with the dataviz validator (see below).

**Space.** One 4/8 scale: `4 8 12 16 20 24 32 40 48 64`. Card padding 20–24; grid gaps
16–20; KPI value/label gap tight (proximity = grouping).

**Radius.** Cards 14, controls/inputs 9, badges pill (999), chart bar caps 4px (dataviz).
Concentric: nested radius = outer − gap.

**Depth.** Dark = elevation by *lightness step* (bg-1 → bg-2), shadows barely used. Light
= two-part cool-tinted shadows (e1 `0 1px 2px`, e2 `0 6px 20px -6px`, hue = slate). One
implied light source: **top** (chart gradient, inset top-highlight on cards agree).

**Motion.** One character: standard-product `cubic-bezier(0.2,0,0,1)`. Durations
`--dur-fast 120ms / --dur 200ms / --dur-slow 300ms`. Enters ease-out+longer, exits
faster. Reduced-motion = a complete second design (transforms/dim/glow killed, opacity
fades ≤200ms kept).

## Data / architecture decisions

- Zero external dependencies. **One self-contained `index.html`**: the app shell +
  noscript are static markup, all CSS is one inline `<style>`, and all logic is one
  inline **classic** `<script>` wrapped in an IIFE (ES modules don't load over
  `file://`, so a classic script is used so the page runs standalone by double-click).
  System fonts only; favicon = inline SVG data-URI. `NOTES.md` is the only other file.
- URL sync (`?range=`, `#view`) is best-effort via `history.replaceState`, wrapped in
  try/catch because `replaceState` can throw on the `file://` null origin — the
  in-memory state drives the app regardless, keeping the console clean on both schemes.
- Deterministic seeded RNG (mulberry32) builds 60 days of daily metrics so 7-day and
  30-day windows, their prior windows, and averages are all reproducible.
- **Consistency the audit will check:** the KPI "Current output" equals the sum of the
  sites table's current-output column (381 MW). Chart totals derive from the same series.
- Date range (7 / 30 days) is **URL-owned** (`?range=`) so it survives refresh and is
  shareable; sort + filter are ephemeral view state. `?fail=1` forces the error state.
- Comparisons spelled out per tile; three of four tiles + the chart re-render on toggle
  (Current output compares "vs same time yesterday", labeled as such — not range-scoped
  by design, and said so).
- Five states per data surface: success · loading (600ms, skeletons matching layout) ·
  empty (search no-match, teaches next action) · error (`?fail=1`, human message + retry)
  · partial (offline site row / degraded). Range re-toggle holds the frame at reduced
  opacity (dataviz "refetch keeps the frame"), not a skeleton flash.

## Micro-problems audit log

Legend: **PASS** = verified good · **FIXED** = defect found and corrected this build ·
**N/A** = not applicable (reason given). "(exec)" = verified by executing/driving the
page in headless Chrome via Playwright; "(review)" = verified by code/render inspection.
Verified over BOTH `http://localhost` and `file://`.

### Pass 1 — Code & console
1. PASS (exec) — zero console errors across success/loading/empty/error/range/drawer runs; favicon is an inline SVG data-URI, so no `/favicon.ico` request.
2. PASS (exec) — zero console warnings captured (console listener logged `warning` too).
3. PASS (exec) — request interception: only the document + `data:` URIs; zero failed/cancelled, zero external requests on both protocols.
4. PASS (exec) — no source maps referenced; single-origin; no mixed content.
5. PASS (exec) — error paths driven (`?fail=1`, retry, rapid sort/filter/range, drawer open/close); `pageerror` bag empty.
6. PASS (review) — grep: no `console.log`/`debugger`/commented-out/dead branches.
7. FIXED (review) — dead CSS removed: `.section`, `.chart-tooltip .tt-meta` (both orphaned); two-direction grep now clean.
8. FIXED (review) — unused code removed: `metaCls` var, `isoDate()` fn, `priorEnergy` var (found by inspection).
9. PASS (review) — z-index on an intentional scale: scrim 55 < drawer 58 < topbar 60 < skip-link 200; no `9999`.
10. PASS (review) — `!important` used only inside `prefers-reduced-motion` and `forced-colors` blocks (standard, documented); nowhere else.
11. PASS (review) — color/space/radius/motion tokenized; the few one-off px are chart geometry, justified by layout.
12. PASS (review) — grep: no TODO/FIXME.
13. PASS (review) — `<title>` = "Meridian — Solar Fleet Operations"; meta description present.
14. PASS (review) — `<html lang="en">`; viewport `width=device-width, initial-scale=1`, no `user-scalable=no`.
15. PASS (review) — inline SVG favicon; two `theme-color` metas via `media` (light `#EAEEF5` / dark `#0B0F17`).
16. N/A — internal ops dashboard, not a public shareable/landable social page; OG/Twitter cards intentionally omitted.
17. PASS (review) — `meta color-scheme` + CSS `color-scheme: light dark` set; native controls follow the scheme.

### Pass 2 — Rendered visual (both schemes; 320 / 768 / 1440 + ~840)
18. PASS (review) — headings short, `text-wrap: balance`; no single-word orphans observed.
19. PASS (review) — real punctuation: curly apostrophe ("Couldn't"), ellipsis ("Search sites…"), em-dash in titles/copy.
20. PASS (review) — system font families expose real 400–700 weights; no faux bold; no synthesized italics.
21. FIXED (review) — sub-11px meaningful text raised to the 11px floor (severity tags 10→11, chart value labels 10.5→11); ALL-CAPS eyebrows/labels tracked. Brand subtitle "SOLAR OPS" kept at 10px as an intentional tracked wordmark accent (the readable name "Meridian" sits directly above it) — flagged.
22. PASS (exec/review) — `tabular-nums` on table numbers, axis ticks, chart data-table; KPI/hero values use proportional figures by dataviz guidance.
23. FIXED (review) — non-breaking spaces between value and unit in table cells (`381&nbsp;MW`); `.kpi-value { white-space: nowrap }` keeps value+unit together.
24. PASS (review) — line-height per tier (h1–h3 1.15, body 1.5, captions tight).
25. PASS (review) — prose measures bounded (`state-msg` 42ch); no body column exceeds ~75ch.
26. FIXED (exec) — the hero "Current output" sparkline overlapped the delta copy; repositioned into the value band + left-fade `mask-image` so decoration never intersects glyphs. Chart value labels sit above bars, not over fills.
27. PASS (exec) — `document.documentElement.scrollWidth === clientWidth` at real emulated 280/320/360/768/1024/1440 (Playwright viewport, not screenshot).
28. FIXED (exec/review) — `overflow-wrap:anywhere` on the empty-state title/msg and `word-break` on the echoed query, so a 60-char no-space search term can't overflow.
29. N/A — client-side hash routing (no in-page scroll-to-anchor); brand/nav trigger view changes, not scroll, so no sticky-header anchor overlap.
30. PASS (review) — `100dvh` used for sidebar/body; no `100vh` mobile trap.
31. PASS (review) — `env(safe-area-inset-*)` on topbar left/right and main bottom padding.
32. FIXED (exec) — `scrollbar-gutter: stable` on `html` prevents short/long-page scrollbar shift; re-verified 320/768/1440 still overflow-free.
33. PASS (exec) — awkward middle checked at 768/840: KPI 2-col, two-col stacks at 980, sidebar rail; no orphan cells or half-collapsed nav.
34. PASS (review) — rem/fluid units + content-based breakpoints reflow (200% ≈ the tested narrow widths, which hold); WCAG reflow respected.
35. PASS (exec) — empty list → empty state (driven); one-item filter driven; longest fixed names ("Northern Plains", "Dune Horizon") fit/wrap cleanly.
36. PASS (review) — nested radii concentric (card 14 / control 9); 1px hairline borders; gridlines `shape-rendering: crispEdges`.
37. PASS (review) — no raster images; SVGs carry viewBox + width/height; chart has fixed height; skeleton reserves layout → no CLS.
38. PASS (review) — flex/grid `gap` throughout; section boundaries inspected across widths, no margin-collapse doubling.
39. PASS (exec) — all five states rendered & screenshot-checked: success, loading (skeleton), empty (search), error (`?fail=1`), partial (Degraded/Offline rows).
40. PASS (exec) — skeleton mirrors final layout (KPI/chart/rows), no shift on content arrival; 600ms simulated load; refetch holds the frame at reduced opacity (no re-skeleton flash).
41. PASS (exec) — dark mode: borders visible, elevation via lightness steps, `scrollbar-color` themed, `color-scheme` set; SVG art re-themes via CSS custom-property stops.
42. PASS (exec) — rendered sweep: `list-style:none` on lists (no stray markers), no placeholder shapes, no doubled content, no unstyled-fallback flash.
43. PASS (exec) — `::selection` styled; focus rings follow radius and are visible in both schemes (chart focus ring + input focus ring screenshotted).
44. PASS (review) — print stylesheet hides chrome, forces black-on-white, `break-inside: avoid` on cards. (Not opened in a physical print dialog — CSS reviewed.)
45. PASS (exec) — `forced-colors: active` context: renders, badges present, zero page errors; forced-colors block adds borders + `forced-color-adjust` on meaningful fills.

### Pass 3 — Interactive & behavioral
46. PASS (exec) — tab order mirrors visual: skip → brand → search → range → nav items → in-view controls.
47. PASS (exec) — `:focus-visible` (branded blue) on every control; SVG chart columns show a focus rect; nothing removes the outline without replacement.
48. PASS (exec) — Escape closes the mobile drawer; focus returns to the menu button (verified at 320/360/768).
49. PASS (exec) — drawer traps Tab, body scroll locked (`overflow:hidden`), backdrop closes.
50. PASS (exec) — skip link is the first tab stop; targets `#main` (`tabindex="-1"`).
51. PASS (exec) — buttons activate via Enter/Space; chart supports Arrow/Home/End roving-tabindex navigation.
52. PASS (exec) — after sort re-render, focus is restored to the clicked sort button.
53. FIXED/flagged (review) — icon button raised to 44×44 (mobile hamburger touch target); nav rows ~44; sort headers are full-cell. A couple of secondary desktop controls (clear ✕ 28px, range pill ~30px) sit below 44 by density choice in this compact tool — flagged, not silently shipped.
54. PASS (review) — chart tooltip is reachable by focus (not hover-only); no hover-only essential content.
55. PASS (review) — `:active` compression on buttons/icon-btn; tap-highlight left to themed defaults.
56. PASS (exec) — range toggle guarded (same-value early-return + `clearTimeout`); rapid clicks don't double-fire; retry clears the pending timer.
57. PASS (review) — no `user-select` hijack; no drag handlers on text.
58. PASS (review) — `overscroll-behavior-x: contain` on the horizontally-scrolling table; drawer scroll contained via body lock.
59. PASS (exec) — filtering is synchronous local (no stale-response race); range reload is timer-guarded.
60. PASS (exec) — navigating between views mid-load clears the pending timer; no orphan spinners / no setState-on-dead-node (single persistent view root).
61. PASS (exec) — every pending state resolves: the load timer always ends in success or error; no infinite spinner.
62. PASS (exec) — `?range=30` and `?fail=1` are URL-owned and reproduce on refresh over http; over `file://` the in-memory state still applies (replaceState guarded).
63. N/A — no shared storage (`localStorage`/`BroadcastChannel`); each tab is independent by design.
64. PASS/flagged (exec) — view change moves focus to the heading (announced) and updates the live-status region; `<title>` stays constant (single-app title) and view changes use `replaceState` (kept out of history intentionally) — documented.
65. PASS (exec) — real `<label for>` on search; table uses `<th scope>`; caption present.
66. N/A — no login/credential/autofill fields (search is `type=search`, not autofilled).
67. PASS (review) — search has `type=search`, `inputmode=search`, `enterkeyhint=search`; form `autocomplete=off`.
68. PASS (review) — native paste works; filter value `.trim()`-folded so leading/trailing space is tolerated.
69. PASS (review) — filtering runs on `input` with no keystroke-level validation that would break IME composition.
70. PASS/N-A (exec) — no validated form fields (nothing to field-focus); the data-load error carries `role="alert"` for assertive announcement + a Retry path.
71. PASS (exec) — search text persists through sort/filter/range; no input loss.
72. PASS (exec) — `0` treated as a value: Elk Ridge renders "0.0 MW" (not blank); a `0` delta reads "flat"; `capPct` guarded with `|| 0`.
73. PASS (exec) — timezone-safe: dates built with `new Date(y,m,d)` local parts (avoids the UTC-parse trap); identical weekday/relative output across America/New_York, Asia/Tokyo, UTC.
74. PASS (review) — relative times carry absolute `datetime` + `title` (full date + clock).
75. PASS (review) — all numbers via `Intl.NumberFormat('en-US')`, consistent across the page.
76. PASS/flagged (review) — counts read correctly for the bounded data ("5 open", "8 sites", "N of 8 match"); no "1 items" bug. Full ICU plural rules not wired (fixed small dataset) — flagged as a scope boundary.
77. N/A — content wraps rather than truncates (bounded names); no `line-clamp`/ellipsis in use, so no hidden-value case.
78. PASS (exec/review) — filter and sort share one accent/case-fold path (`NFD` + `̀–ͯ` strip + lowercase for filter; `localeCompare(sensitivity:'base')` for sort) — symmetric, so José≡Jose in both. (No accented data in the fixed set; the folding path is implemented and hardened to explicit unicode escapes.)
79. PASS (exec) — user input (search) is only compared and echoed via `textContent` (`#empty-q`), never `innerHTML`; all interpolated strings run through `esc()`. Injection string doesn't execute.
80. PASS (exec) — exactly one `<h1>`; heading levels don't skip; `header`/`main`/`nav[aria-label="Primary"]` landmarks unique.
81. PASS (exec) — `aria-sort` updates on the sorted column, `aria-pressed` on range + table toggle, `aria-current` on nav, `aria-expanded` on the menu button — all verified after interaction.
82. PASS (exec) — a single `role="status"` live region announces load/range changes politely; the chatty view-root `aria-live` was removed to avoid spam; errors are `role="alert"`.
83. PASS (review) — icon-only buttons have `aria-label`; decorative SVGs `aria-hidden`+`focusable=false`; chart columns carry descriptive `aria-label`s.
84. PASS (exec) — `prefers-reduced-motion` collapses all transitions (computed 0.001ms) and kills the skeleton shimmer; drawer close path bypasses `transitionend` under reduced motion. Opacity fades retained.
85. FIXED (exec) — every text role measured against its composited ground: muted text darkened/lightened, and light-mode success/warning/danger darkened, so body ≥4.5:1 and small status/badge text clears 4.5:1 on its pill; focus ring ≥3:1 both schemes. (See computed ratios in the build log.)
86. PASS/flagged (review) — hover/press/refetch animate `transform`/`opacity`; the skeleton shimmer animates `background-position` (standard skeleton technique, and disabled under reduced motion) — flagged as the one non-compositor animation.
87. PASS (review) — resize handler throttled via `requestAnimationFrame`; no scroll handler; no forced sync layout in loops.
88. N/A — no raster images (all SVG/CSS); the LCP is text/SVG, not lazy-loaded.
89. N/A — system fonts only; no web-font loading, so no `font-display`/swap-reflow concern.
90. PASS (review) — no intervals; the load `setTimeout` is always cleared; the nav-key listener is add/remove paired; per-render chart listeners live on nodes replaced via `replaceChildren` (GC'd). Single persistent page → no mount/unmount leak.
91. PASS (review) — bounded lists (8 rows, ≤30 chart columns, 5 alerts); no virtualization needed; no giant base64 blobs.
92. PASS (exec) — LCP element (hero KPI/H1) is not lazy; skeleton reserves space so CLS is visually zero on load and on data arrival.
93. PASS (exec) — JS disabled: a designed `<noscript>` notice plus the static shell (brand + 5 nav items) render; data widgets are app-genre and require JS, which the notice explains.
94. PASS (exec) — the 600ms simulated load always shows the skeleton first, in order; nothing double-fires (verified skeleton→content).
95. N/A — no network calls (all data is client-side simulated); there is nothing to fail offline.
96. FIXED (exec) — an element-level overflow probe caught the chart card header overflowing to 310px at 280px; fixed by letting `.card-head` wrap. Re-verified: 280px (folding phones) and 1920px both hold `scrollWidth===clientWidth`; content max-widths hold at 1920, nothing stretches absurdly.
97. N/A/PASS (exec) — zero third-party resources exist to fail (verified: no external requests); the page is fully self-contained.

### Audit summary
- **FIXED: 10** — items 7, 8, 21, 23, 26, 28, 32, 53, 85, 96.
- **N/A: 9** — items 16, 29, 63, 66, 77, 88, 89, 95, 97 (each with a stated reason).
- **PASS: 78** — the remaining items (78 was already implemented and merely hardened; 64/70/76/86 carry a flagged note but pass).
- Total **97 / 97**, each counted once by dominant verdict. Everything marked (exec) was
  driven in a real headless-Chrome context over both `http://` and `file://`; (review)
  items were verified by code/render inspection and are labeled as such. No item was skipped.
