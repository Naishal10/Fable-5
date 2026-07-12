# Design Mastery — the fundamentals, at depth

Read in full for any UI work. This is the knowledge that separates "clean" from "designed."

## 1. Concept & art direction

The process that produces specificity instead of slop:

1. **Extract the brand's one true moment.** Every theme has a physical, sensory anchor — the pink-gold light on peaks, the glow of a screen at 2am, steam off a cup, the crackle of vinyl. Name it. It becomes the palette source, the hero concept, and the signature element.
2. **Write three mood words** (e.g. "hushed, warm, precise") and reject any later choice that contradicts one. Mood words arbitrate every "should this be rounder/brighter/bigger?" debate without taste arguments.
3. **Triangulate references by discipline, not by screenshots**: what would a fashion-magazine art director do with this? A Swiss poster designer? A game UI team? Pick the discipline whose instincts fit the brand, then borrow its RULES (not its pixels).
4. **Derive, never default.** For each token family ask "what does the CONCEPT say?" — the concept "embers at dusk" dictates warm darks (never pure black), ember-gradient accents, and generous night-sky spacing. If a token can't be traced to the concept, it's a default wearing a costume.
5. **The signature element.** Every memorable interface has one ownable move — a gradient-lit SVG ridge, a live roaster-clock, a ticket-notch card, a marginalia column. Design exactly one, execute it in 2–3 places (hero + one echo), and let everything else be quiet support.

Anti-slop checklist (apply before shipping any new look):
- Could this ship for a competitor unchanged? → start over.
- Is the palette "near-black + one saturated accent + gray text"? → that's the default costume; re-derive from the concept.
- Is every corner radius 8px, every shadow `0 1px 3px rgba(0,0,0,.1)`, every font the system default at 16/24? → no decisions were made.
- Does the hero say something only this brand can say, in both words and image? 
- Is there exactly one signature element (not zero, not four)?

## 2. Typography — the 80% of design that is type

**Choosing voices.** Type IS the brand voice. Match genre to concept:
- Editorial serif (Iowan, Palatino, Georgia; hosted: quality serif families) — authority, warmth, heritage, luxury.
- Grotesque sans (system-ui, Inter-likes) — neutrality, product, clarity. The default; needs strong art direction elsewhere to avoid anonymity.
- Geometric sans — optimism, consumer, retro-modern.
- Monospace — terminal, engineering, receipts, timestamps; superb as an ACCENT layer (eyebrows, labels, data, nav) even in non-technical brands.
- Display/slab/condensed — posters, sport, impact; headline-only, never body.

**Pairing rule:** two families maximum (three only when the third is mono-as-accent). Pair by contrast on exactly one axis (serif display + sans body; grotesque display + mono accents). Same-axis pairs (two similar sans) read as a mistake.

**Scale construction.** Pick a ratio by genre and build the whole scale from it — never freehand sizes:
- 1.2 (minor third): dense product UI, dashboards, docs.
- 1.25–1.333: marketing, editorial — the sweet spot for landing pages.
- 1.414–1.618: display-led, poster-like heroes, portfolio.
Anchor body at 16–18px (marketing 17–18, product 14–16). Fluid sizes via `clamp(min, calc(base + vw-slope), max)`; give EVERY step a min and max — unbounded vw type breaks at both extremes.

**Optical details that read as craft:**
- Line-height inversely proportional to size: display 0.95–1.1, headings 1.1–1.25, body 1.5–1.7, captions 1.4.
- Letter-spacing: negative on large display (-0.01 to -0.03em), zero at body, positive on small caps/eyebrows (+0.08 to +0.22em). ALL-CAPS text ALWAYS gets tracking.
- Measure: 45–75ch body (66 ideal), 20–35ch display. Enforce with `max-width` in `ch`.
- `text-wrap: balance` on headlines, `text-wrap: pretty` on body (where supported) — kills widows/orphans, the #1 amateur tell.
- Real punctuation: curly quotes “ ”, apostrophe ’, ellipsis …, en-dash for ranges, em-dash for breaks. Straight quotes in display copy are a slop tell.
- Numbers: `font-variant-numeric: tabular-nums` in tables/timers/prices-in-columns; `oldstyle-nums` in running editorial text.
- Hierarchy needs THREE simultaneous signals (size + weight + color), not size alone. Muted-color small-caps eyebrows above headlines are the cheapest hierarchy win in existence.
- Non-breaking spaces between number and unit (2,400 m), in brand names, before em-dashes where house style demands.

## 3. Color — built, not picked

**Derive from the concept's physical moment.** Sample the imagined scene: alpenglow → rose #e8896f into gold #d9a441 over indigo #1a1626. This produces palettes no picker default ever will.

**Structure (roles, not colors):** background (2–3 elevation steps), surface, text (primary/secondary/disabled), ONE accent family (with hover/active shades), semantic (success/warn/error — reserved, never decorative), line/border. Define as tokens; components consume roles only.

**The 60-30-10 spine:** ~60% quiet ground, ~30% support (surfaces, secondary text), ~10% accent. When a page feels chaotic, the ratio has inverted — mute the support layer, don't add more accent.

**Work in OKLCH mentally** even when authoring hex: perceptual lightness is what contrast and hierarchy actually run on. Two hues at equal OKLCH lightness feel related; a gradient between hues should rotate through nearby hues (rose→coral→gold), never straight-line through gray (the "dead zone" tell — if a gradient midpoint looks muddy, add an intermediate stop).

**Temperature discipline:** pick warm OR cool as the ground and stay there; the accent may cross temperature (warm ember on cool night = the classic premium move) but neutrals must not wander (a warm gray next to a cool gray reads as dirt).

**Dark mode is a second design, not an inversion:**
- Never pure black (#000) grounds — use hue-tinted darks (the concept's hue at ~10–15% lightness).
- Desaturate and LIGHTEN accents (saturated brights vibrate on dark); text drops to ~87% white for body, ~60% secondary.
- Elevation = lightness steps (lighter surface = closer), not shadows; shadows barely read on dark.
- Check every border, every shadow, every image treatment separately — dark mode drift (invisible borders, glowing shadows) is a top-five micro-defect.

**Contrast math is law:** body ≥4.5:1, large text ≥3:1, UI components/focus indicators ≥3:1 — measured against the ACTUAL composited background (gradients: test the worst stop). Placeholder, disabled, and helper text are the classic violators. When a brand accent fails as text, use it as ground with reversed text, or darken a text-only variant of it.

## 4. Space, layout, and rhythm

- **One spacing scale**, geometric-ish (4/8 base: 4 8 12 16 24 32 48 64 96 128), used for EVERYTHING — padding, gaps, margins, section rhythm. Off-scale one-off values are how layouts rot.
- **Density is genre:** marketing breathes (section padding 96–160px desktop, 64–96 mobile); product UI is compact (16–24px gutters); editorial sits between. Uniform density across a landing page is a tell — heroes breathe MORE than feature rows.
- **Layout beyond the centered column:** asymmetry is the cheapest sophistication — 7/5 splits, off-center heroes, text columns that don't center on the page. A 12-col mental grid with content spanning 5–7 and imagery bleeding to the edge beats symmetric centering for editorial energy. Bento grids (mixed-span card mosaics) for feature-dense stories.
- **Whitespace is the luxury signal.** The single fastest premium upgrade to any design is +50% section padding and −20% content per section.
- **Optical > mathematical alignment:** icons sit 1–2px off mathematical center; circles and triangles need overshoot to align with squares; text baselines align, not text boxes. Trust the eye over the inspector.
- **Section rhythm:** alternate tone (light/dark/tinted), density, and layout direction section to section — a page is pacing, like film editing. Two identical-structure sections adjacent = merge or differentiate them.
- **Never let containers do double duty:** page scrolls vertically only; anything wide (tables, code, carousels) scrolls inside its own `overflow-x: auto` container with a visible affordance.

## 5. Depth, light, and texture

- **Pick a light model and obey it globally:** one implied light source (usually top); shadows, gradients, and highlights all agree with it. Mixed light directions read as broken even when nobody can say why.
- **Shadow systems, not shadow instances:** define an elevation ladder (e.g. e1: `0 1px 2px`, e2: `0 4px 12px -2px`, e3: `0 16px 40px -8px`) with COLORED shadows — shadow hue = ground hue, darkened (never gray-black on colored grounds). Two-part shadows (tight key + soft ambient) read most natural.
- **Layering vocabulary — choose per surface, don't stack all three:** border (crisp, technical), background-shift (quiet, editorial), shadow (dimensional, product). 
- **Texture kills flatness:** SVG `feTurbulence` noise at 2–4% opacity over large flat/gradient areas (also kills gradient banding); dot/line grids at 3–6% for technical brands; paper grain for heritage. Texture is felt, not seen — if it's visible as texture, halve it.
- **Glass/blur (`backdrop-filter`)** for floating chrome (navs, palettes): pair with a translucent ground AND a hairline border, always with a solid fallback color.
- **Glow is the night-brand shadow:** radial gradients behind key elements, accent-colored, blurred — but one or two glows per viewport maximum; ambient light, not a light show.

## 6. CSS/SVG art — imagery without assets

When no photography exists (or is banned), art direction still must happen:
- **Layered silhouettes** (mountains, skylines, waves): 2–4 SVG paths, back layers lighter/hazier (atmospheric perspective), front darkest; light the far layer with a gradient for the "lit by the sky" effect.
- **Gradient scenes:** multi-stop, hue-rotating skies; radial suns/moons/glows; `mask-image` fades to blend layers.
- **Star/particle fields:** layered `radial-gradient` dots or tiny box-shadows; 2–3 size tiers; MASK THEM AWAY behind text blocks (decoration never fights copy).
- **Object illustration:** simple geometric SVG (a cup, a peak, a leaf) with gradient fills from the palette, one highlight, one soft ground shadow — flat-with-one-light reads premium; full flat reads clip-art.
- **Composition rules still apply:** rule of thirds, one focal point, foreground/midground/background, edge bleed for energy.
- Reuse gradient defs; drive SVG `stop-color` with CSS custom properties so art re-themes with the palette (light/dark for free).

## 7. Responsive as design, not survival

- Design the 320px composition, don't just prevent overflow: what does the hero look like AS a phone screen? Often a different (stacked, tighter, art-simplified) composition, chosen — not the desktop one crushed.
- Breakpoints where the CONTENT breaks (measure exceeds 75ch, grid rows orphan), not at device numbers; expect 3–5.
- Test the awkward middle (600–900px) — the forgotten zone where 3-col grids become 1+2 orphans and navs half-collapse.
- Fluid type + fluid space (clamp on both) removes most breakpoint cliffs.
- Touch: 44px minimum targets, hover-revealed content has a touch path, `:active` states matter more than hover on mobile.

## 8. The craft pass (run before the micro-audit)

Zoom out (literally — 50% zoom): does the page read as ONE designed object? Squint test: does hierarchy survive blur? Zoom in at 200%: are hairlines crisp, are radii concentric (outer = inner + gap), do focus rings follow shapes? Read every word: does copy voice match visual voice? Tab through everything: does focus order tell the same story as the layout?
