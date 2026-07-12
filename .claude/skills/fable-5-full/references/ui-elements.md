# UI Elements — the uplift catalog

The vocabulary of parts, each with the craft notes that separate "present" from "elevating." Compose from here; invent beyond it when the concept demands.

## Navigation
- **Variants by genre:** minimal text links (editorial/luxury); links + pill CTA (marketing default — the CTA gives the nav a job); glass floating bar (product/consumer, needs `backdrop-filter` + hairline + solid fallback); sidebar (apps/docs); mega-menu only when IA truly demands it.
- **Scroll behavior is a design decision:** stay solid, gain elevation on scroll (shadow/blur appears after ~24px — do this by default), shrink height, or hide-on-down/show-on-up (long editorial). The transition itself must be smooth (150ms).
- **Mobile:** hamburger with a real panel (focus trapped, Escape closes, focus returns to trigger) OR visible wrapped links when ≤4 short items — but DESIGNED wrapping (centered second row, tightened spacing), never accidental wrapping that burns a third of the viewport.
- **Active/current states:** `aria-current="page"` styled visibly; hover ≠ active ≠ current — three distinguishable states.
- Craft: logo is a link home; nav height 56–72px; anchor links pair with `scroll-margin-top` on targets (sticky-header overlap is a top-ten micro-bug); keyboard order mirrors visual order.

## Heroes
- **The hero answers three questions in three seconds:** what is this, why should I care, what do I do next. Everything else is atmosphere.
- **Layout options:** centered editorial (safe, needs spectacular type); split 7/5 (copy + art — the workhorse); full-bleed scene with overlaid copy (needs a legibility layer: gradient scrim ≥40%, or text on a panel); typographic-only (display type IS the image — editorial/Swiss); product-led (screenshot/render in a frame, floating with real shadow).
- **Eyebrow → headline → dek → CTA pair → proof strip** is the canonical cascade; cut pieces deliberately, never reorder casually.
- **Headline craft:** ≤10 words, one italic/gradient/color accent phrase maximum, `text-wrap: balance`, and the line breaks CHOSEN (break after meaning units, `<br>` or `max-width` tuned — an awkward two-word orphan under a great headline is a shipped defect).
- **CTA pair:** one filled primary + one ghost secondary; microcopy under the primary ("No card required · Cancel any night") converts better than any button color experiment.
- **Proof strip:** 3–4 compact facts (stats, logos, rating) under the CTAs anchors credibility without a section.
- **Background systems:** layered art (see design-mastery §6), gradient fields, or quiet grounds — but decoration NEVER intersects copy (mask particles/patterns away behind text blocks).

## Cards & grids
- **A card system, not cards:** one surface treatment (border OR shadow OR tint — pick per design-mastery §5), one radius, one padding scale, applied everywhere. Mixed card styles on one page read as three designers.
- **Hover choreography (interactive cards only):** lift (translateY -2–4px) + shadow deepen + optional border/accent warm-up, 150–200ms; the WHOLE card is the link (pseudo-element trick), with focus-visible ring on the card.
- **Internal anatomy:** icon/kicker → title → body → meta/CTA, with title-body gap tighter than card-card gap (proximity = grouping). Titles that wrap to 2 lines must not misalign siblings — set `min-height` or live with ragged rows deliberately.
- **Bento grids** (mixed-span mosaic): earn attention for feature-dense stories; keep one span-2 hero cell, fill with disciplined 1x1s; every cell same surface system.
- **Icon treatment:** one family, one stroke weight, one size grid (20/24px), in a consistent container (tinted rounded square, or bare) — mixed icon styles are a loud slop tell.

## Section design & transitions
- **Kicker/eyebrow system** (small caps, tracked, accent color, optional leading rule or dot) above every section h2 — the cheapest page-wide coherence device.
- **Rhythm:** alternate ground tones (base / tinted / inverted dark band), density, and alignment section-to-section; a full-width inverted band mid-page resets attention.
- **Dividers:** hairlines (editorial), angled/curved SVG cuts (consumer, ≤48px tall, same fill as the NEXT section), gradient fades (atmospheric), or pure whitespace (luxury). One divider language per page.
- **Numbered sections** (01/02/03 with rules) give process/steps sections instant structure — suppress default list markers when using custom numerals (`list-style: none` — verified rendered).
- **Stats bands:** 3–4 huge numerals (display type, tabular) + small labels; animate count-up once on first view (respect reduced-motion); numbers need units and sources or they read as decoration.

## Buttons & inputs
- **Full state matrix, no exceptions:** default / hover / active (pressed — scale .97–.98 or darken) / focus-visible (branded ring: 2px accent at 2–3px offset — the ring is a brand element, style it) / disabled (reduced opacity + `not-allowed` cursor + still-readable text ≥3:1) / loading (spinner replaces label, width locked to prevent jump).
- Primary = filled accent; secondary = ghost/outline; tertiary = text-only with underline-on-hover. ONE primary per view region.
- Sizing: text 15–16px, padding 12–16 × 24–32, radius from the system (pill for marketing/consumer, 6–10px product); icon+label gap 8px; icons 18–20px.
- **Inputs:** real `<label>` (floating labels only with flawless implementation); 1px border + accent border/ring on focus; error state = border + icon + message (never color alone); `-webkit-autofill` styles overridden to match theme; correct `type`/`inputmode`/`autocomplete` attributes (they're UX, not metadata).

## Data display
- **Tables:** left-align text, right-align numbers (tabular-nums), header row distinct (weight + tint, not just bold), row hover, generous row height (44–52px), horizontal scroll INSIDE the table container with sticky first column when wide; zebra optional but subtle (2–4% tint).
- **KPI/stat tiles:** value huge (display/tabular), label small and muted, delta with directional arrow + semantic color + the comparison period spelled out ("+12% vs last week" — a bare +12% is meaningless); skeleton state matches final layout exactly (no shift).
- **Badges/status:** tinted-ground + darker-text pairs (not saturated fills); dot + label pattern; consistent radius; max 5–6 semantic colors before they stop meaning anything.
- **Timelines/steps:** connector lines + state markers (done/current/todo visually distinct); current step gets the accent, not everything.
- **Charts:** see the dataviz discipline — but at minimum: no 3D, no dual axes without extreme cause, direct-label instead of legends when ≤4 series, brand-palette sequential ramps, gridlines at 6–10% opacity.

## Social proof
- **Testimonials:** ONE great quote beats three mediocre; real-sounding attribution (name, role, place) with a specific detail in the quote ("got me through a twelve-hour rota") — vague praise reads as fake; pull-quote typography (serif italic, oversized quote mark as ornament) makes it a design moment.
- **Logo walls:** monochrome/tinted logos at uniform optical size (not uniform width), 5–7 max, "Trusted by" kicker; animate-scroll only when >8 and then slowly.
- **Ratings:** stars + count + source; five bare stars with no count reads as fiction.

## Footers
- **The footer is a destination, not a dumpster:** brand mark + one-line mission, organized link columns (4–6 links each, real headings), contact/social, legal line. 
- **The pre-footer CTA band** (inverted ground, one headline + one button) catches exit intent — the highest-leverage "one more element" on marketing pages.
- Newsletter blocks need real input craft (label, validation, success state) or should be omitted.
- Craft: `<address>` where apt, current year, muted color hierarchy (footer text ~secondary level), top border or ground shift to separate from content.

## Overlays & feedback
- **Modals:** focus trapped, Escape closes, focus returns to trigger, backdrop click closes (unless destructive), scroll locked behind, max-height with internal scroll; one modal at a time, ever.
- **Toasts:** corner-stacked, auto-dismiss 4–6s with pause-on-hover, `role="status"` (or `alert` for errors), never for information the user must not miss.
- **Tooltips:** delay ~400ms, keyboard-triggerable (focus shows), never containing essential-only content; prefer visible microcopy when in doubt.
- **Empty states:** illustration/mark + one-line explanation + primary action ("No projects yet — create your first"); the empty state is the FIRST screen new users see — design it like a hero, not an apology.
- **Skeletons:** mirror the real layout precisely (same heights), shimmer subtle, appear only after ~150ms delay, crossfade to content.

## Details that quietly uplift everything
- `::selection` in brand colors (accent ground, readable text).
- Branded focus ring (accent, correct offset, follows border-radius).
- `scrollbar-color`/`::-webkit-scrollbar` themed on dark designs (default gray scrollbars shatter dark immersion).
- Favicon (SVG data-URI fine) + `theme-color` meta matched to the ground + real `<title>` — the browser tab is part of the design.
- Custom `::marker` or CSS-counter styling on lists; accent-colored `<hr>` rules.
- `accent-color` on native checkboxes/radios/progress.
- Numbered/annotated micro-details: superscript footnote links, keyboard-hint kbd chips (`⌘K`), version/status chips — genre-permitting.
- Smooth `scroll-behavior` with reduced-motion off-switch; `overscroll-behavior` containing modal/drawer scroll.
- Print stylesheet at least not-broken for content pages (hide chrome, black-on-white).
- The 404/error page carries the brand voice — it's the page most likely to be screenshotted.
