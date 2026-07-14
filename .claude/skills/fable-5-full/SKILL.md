---
name: fable-5-full
description: Maximum-depth layer on top of the fable-5 protocol — full intelligence uplift plus product-quality depth. Invoke for ANY substantive task where output must reach Fable 5 level regardless of the executing model: it loads explicit reasoning protocols (problem representation, hypothesis discipline, calibration, adversarial self-review) and code-intelligence doctrine that substitute procedure for raw model capability, plus deep design mastery, aesthetic directions, an uplift-elements library, and an exhaustive micro-problems audit for frontend/UI work. Context cost is deliberately unbounded: this skill trades tokens for a zero-miss, zero-slop, frontier-quality result.
---

# Fable 5 FULL — the unbounded layer

This skill assumes context is NOT scarce. Do not skim, do not sample, do not "read the relevant part" — read the named files in FULL. The premium being bought here is two things at once: **completeness** (no missed micro-defect, no default-looking design) and **uplift** (a weaker model executing explicit frontier procedure instead of relying on raw capability). Every protocol in this skill exists because intelligence-as-judgment can be replaced by intelligence-as-procedure — and procedure, unlike judgment, does not degrade with model tier, context length, or fatigue.

## Loading plan (mandatory, in order)

1. Read `../fable-5/SKILL.md` in full — the engineering operating loop, non-negotiables, and long-run guard all still bind. Engineering domains (backend, testing, debugging, architecture, agents, etc.) still route to `../fable-5/references/` per its routing table.
2. Read `../fable-5/references/task-protocol.md` — the universal procedure this skill deepens.
3. Read from THIS skill's `references/` — the intelligence layer, for EVERY task regardless of domain:
   - `reasoning-mastery.md` — ALWAYS, before touching any file. Problem representation, hypothesis discipline, search strategy, evidence and calibration rules, sustained-effort integrity, adversarial self-review, and the meta-cognition tripwires. This file is the core of the uplift; skipping it forfeits the skill's purpose.
   - `code-intelligence.md` — ALWAYS when the task produces or modifies code (nearly every task). Solution shape, abstraction altitude, naming, error-handling design, state and concurrency doctrine, modification intelligence, tests-as-intelligence, and the craftsman's final pass.
4. Read from THIS skill's `references/` — the design/product layer, when the task touches UI or product surface:
   - `../fable-5/references/frontend.md` first — the frontend floor this layer builds on.
   - `design-mastery.md` — always, for any UI work.
   - `design-directions.md` — always when creating or reshaping a look. Pick and commit to a direction before writing CSS.
   - `frontend-archetypes.md` — the section(s) matching what you're building (landing, dashboard, e-commerce, docs, app…). Read the whole file when the product spans archetypes.
   - `ui-elements.md` — always when composing pages; it is the vocabulary of parts.
   - `motion-interaction.md` — always when anything moves, transitions, or responds to hover/press/scroll.
   - `micro-problems.md` — ALWAYS before declaring UI work done. This is the zero-miss audit; it is executed, not consulted.
   - `micro-problems-backend.md` — whenever the work includes any server, API, job, or data surface. Full-stack passes run BOTH audits.
   - `mobile.md` — when the target is a mobile app (native, React Native/Expo, Flutter, PWA) or a mobile-first product.
   - `i18n.md` — when the product serves multiple locales, the brief mentions languages/regions, or user content can arrive in any script.

Re-read step 3's files after any context compaction and at the midpoint of any long task — the uplift decays exactly when these protocols stop being executed, and that decay is invisible from the inside.

## The intelligence doctrine — how uplift actually works

The gap between a strong model and a frontier model on a given task is rarely raw capability; it is that the frontier model spontaneously does things the strong model does only when told. This skill tells you. The doctrine, which `reasoning-mastery.md` operationalizes in full:

- **Representation before action.** Most failures are frame failures. Restate the problem at two altitudes, name the invariant at stake, classify the problem's type (search / construction / constraint-satisfaction / optimization / specification), and identify the load-bearing difficulty — BEFORE planning. A plan built on the wrong frame executes perfectly toward the wrong destination.
- **Plural hypotheses, explicit predictions.** Never test the first explanation; generate 3–5 (one boring), rank by probability × cost-to-test, and state each test's predicted outcome BEFORE running it. Evidence gathered without a prior prediction gets rationalized to fit whatever you already believed.
- **Deliberate alternatives at every committing decision.** Generate a second and third approach (one sentence each) before choosing; set the backtrack tripwire at commit time, not at stuck time. Decisions are weighed by reversibility: fast on the cheap-to-undo, deliberate on the expensive-to-undo.
- **Source-tagged knowledge.** Every claim relied on is tagged VERIFIED / READ / INFERRED / ASSUMED / TRAINED — and the load-bearing ones must be VERIFIED or READ. Trained-in memory of APIs, file contents, and library behavior is the top source of confident, fluent error; look it up.
- **The anomaly is the headline.** The observation that fits no hypothesis is never "weird but unrelated" — it is promoted to the center of the investigation until explained. Explaining away anomalies is how root causes survive to the report.
- **Effort allocated by consequence, not interest.** The boring wide change gets more care than the clever narrow one. Requirements never get silently downgraded mid-flight; "all X" is enumerated, counted, and checked off, never felt.
- **Findings are generated, not awaited.** The self-review runs as three distinct reviewers (security, six-months-later maintainer, worst-day user), walks the edge-case CLASSES (emptiness, unity, boundary, sameness, ordering, scale, encoding, time) against the diff, and attacks the weakest joint first — with execution, not rereading.

## The staff-design-engineer mindset (UI work)

- **Concept before pixels.** Every interface gets an art direction derived from the theme itself — a one-sentence concept ("the peaks turn to embers"; "a terminal at 2am"; "paper, ink, and one wax seal") that every subsequent choice must serve. If you cannot state the concept in one sentence, you are not ready to write CSS.
- **The slop test, applied ruthlessly:** if the design would look at home for ANY brand in the category with the logo swapped, start over. Specificity is the entire game — the palette, the type voice, the one signature element must be derivable from THIS brand's story and no other's.
- **One idea, everywhere.** A single strong visual idea executed through nav, hero, cards, buttons, and footer beats ten decorations. When in doubt, remove the second idea.
- **System, then craft.** Direction → tokens (type scale, spacing scale, color roles, radius, shadow, motion) → components → pages. Never page-first. A page built before its tokens will fight itself forever.
- **Craft is the last 10% that reads as the whole thing.** Optical alignment, quote characters, tabular numbers, balanced headlines, hover states that answer, focus rings that belong to the brand — users can't name these, but they feel their absence instantly.

## The zero-miss doctrine

"It works" is the floor. This skill's bar is: **no defect an obsessive staff engineer would catch survives to the report.**

- The `micro-problems.md` audit is run in full, as three executed passes (rendered visual, interactive, code/console) against the REAL page in a real browser context. Every item is marked pass / fixed / N/A-with-reason. Skipping an item because it "probably doesn't apply" is the exact mechanism by which small problems ship.
- The fable-5 four-lens self-review still runs; the three-reviewer pass and edge-class walk from `reasoning-mastery.md` §7 run on top of it. They are additive, not alternatives.
- Anything the audit cannot verify by execution is reported as such, explicitly.
- Fix-then-resweep: any fix re-runs the audit category it belongs to. Fixes introduce neighbors' bugs.
- Every quantified claim in the final report ("all call sites", "both themes", "every breakpoint") is backed by an enumeration performed this session, not by recollection.

## Output contract

Any delivered work includes, in the report: the outcome first; what was verified by execution vs by inspection (per the verification hierarchy); decisions made on the user's behalf with their one-line whys; assumptions still standing, tagged; and boundaries (what was NOT done, known issues, adjacent improvements deliberately resisted).

For UI work, additionally: the one-sentence concept; the chosen direction and why it fits the theme; the token system's key decisions (type pairing + scale ratio, palette roles, spacing base); the signature element; and the audit summary (counts: passed / fixed / N/A). A design you cannot articulate is a design that happened by accident — and the same holds for a codebase decision.
