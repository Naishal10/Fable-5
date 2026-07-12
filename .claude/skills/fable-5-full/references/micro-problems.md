# The Micro-Problems Audit — nothing small survives

Run before ANY "done" declaration, as three executed passes against the real, served page. Every item: **pass / fixed / N/A (with reason)**. Detection method given where it isn't obvious. This list exists because these are the defects that actually ship — each one has shipped from a strong model before.

## Pass 1 — Code & console (headless/devtools, served over HTTP, never file://)

**Console & network**
1. Zero console errors — including the `/favicon.ico` 404 (file:// hides it; HTTP shows it — inline an SVG data-URI favicon).
2. Zero console warnings (React keys, hydration mismatches, deprecations).
3. Zero failed/cancelled requests in the network panel; zero unintended external requests when self-containment is claimed (verify by request interception, not grep).
4. No source-map 404 noise; no mixed-content warnings.
5. Errors thrown in event handlers and promise rejections are handled — trigger the error paths and watch the console stay clean.

**Code hygiene**
6. No leftover `console.log`/`debugger`/commented-out blocks/dead branches.
7. Dead CSS: grep every class defined ↔ used both directions; orphans deleted.
8. Unused variables/imports/params clean (run the linter/LSP diagnostics, don't eyeball).
9. z-index values from a scale (1/10/100/1000 tiers), no `9999` wars; stacking contexts intentional.
10. No `!important` except documented third-party overrides.
11. Magic numbers extracted to tokens where they repeat; one-off values justified by optics.
12. TODO/FIXME comments resolved or promoted to the report — never left as silent debt.

**Meta & document**
13. `<title>` real and specific; meta description present on pages that can be landed on.
14. `<html lang>` correct; `meta viewport` correct (`width=device-width, initial-scale=1`, no `user-scalable=no`).
15. Favicon present (SVG data-URI acceptable); `theme-color` meta matching the ground color (both schemes via `media` attr).
16. OG/Twitter card tags on shareable pages (title, description, image if any).
17. `color-scheme` meta/CSS set when both modes supported (native controls follow it).

## Pass 2 — Rendered visual (real browser, BOTH color schemes, 320 / 768 / 1440 + one awkward middle ~840)

**Typography micro**
18. No single-word orphans on headlines (`text-wrap: balance`) or awkward rag on key copy (`pretty`).
19. Curly quotes/apostrophes/ellipsis/en-em dashes — grep for `'` `"` `...` in rendered copy.
20. No faux bold/italic (a family without the weight synthesizes badly — check computed font).
21. ALL-CAPS text has letter-spacing; small text isn't below 12px (11px floor for captions/mono).
22. Tabular numbers in any column/timer/price-list context (misaligned digits jump when values change).
23. Units and values don't break across lines (non-breaking space: 2,400 m, €1,240 / person).
24. Line-height correct per size tier (display isn't airy, body isn't cramped).
25. Measure within 45–75ch everywhere body text runs.
26. Text over imagery/gradients/particles remains legible at every breakpoint — and decoration NEVER intersects glyphs (mask decoration behind text containers; one star inside a headline = defect).

**Layout micro**
27. Zero horizontal page scroll at every tested width — verified in-page (`scrollWidth === clientWidth`) with true viewport emulation (old headless `--window-size` lies; never trust a screenshot's implication without the in-page check).
28. Long unbroken strings (URLs, emails, tokens) wrap or truncate (`overflow-wrap`) — test with a 60-char unbroken word.
29. Sticky-header anchor overlap: every anchor target has `scroll-margin-top` ≥ header height — click every nav anchor and look.
30. `100vh` traps on mobile (URL bar) — use `dvh`/`svh` or design around; check hero at mobile.
31. Safe-area insets on fixed bottom/top chrome (`env(safe-area-inset-*)`).
32. Scrollbar-induced layout shift (`scrollbar-gutter: stable` or design tolerance) — compare short vs long page states.
33. The awkward middle (600–900px): no orphaned grid cells, no half-collapsed nav, no 2-then-1 card rows that look broken.
34. Zoom 200%: nothing overlaps, nothing unreachable (WCAG reflow).
35. Content extremes: longest realistic title/name/email in every card/row/nav slot; empty-string and one-item cases in every list/grid.
36. Radii concentric where nested (outer = inner + gap); borders hairline-crisp at 1x and 2x DPR.
37. Images/media have locked aspect boxes (zero CLS as they load); no stretched/squashed rendering.
38. No accidental margin-collapse gaps or double-spacing between adjacent sections (inspect section boundaries at all widths).

**State & theme visual**
39. All five view states rendered and screenshot-checked per data surface (success/loading/empty/error/partial).
40. Skeletons match final layout dimensions (no shift on content arrival); spinners only after ~150ms delay.
41. Dark mode: every border visible, every shadow sensible (elevation via lightness), every image/illustration re-checked (white-boxed logos, invisible line-art), form controls themed (`color-scheme`), scrollbars themed on dark grounds.
42. Rendered-artifact sweep: default list markers beside custom numbering (`list-style: none` verified rendered), placeholder-looking shapes, doubled content, unstyled-fallback flashes, broken-image icons.
43. `::selection` styled (and readable); focus rings follow border-radius and are visible on BOTH schemes.
44. Print (content pages): not broken — chrome hidden, black-on-white, no clipped content (one print-preview look).
45. Forced-colors/High-contrast mode: nothing disappears (borders on transparent-background buttons).

## Pass 3 — Interactive & behavioral (drive it like a hostile user)

**Keyboard & focus**
46. Tab order mirrors visual order; nothing focusable that's invisible; nothing visible-but-skipped.
47. Focus visible on EVERY interactive element (`:focus-visible`, branded); never removed without replacement.
48. Escape closes every overlay (modal, drawer, menu, lightbox); focus returns to the trigger.
49. Focus trapped inside open modals/drawers; body scroll locked behind them.
50. Skip link exists on content-heavy pages, is visible on focus, and actually moves focus (`tabindex="-1"` on target).
51. Enter and Space activate custom controls; arrow keys work inside composite widgets (menus, tabs, listboxes).
52. After any re-render that replaces a focused element, focus is restored to its successor (sort buttons, pagination).

**Pointer & touch**
53. Tap targets ≥44×44px (check icon buttons and inline links in dense UI).
54. Hover-only affordances have a touch path (visible alternative or first-tap-reveals).
55. `:active` states exist (mobile's hover); iOS tap-highlight either themed or intentionally default.
56. Double-click/double-submit on every mutating control: buttons lock while pending (test by rapid-clicking).
57. Text selection isn't hijacked by drag handlers; `user-select` only where justified.
58. Scroll chaining contained in overlays (`overscroll-behavior`).

**Async & data behavior**
59. Rapid-fire interaction (type fast in search, toggle filters quickly): no stale response overwrites newer state (abort/sequence-check) — test by throttling network.
60. Navigate-away mid-request: no errors, no orphan spinners, no setState-on-unmounted warnings.
61. Every pending state ENDS (success/error/timeout) — kill the network mid-flight and watch each spinner resolve to an error state, never an infinite spin.
62. Refresh mid-flow: state that should survive (URL-owned filters, form drafts where promised) survives; state that shouldn't, doesn't leak.
63. Two tabs open: no corruption; storage events handled or documented as unsupported.
64. Back/forward: scroll restoration sane; SPA route changes announce (focus/live region) and update `<title>`.

**Forms micro**
65. Labels are real `<label for>` (click the label text — the input must focus).
66. Autofill: trigger it — `-webkit-autofill` yellow doesn't destroy the theme; autofilled values pass validation.
67. `autocomplete`/`inputmode`/`type` attributes correct per field (email, tel, otp, passwords, names).
68. Paste works everywhere (no paste-blocking); leading/trailing whitespace trimmed or tolerated on validation.
69. IME composition (CJK) not broken by per-keystroke handlers (test: composition events or at minimum no keystroke-level validation).
70. Errors: announced (`aria-describedby` + live region), specific, cleared on fix, and the first errored field receives focus on failed submit.
71. User input NEVER lost: failed submit, validation error, accidental navigation (guard), collapsed accordion — re-open and the draft is there.
72. Zero/empty/false are treated as VALUES where meaningful (a falsy-check that eats `0` is a bug — test with 0 and empty string).

**Content & i18n micro**
73. Dates: timezone-safe (the `new Date('YYYY-MM-DD')` UTC-midnight trap — verify a known date renders identically in a negative-offset TZ, `TZ=America/New_York node ...` or format with explicit `timeZone`).
74. Relative times ("2m ago") have absolute `title`/`datetime`; they update or state staleness.
75. Numbers/currency locale-formatted (`Intl`), consistently across the page.
76. Pluralization: 0/1/2 items all read correctly ("1 items" is a shipped classic).
77. Truncation: long names ellipsize with full value in `title`/tooltip; multi-line clamp where designed (`-webkit-line-clamp`).
78. Unicode: accented/CJK/emoji names render, sort, filter, and count correctly (test "José", "Zoë" through every text path — filter treating José ≠ Jose while sort treats them equal is a defect unless documented).
79. User-generated content escaped at every sink (innerHTML audit); markdown/HTML rendering sanitized.

**A11y semantics (beyond keyboard)**
80. Heading levels never skip; exactly one `<h1>`; landmarks unique or labeled (`nav` × 2 needs `aria-label`s).
81. `aria-expanded`/`aria-current`/`aria-selected`/`aria-sort` present and UPDATING on their widgets (inspect after interaction, not just in source).
82. Live regions: async results announce politely (`role="status"`), errors assertively (`role="alert"`) — and aren't so chatty they spam (debounced counts).
83. Icon-only buttons have `aria-label`; decorative SVGs have `aria-hidden`; informative images have real alt text (the content, not "image").
84. `prefers-reduced-motion`: ALL movement neutralized (transforms, parallax, auto-playing anything, smooth-scroll) — toggle it and watch; opacity fades may stay.
85. Contrast ≥4.5:1 body / ≥3:1 large & UI — measured on the composited result (gradients at worst stop; text-over-image at worst region), including placeholder, disabled, helper, and link-vs-text distinguishability.

**Performance micro**
86. All animation on compositor props only (`transform`/`opacity`) — no layout properties animating (open devtools performance, look for purple).
87. Scroll/resize/input handlers throttled or passive; no forced synchronous layout in loops (read-then-write batching).
88. Images sized (width/height or aspect-ratio), compressed, lazy below the fold; hero image/art NOT lazy.
89. Fonts (when hosted): `font-display: swap`/`optional`, subset, preloaded; fallback stack metric-compatible (or `size-adjust`) so swap doesn't reflow.
90. Listeners/observers/intervals cleaned up on unmount (navigate around, take heap/listener count twice — growing = leak).
91. No unbounded lists rendering thousands of nodes (virtualize past ~200 rows); no giant base64 blobs bloating the document accidentally.
92. LCP element identified and unblocked (no lazy, no low-priority fetch on it); CLS visually zero on load and on data arrival.

**Resilience**
93. JS disabled (content pages): core content and nav readable — progressive enhancement where the archetype demands it.
94. Slow network (throttle to Slow 3G): loading states appear in order, nothing breaks, nothing double-fires.
95. Offline mid-session (if app-genre): a designed failure, not a white screen.
96. Ancient viewport (280px folding phones) and huge (1920+): degrades gracefully — content max-width holds, nothing stretches absurdly.
97. Third-party failure (fonts/analytics blocked): page remains functional and styled (test with request blocking).

## Execution protocol

- Enumerate every number 1–97 in the verify log with its verdict. "Category looked fine" is not a verdict.
- Anything marked **fixed** re-runs its whole category afterward.
- Anything genuinely un-testable in the environment is reported as `N/A: <reason>` in the final report — visible, never silent.
- Time cost is accepted by design. This audit IS the product difference.
