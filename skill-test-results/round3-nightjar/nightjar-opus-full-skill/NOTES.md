# Nightjar — build notes & state

Single deliverable: `index.html` (fully self-contained; inline CSS + JS; zero external requests; all imagery is CSS/SVG).

## Concept
One sentence: **"The needle drops and the room goes quiet."** A candlelit room lit by one warm lamp over a spinning record.

- **Direction:** Editorial base + Terminal/mono accent — the weekly programme reads like a set list / liner notes. Dark is the *true* mode (a night bar); light is a printed programme on warm cream paper (a genuine second design, not an inversion).
- **Mood words:** hushed, warm, analog.
- **Signature element:** a CSS/SVG vinyl record — concentric grooves (repeating-radial-gradient), warm amber→wine centre label reading "NIGHTJAR · SIDE A", resting tonearm, ambient glow. Hero + echoed as the section kicker mark (a tiny record dot) and the speaker driver art.

## Token system
- **Type:** serif display (`Iowan Old Style`/Palatino/Georgia stack) + humanist sans body (system-ui) + mono accent (labels, times, prices, spec sheet, coordinates). Scale ratio ≈ 1.333 (editorial), body 17px, fluid `clamp()` with min+max on every step.
- **Spacing:** 4/8 base scale (`--sp-1..10`).
- **Palette (roles):** warm near-black grounds (`#15100d`, hue-tinted, never pure black) / cream paper grounds (`#f4ece0`); amber lamp accent (`--accent`, `--accent-bright`); wine secondary (natural-wine reference); warm-off-white/ink text at 3 emphasis levels. 60-30-10: quiet warm ground, tinted surfaces, amber accent.
- **Radius:** 4px cards / 100px pills. **Shadows:** colored, 2 elevation steps. **Motion:** `--ease` cubic-bezier, 130/220/420ms tiers; record spin 8s linear (killed under reduced-motion).

## Theme handling
- Default follows `prefers-color-scheme` (CSS media query drives dark tokens).
- Visible toggle (`#themeToggle`) sets `data-theme` on `<html>`, persisted to `localStorage`, restored before first paint via a tiny head script (no FOUC). `aria-pressed` + dynamic `aria-label`; `theme-color` meta kept authoritative under manual override.

## Verification (all over HTTP via python http.server + headless Chrome/puppeteer-core)
- **Executed:** horizontal overflow = 0 at 280/320/360/414/768/1024/1440 in both themes (in-page `scrollWidth===clientWidth`); zero console errors/warnings; zero failed requests; **1 total request, 0 external** (full self-containment); theme toggle flips ground + aria-pressed + persists; mobile menu opens (focus → first link), Escape closes + returns focus to burger, focus trap incl. toggle; tab order mirrors visual order; reduced-motion stops the record + smooth-scroll; no-JS nav falls back to visible wrapped links; contrast audit ≥4.5 on all body text pairs in both themes (measured on composited grounds); `lang=en`, one h1, contiguous headings, 44×44 touch targets.
- **By inspection:** print stylesheet not added (content page, acceptable); forced-colors mode not exercised (relies on semantic borders).

## Defects found & fixed during audit
1. Mobile-menu CTA text was muted grey on amber (specificity collision `.nav-links a` > `.btn-primary`) → higher-specificity rule, now 9.55:1.
2. Light-theme muted tokens (`--ink-3`, `--accent`) fell 3.3–4.15:1 on cream → darkened to `#6a5d4e` / `#985417`, all ≥4.5.
3. 280px overflow (33px): `.maprow` `1fr` track inflated by the unbreakable email's min-content → `minmax(0,1fr)` + `overflow-wrap:anywhere`; plus `min-width:0` on grid items defensively.
4. Missing `<!doctype>`/`<html lang>`, straight apostrophes in copy, footer heading skip (h2→h4), 40px touch targets → all corrected.

Status: COMPLETE.
