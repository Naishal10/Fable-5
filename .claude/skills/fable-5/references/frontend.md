# Frontend Quality Bar

Read alongside SKILL.md and task-protocol.md. If the task also touches a server, read `fullstack.md` too.

## Definition of done
- The change is verified in a real render path (browser, dev server, or the page served and loaded) — not just "it compiles". Before claiming no browser is available, PROBE for one: headless Chrome/Chromium (`--headless --dump-dom`), a Playwright/Puppeteer install already in the repo, `open` on macOS. Only after the probe fails may you fall back — and then the report says "verified by code review only" for the visual claims, explicitly.
- All interactive elements work by keyboard alone; nothing traps focus.
- All five view states (success, loading, empty, error, partial/degraded where applicable) exist and were each triggered at least once.
- Layout holds at 320px, 768px, and 1440px widths; no horizontal page scroll.
- No console errors or warnings introduced.
- Matches the project's existing design system/components — new one-off styles only when nothing exists to reuse.

## Procedure — building or changing UI, step by step

1. **Locate the pattern.** Find the closest existing screen/component to what you're building and read it fully: its state handling, its styling approach, its data fetching, its file layout. Your change should look like it was written by the same person.
2. **Inventory the design system.** List what already exists that you'll need: button/input/modal components, spacing/color tokens, form validation helpers, toast/error surfaces. Write the list; anything NOT on it is what you'll design deliberately.
3. **Decide state ownership before writing JSX/templates** (see Structure & state below). For each piece of state, name its owner. Wrong ownership is the root of most frontend bugs and the most expensive thing to fix later.
4. **Sketch the component tree and its props** — on paper/in a comment, 2 minutes. Each component: what it receives, what it owns, what it emits. If a component needs more than ~6 props or a prop named `data`, the boundaries are wrong; re-cut them.
5. **Build static first**: render the success state with hardcoded data. Get semantics and layout right while iteration is cheap.
6. **Wire state and interactions**: real data flow, handlers, derived values. Verify the success path in the render path NOW, before adding the other states.
7. **Add the remaining states** (loading, empty, error, and partial/degraded where applicable) and trigger EACH one for real — throttle, filter to nothing, force the failure. A state you never rendered is a state that doesn't work.
8. **Accessibility pass** (checklist below), then **responsive pass** (320/768/1440), then **dark-mode pass** if the project has it.
9. **Inner loop throughout**: after each of steps 5–8, look at the actual rendered result. Frontend verification is visual and interactive; long stretches of unrendered edits are how layouts rot.
10. **Self-review loop**: hostile pass over the diff + every checklist section below that applies. Fix, re-render, repeat until a pass is clean (task-protocol.md outer loop).

## Structure & state
- State ownership decision, per piece of state — first match wins:
  1. Comes from the server and is shared/cacheable → server-cache layer (query library) — never copied into local state.
  2. Should survive refresh or be shareable via link (filters, tab, page, selection) → URL.
  3. Belongs to a form in progress → form state (library or local), kept until submit.
  4. Purely visual and local (open/closed, hover) → component state.
  5. Needed by distant components → lift to lowest common owner or a store — reach for global stores LAST, not first.
- Components: one responsibility each; extract when a fragment is reused or a file stops fitting in your head — not preemptively.
- Derive, don't duplicate: anything computable from existing state is computed at render time (memoized if measured-expensive), never stored and synced.
- Effects are a last resort: no effects for derived state or for responding to events. An effect that sets state from props is a bug in disguise. Legit effect uses: subscriptions, imperative DOM/third-party APIs, and genuine external synchronization.
- List keys: stable identity, never array index for reorderable lists.
- Event handlers do work; renders stay pure. Anything async in a handler needs its loading/error handling decided at write time, not later.

## Design quality (anti-generic)
- Typography does the heavy lifting: real hierarchy (size + weight + color), line-height ~1.5 for body text, max line length ~70ch.
- Spacing on a consistent scale (4/8px multiples). Misalignment and inconsistent gaps read as "broken" faster than anything else.
- Use the project's palette; if none exists: neutral grays + ONE accent, semantic colors reserved for status. Body text contrast ≥ 4.5:1.
- Interactive elements have visible hover, focus-visible, active, and disabled states — all four, on everything clickable. Transitions 100–200ms on hover/expand; no animation on data the user must track; respect `prefers-reduced-motion`.
- Empty states teach the next action ("No projects yet — create one"), never just "No data".
- For a NEW interface with no existing system: make deliberate aesthetic choices — a point of view on type, spacing, and color — not framework defaults. Pick the type scale and spacing scale FIRST, then design inside them.
- **A named brand moment is a requirement, not inspiration**: when the brief names a specific visual (a color, a light, a mood — "pink-gold dusk on peaks"), derive the palette literally from those words and, in the rendered-artifact pass, check the render against the brief's own nouns. "Saturated orange sunset" does not satisfy "pink-gold alpenglow" — close-but-generic is the most common way to lose a design brief.
- **Decoration never fights text**: particle fields, patterns, and texture layers must be masked, faded, or excluded behind text blocks — one star glyph inside a headline turns copy into garbage. Check every text container over decorated backgrounds in the rendered pass.

## CSS architecture
- Follow the repo's mechanism (modules, utility classes, CSS-in-JS) — never introduce a second one.
- Tokens (custom properties) for color/spacing/radius; raw hex values sprinkled through components are future dead weight.
- Prefer layout primitives (flex/grid + gap) over margin arithmetic; margins for rhythm between sections, gap for spacing within layouts.
- Specificity flat and low; no `!important` except to override third-party inline styles (comment why).
- Dark mode via tokens redefined under `prefers-color-scheme` (plus the app's manual toggle attribute if one exists) — never per-component color forks.
- Delete CSS you orphan. Grep for the class name before assuming it's still used — and after removing its last use.

## Accessibility (non-optional)
- Semantic HTML first: `button` for actions, `a` for navigation, real `label` for every input, headings in order, lists as lists, tables (with `caption` and `th scope`) for tabular data. ARIA only where semantics can't express it — wrong ARIA is worse than none.
- Full keyboard support: sensible Tab order, Enter/Space activate, Escape closes overlays, arrow keys inside composite widgets (menus, listboxes, tabs).
- Focus management: moving focus into an opened modal/drawer, restoring it on close, trapping it while open. After a re-render that replaces a focused element, restore focus to its successor.
- Images get alt text (empty alt if decorative). Icon-only buttons get aria-label. Async updates that matter get `aria-live="polite"`; errors that block get `role="alert"`.
- Sort/expand/select controls expose state: `aria-sort`, `aria-expanded`, `aria-selected`.
- Never remove focus outlines without a visible replacement.

## The five states
Every data-driven view handles all five; whichever you forget is the one users hit first:
1. **Success** — the designed render with real data (this is a state to verify, not an assumption).
2. **Loading** — skeleton or spinner, appearing only after ~150ms to avoid flash on fast loads.
3. **Empty** — designed, with the next action.
4. **Error** — human message plus a retry path; log the real error, never render raw exceptions.
5. **Partial/degraded** — long lists paginated or virtualized; long text truncated with intent.

## Internationalization awareness
- User-facing strings go through the project's i18n mechanism if one exists — find out during recon; never hardcode copy into a localized codebase.
- Dates, numbers, and currency formatted via `Intl` (or the project's wrapper), never string-assembled.
- Don't build sentences by concatenating translated fragments — word order differs across languages.
- If filter/search and sort use different case/accent folding (e.g. sort treats José = Jose but filter doesn't), unify them or pin and document the asymmetry as a decision.

## Forms
- Validate on blur or submit (not per keystroke before first submit); errors inline next to the field, specific ("Must be at least 8 characters"), never conveyed by color alone.
- Preserve user input through failures. Disable submit while submitting, with a pending indicator. Map server errors back onto fields where possible.
- Client validation is UX; the server re-validates everything (see backend.md).

## Performance
- Measure before optimizing; no speculative memoization. Fix obvious sins on sight: layout reads in loops, unkeyed re-renders of large lists, heavy routes/images not lazy-loaded, un-debounced expensive handlers.
- Images: dimensions set (no layout shift), modern formats, lazy below the fold.
- Debounce expensive input handlers (search-as-you-type: ~200–300ms) and make stale async responses harmless (abort or ignore out-of-order).
- Escape/sanitize anything user-controlled before it reaches the DOM; `innerHTML` with unescaped input is an XSS, full stop.

## Verify (run, don't assume) — the frontend loop exit-check
- **Rendered-artifact pass**: look at the actual rendered page (screenshot or live) hunting rendering defects CSS review can't catch — default list markers showing beside custom numbering (unsuppressed `list-style` on an `ol`), placeholder-looking shapes, orphaned single words in headings, doubled content, unstyled fallbacks. What you styled is not what renders until you've looked.
- **Trust no capture blindly**: headless screenshots at mobile widths can lie — old headless Chrome enforces a minimum window width and crops the image instead of narrowing the viewport. Use real viewport emulation (Puppeteer/Playwright `setViewport`, CDP metrics override) and confirm `scrollWidth === clientWidth` in-page before believing what any screenshot implies about overflow.
- Exercise the changed flow end-to-end in the render path, triggering each of the five states.
- Keyboard-only pass over everything you touched.
- Resize pass at 320/768/1440. Console clean. Dark mode checked if the project supports it.
- Rapid-interaction pass: double-click submit, type fast in filters, navigate away mid-load — no duplicate requests, no state corruption, no errors.
- Any check that fails → fix → rerun ALL of these, not just the failed one.
