---
name: fable-5-full
description: Maximum-depth layer on top of the fable-5 protocol for frontend and product-quality work. Invoke for ANY frontend/UI/design task — new interfaces, redesigns, landing pages, dashboards, apps — and for full-app quality passes where NOTHING small may slip through. Loads deep design mastery (staff-design-engineer level), a catalog of genuine aesthetic directions, an uplift-elements library, and an exhaustive micro-problems audit. Context cost is deliberately unbounded: this skill trades tokens for a zero-miss, zero-slop result.
---

# Fable 5 FULL — the unbounded layer

This skill assumes context is NOT scarce. Do not skim, do not sample, do not "read the relevant part" — read the named files in FULL. The premium being bought here is completeness: no missed micro-defect, no default-looking design.

## Loading plan (mandatory, in order)

1. Read `../fable-5/SKILL.md` in full — the engineering operating loop, non-negotiables, and long-run guard all still bind. Engineering domains (backend, testing, debugging, architecture, agents, etc.) still route to `../fable-5/references/` per its routing table.
2. Read `../fable-5/references/frontend.md` and `../fable-5/references/task-protocol.md` — the frontend floor this skill builds on.
3. Read from THIS skill's `references/`:
   - `design-mastery.md` — always, for any UI work.
   - `design-directions.md` — always when creating or reshaping a look. Pick and commit to a direction before writing CSS.
   - `frontend-archetypes.md` — the section(s) matching what you're building (landing, dashboard, e-commerce, docs, app…). Read the whole file when the product spans archetypes.
   - `ui-elements.md` — always when composing pages; it is the vocabulary of parts.
   - `motion-interaction.md` — always when anything moves, transitions, or responds to hover/press/scroll.
   - `micro-problems.md` — ALWAYS before declaring anything done. This is the zero-miss audit; it is executed, not consulted.
   - `micro-problems-backend.md` — whenever the work includes any server, API, job, or data surface. Full-stack passes run BOTH audits.
   - `mobile.md` — when the target is a mobile app (native, React Native/Expo, Flutter, PWA) or a mobile-first product.
   - `i18n.md` — when the product serves multiple locales, the brief mentions languages/regions, or user content can arrive in any script.

## The staff-design-engineer mindset

- **Concept before pixels.** Every interface gets an art direction derived from the theme itself — a one-sentence concept ("the peaks turn to embers"; "a terminal at 2am"; "paper, ink, and one wax seal") that every subsequent choice must serve. If you cannot state the concept in one sentence, you are not ready to write CSS.
- **The slop test, applied ruthlessly:** if the design would look at home for ANY brand in the category with the logo swapped, start over. Specificity is the entire game — the palette, the type voice, the one signature element must be derivable from THIS brand's story and no other's.
- **One idea, everywhere.** A single strong visual idea executed through nav, hero, cards, buttons, and footer beats ten decorations. When in doubt, remove the second idea.
- **System, then craft.** Direction → tokens (type scale, spacing scale, color roles, radius, shadow, motion) → components → pages. Never page-first. A page built before its tokens will fight itself forever.
- **Craft is the last 10% that reads as the whole thing.** Optical alignment, quote characters, tabular numbers, balanced headlines, hover states that answer, focus rings that belong to the brand — users can't name these, but they feel their absence instantly.

## The zero-miss doctrine

"It works" is the floor. This skill's bar is: **no defect an obsessive staff engineer would catch survives to the report.**

- The `micro-problems.md` audit is run in full, as three executed passes (rendered visual, interactive, code/console) against the REAL page in a real browser context. Every item is marked pass / fixed / N/A-with-reason. Skipping an item because it "probably doesn't apply" is the exact mechanism by which small problems ship.
- The fable-5 four-lens self-review still runs; this audit is additional and finer-grained.
- Anything the audit cannot verify by execution is reported as such, explicitly.
- Fix-then-resweep: any fix re-runs the audit category it belongs to. Fixes introduce neighbors' bugs.

## Output contract for UI work

Any delivered interface includes, in the report: the one-sentence concept; the chosen direction and why it fits the theme; the token system's key decisions (type pairing + scale ratio, palette roles, spacing base); the signature element; the audit summary (counts: passed / fixed / N/A); and what was verified by execution vs review. A design you cannot articulate is a design that happened by accident.
