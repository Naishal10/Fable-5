# Motion & Interaction — choreography that explains

Motion is communication: it explains where things came from, what changed, and what's alive. Motion that only decorates is noise; motion that explains is craft.

## Doctrine
- **Every animation answers a question**: where did this come from (enter), where did it go (exit), what changed (transition), what can I touch (affordance), is it working (progress). If an animation answers nothing, delete it.
- **Distance and size dictate duration**: small UI (buttons, toggles) 100–150ms; local elements (cards, dropdowns) 150–250ms; large surfaces (modals, page sections) 250–400ms; full-page/scene 400–600ms max. Nothing in a product UI over 600ms, ever, on the interaction path.
- **Enter vs exit asymmetry**: enters decelerate (ease-out) and get the longer duration; exits accelerate (ease-in) and run ~30% faster — things leave quicker than they arrive.
- **Moves within the screen**: ease-in-out. **Continuous/looping** (spinners): linear.
- **Easing carries brand character**: standard product = cubic-bezier(0.2, 0, 0, 1); luxurious = longer + softer (0.4, 0, 0.2, 1 at 400ms+); playful = overshoot/spring (0.34, 1.56, 0.64, 1 — reserve for consumer/geometric directions); mechanical/industrial = linear or steps(). Pick ONE character per project and tokenize it (`--ease-standard`, `--dur-fast/base/slow`).

## Choreography
- **Stagger, don't dump**: sibling reveals offset 30–60ms each, total sequence capped at ~450ms (cap the count staggering, not just the delay — 20 cards × 50ms is a slideshow). Parent surfaces land before children populate.
- **One thing at a time commands attention**: never two competing animations in one viewport moment; sequence them or cut one.
- **Origin honesty**: dropdowns scale/fade from their trigger (transform-origin at the trigger point); modals rise slightly from below center; toasts slide from their resting edge; deleted items collapse toward the action that killed them.
- **Scroll-triggered reveals**: once per element (no re-triggering on scroll-up), subtle (12–24px translate + fade, 300–450ms), threshold ~15–25% visible, and NEVER on the hero (it must be present at paint). More than ~3 reveal groups per page reads as a theme-park ride.
- **Parallax**: depth layers move ≤8–12% differential; background art only; never on text; kill entirely under reduced-motion.

## The interaction state map (per control)
- **Hover** (pointer devices): one composite move — e.g. lift (translateY −2px) + shadow deepen + 4% surface tint — 150ms; color-only hovers are minimum-viable, not craft.
- **Active/press**: compress (scale 0.97–0.98) or darken, ~80ms — the press must feel physically answered BEFORE the action resolves.
- **Focus-visible**: instant (no transition on the ring — focus must never lag keyboard).
- **Disabled**: no hover response at all (a disabled thing that lifts is lying).
- **Loading**: control locks (no double-fire), label swaps to spinner with width preserved, cursor `progress`; if >2s expected, show progress or narrative text ("Roasting…" beats a bare spinner in-brand).
- **Success micro-confirm**: 200–300ms check/flash on completion of meaningful actions (save, add-to-cart); then return to rest. Skip on high-frequency actions (every keystroke doesn't celebrate).

## Page & view transitions
- Content crossfades beat hard swaps (skeleton → content: 150ms opacity, layout already reserved — zero shift).
- SPA route changes: quick fade/slide (~200ms) with focus moved to the new view's heading and `<title>` updated; View Transitions API where available, with graceful absence.
- Accordion/disclosure: animate height via grid-template-rows (0fr→1fr) or measured max-height; icon rotates in sync; 200–250ms; content fades in AFTER height settles (or together at low amplitude) — content sliding while clipped reads as broken.
- Sticky-chrome transitions (nav gaining blur/shadow on scroll): threshold ~24px, 150ms, and hysteresis so it doesn't flicker at the boundary.

## Ambient & signature motion
- One ambient element per page maximum (drifting particles, breathing glow, slow gradient shift) at whisper amplitude — ambience is felt, not watched; it never plays near dense text.
- The signature element (design-mastery §1) may carry the motion budget's premium: a hero art layer that drifts 2–4px, a clock that ticks, steam that rises. This is where personality lives — spend it there, nowhere else.
- Auto-playing carousels: don't. If forced: pause on hover/focus, real controls, stops after one cycle.

## Reduced motion — a complete second design
Under `prefers-reduced-motion: reduce`:
- KILL: translations, scaling, parallax, ambient loops, auto-scroll/smooth-scroll, staggers, spring theatrics, background video.
- KEEP: opacity fades ≤200ms, color transitions, focus rings, progress indicators (they inform).
- Verify by toggling the preference and USING the page — a media query that exists but leaves half the transforms alive is item 84 of the audit, not compliance.

## Performance rules
- Compositor properties only: `transform` and `opacity`. Animating height/top/box-shadow directly = jank; fake shadow depth with a pre-rendered pseudo-element cross-fading in.
- `will-change` only during the animation's lifecycle (add before, remove after) and on ≤2–3 elements — permanent will-change is a memory tax.
- Test on a 4x CPU throttle: choreography must degrade to "less smooth", never to "out of order".
- requestAnimationFrame for JS-driven motion; never setInterval; always cancelled on unmount.
