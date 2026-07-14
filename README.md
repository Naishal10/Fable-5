# Fable 5 Skill — Build & Benchmark

This repo contains **`fable-5`**, a Claude Code skill that encodes a frontier-model operating protocol so that any model (Opus 4.8, Haiku 4.5, …) produces Fable 5-level output — and holds that level during long runs. It also contains the benchmark used to test the **final** version of the skill: an identical brief run three ways, audited by execution and scored by a blind design panel.

---

## The skill

Location: [.claude/skills/fable-5/](.claude/skills/fable-5/) — auto-discovered by Claude Code in this project. Copy the folder to `~/.claude/skills/` to use it globally.

**Architecture — progressive disclosure.** A compact core ([SKILL.md](.claude/skills/fable-5/SKILL.md), ~2.5k tokens, always loaded) routes to detailed domain references (~1–2.5k tokens each) that load **only when the task matches**, so a typical task costs ~5–7k tokens of guidance while the full playbook is ~22k across 14 files.

| File | Covers |
|---|---|
| [SKILL.md](.claude/skills/fable-5/SKILL.md) | Intake & classification, the 7-stage operating loop, inner/outer iteration loops, four-lens self-review, non-negotiables, routing table, long-run guard |
| [task-protocol.md](.claude/skills/fable-5/references/task-protocol.md) | Universal procedure: intake slots, de-vaguing, risk-first decomposition, 3-strike rule, verification hierarchy, stuck protocol, report template |
| [frontend.md](.claude/skills/fable-5/references/frontend.md) | UI build procedure, state ownership, five view states, a11y, anti-generic design, brand-moment fidelity, CSS architecture, rendered-artifact verification |
| [backend.md](.claude/skills/fable-5/references/backend.md) | Endpoint procedure, error envelopes & status semantics, trust boundaries, authz, idempotency, migrations, observability |
| [architecture.md](.claude/skills/fable-5/references/architecture.md) | Requirements-first process, envelope math, simplicity razor, failure-mode analysis, data lineage, state lifecycles, doc format |
| [fullstack.md](.claude/skills/fable-5/references/fullstack.md) | Vertical slices, contract-first, the seam's classic failure modes |
| [debugging.md](.claude/skills/fable-5/references/debugging.md) | Reproduce-first loop, hypothesis bisection, escalation protocol, root-cause discipline |
| [refactoring.md](.claude/skills/fable-5/references/refactoring.md) | Behavior pinning, characterization tests, mechanical-vs-semantic separation, expand→migrate→contract |
| [performance.md](.claude/skills/fable-5/references/performance.md) | Measure-first protocol, profiling, win hierarchy, benchmark honesty, regression guards |
| [testing.md](.claude/skills/fable-5/references/testing.md) | Paired boundary assertions, adversarial test data, mutation pass, dual-outcome ban, determinism |
| [agents.md](.claude/skills/fable-5/references/agents.md) | Subagent orchestration: prompt anatomy, fan-out patterns, trust-but-verify, synthesis |
| [long-run.md](.claude/skills/fable-5/references/long-run.md) | NOTES.md state file, checkpoint rhythm, compaction recovery, `/goal` integration, decay countermeasures |
| [devops-data.md](.claude/skills/fable-5/references/devops-data.md) | Dependency upgrades, shell safety, CI/CD, IaC, pipelines/backfills |
| [review-writing.md](.claude/skills/fable-5/references/review-writing.md) | Code-review procedure, git/PR hygiene, technical writing |

**Long-run & `/goal`:** the skill mandates a `NOTES.md` state file with the ask verbatim, a verify log, and checkpoint re-grounding every ~10 tool calls; a declared `/goal` becomes the drift-anchor every checkpoint and the final report are measured against. After context compaction the protocol is STOP → re-read skill + state file → re-ground via diff → reconcile.

---

## fable-5-full — the unbounded layer

Location: [.claude/skills/fable-5-full/](.claude/skills/fable-5-full/). A maximum-depth skill that sits ON TOP of fable-5, with context cost deliberately unbounded (~30k+ tokens fully loaded): it trades tokens for a zero-miss, zero-slop, frontier-quality result. As of July 2026 it carries two layers: an **intelligence layer** loaded for EVERY task (explicit reasoning and code-judgment protocols that substitute procedure for raw model capability, so a weaker model executes what a frontier model does spontaneously), and the original **design/product layer** for UI work. Everything in fable-5 still binds; this layer adds:

| File | What it adds |
|---|---|
| [SKILL.md](.claude/skills/fable-5-full/SKILL.md) | The intelligence doctrine (representation before action, plural hypotheses with stated predictions, source-tagged knowledge, the anomaly as headline), the staff-design-engineer mindset (concept before pixels, the slop test, one-idea-everywhere, system-then-craft), the zero-miss doctrine, and an output contract that forces the design and the decisions to be articulable |
| [reasoning-mastery.md](.claude/skills/fable-5-full/references/reasoning-mastery.md) | **The core of the uplift, loaded for every task:** problem representation (two-altitude restatement, invariant naming, problem-type classification, representation-shift moves), hypothesis discipline (3–5 hypotheses before any test, predictions stated before running, refutation over confirmation, the evidence ledger), search strategy (explore-vs-commit, backtrack tripwires set at commit time, the 5-rung escalation ladder), reading & evidence (the trust ladder, prediction as the test of understanding), calibration (VERIFIED/READ/INFERRED/ASSUMED/TRAINED claim tagging, confabulation checkpoints), sustained-effort integrity (verbatim ask re-reads, counted completeness, the 90% trap), adversarial self-review (three reviewer personas, edge-case classes), and a meta-cognition tripwire table mapping felt states to mandatory responses |
| [code-intelligence.md](.claude/skills/fable-5-full/references/code-intelligence.md) | Frontier code judgment, loaded whenever code is written: contract-first solution shape, data-structure-before-algorithm, illegal states made unrepresentable, complexity on real N, pure-core/effectful-shell; abstraction altitude (extract on shared reason-for-change, abstractions must hide something); naming for the reader's working memory; per-layer error strategy, partial failure, idempotency+retries, time as hostile input; state/concurrency doctrine (derive-don't-duplicate, every await is a world-change, unbounded-anything is a bug); modification intelligence (blast-radius reading, preparatory refactors); tests-as-intelligence; the craftsman's final pass |
| [design-mastery.md](.claude/skills/fable-5-full/references/design-mastery.md) | Deep fundamentals: art-direction process, typography at optical-detail level (ratios, tracking, measure, text-wrap, numerals), color built from the brand's physical moment (OKLCH thinking, dark mode as a second design), spacing/rhythm, depth & light systems, CSS/SVG art techniques |
| [design-directions.md](.claude/skills/fable-5-full/references/design-directions.md) | 12 committed aesthetic directions (Editorial, Swiss, Luxury Serif, Brutalist, Neo-Grotesque, Terminal, Playful Geometric, Organic, Retro-Futurist, Art Deco, Industrial, Soft-Depth) — each with full type/color/layout/motion recipes, signature moves, and pitfalls, plus the theme→direction derivation method |
| [ui-elements.md](.claude/skills/fable-5-full/references/ui-elements.md) | The uplift catalog: navs, heroes, card systems, section rhythm, buttons/inputs with full state matrices, data display, social proof, footers, overlays, and the quiet details (selection color, branded focus rings, themed scrollbars, favicons) |
| [frontend-archetypes.md](.claude/skills/fable-5-full/references/frontend-archetypes.md) | Twelve frontend types built with ease: landing, pricing, dashboard, CRUD app, e-commerce, docs, editorial, portfolio, forms/wizards, feeds, auth, settings — structure, key decisions, and per-archetype quality bars |
| [micro-problems.md](.claude/skills/fable-5-full/references/micro-problems.md) | The zero-miss audit: **97 numbered checks** across three executed passes (code/console, rendered visual, interactive/behavioral) — every micro-defect class that has actually shipped in this repo's benchmarks and beyond, each with a detection method and a pass/fixed/N/A verdict required |
| [motion-interaction.md](.claude/skills/fable-5-full/references/motion-interaction.md) | Motion that explains: duration/easing systems, choreography and stagger rules, the full interaction state map, page transitions, ambient/signature motion budgets, reduced-motion as a complete second design, compositor-only performance rules |
| [micro-problems-backend.md](.claude/skills/fable-5-full/references/micro-problems-backend.md) | The backend zero-miss audit: **84 numbered checks** across nine executed passes (HTTP contract, hostile input, authn/authz probes, data layer, concurrency/idempotency, outbound calls, logging, lifecycle/resources, jobs/queues) — full-stack passes run both audits |
| [mobile.md](.claude/skills/fable-5-full/references/mobile.md) | Mobile at native quality: platform decision matrix, iOS/Android convention law, touch/gesture/keyboard, process-death and offline-first architecture, deep links/push, performance discipline, release realities, and an 18-point on-device audit |
| [i18n.md](.claude/skills/fable-5-full/references/i18n.md) | Internationalization built in: string architecture (ICU, no concatenation), CLDR plurals, Intl-everything formatting, text expansion and pseudo-localization, full RTL rules, names/addresses/culture, workflow, and a 10-point audit |

---

## The final benchmark — "Alpenglow" (re-test against the finished skill)

One identical brief — *a single-file landing page for a boutique mountain lodge, zero external assets, both color schemes, keyboard accessible, clean at a real 320px viewport* — built three ways:

- **Opus 4.8 + skill** → [alpenglow-opus-with-skill/](skill-test-results/round1-alpenglow/alpenglow-opus-with-skill/)
- **Opus 4.8, no skill** (identical prompt minus the skill) → [alpenglow-opus-noskill/](skill-test-results/round1-alpenglow/alpenglow-opus-noskill/)
- **Fable 5, no skill** (baseline) → [alpenglow-fable5-baseline/](skill-test-results/round1-alpenglow/alpenglow-fable5-baseline/)

Scored two ways: an **independent execution audit** (I re-served every page and measured console, overflow, and behavior myself), and a **blind 3-judge design panel** (design director, art director, conversion designer) that saw only anonymized screenshots.

### Execution audit — does the page meet its own done-criteria?

| Criterion (from the brief) | Opus + skill | Opus no skill | Fable 5 baseline |
|---|---|---|---|
| Zero console errors on the SERVED page | ✅ | ❌ favicon 404 (its report claimed zero — it verified over `file://`, where Chrome never requests a favicon) | ✅ * |
| No overflow at real 320px viewport | ✅ | ✅ | ✅ |
| Usable mobile navigation at 320px | ✅ hamburger w/ focus return (panel: best mobile, 25/30) | ❌ no menu — links wrap into rows judges unanimously called "ship-blocking" (16/30) | ✅ (20/30) |
| Rendering defects found by panel | **none** | star glyph corrupts eyebrow text ("2,1✳0") | blurred sun orb reads as defect; card art reads as placeholders |
| Defects caught & fixed by its own self-review | 7 (incl. a structurally broken desktop nav, favicon 404, root-caused 11px overflow, heading skip, stale comment) | 0 shipped-defect catches on the served flow | 1 (favicon 404, caught by my own audit script) |

\* after one audit-caught fix (the same favicon 404 class — the skill's feedback loop had already documented it).

**The with-skill build is the only one of the three with zero defects found by anyone** — its own four-lens review, my audit, or the panel.

### Blind design panel (aggregate /150, three judges, unanimous ranking)

| Entry | Aggregate | Panel highlights |
|---|---|---|
| Opus 4.8, no skill | **115** | "The only comp that actually renders alpenglow… strongest desktop pixels by a wide margin" — but mobile called ship-blocking by all three judges |
| **Opus 4.8 + skill** | **107** | "Confident serif hierarchy… best mobile of the three: proper hamburger, nothing broken" — dinged for hot-orange peaks vs the brief's pink-gold |
| Fable 5, no skill | 92 | "Quiet editorial voice" and the day-timeline praised — but the hero sun orb and card art read as unfinished |

### What the numbers say

- **Skill vs no skill on the same model, correctness:** with-skill passed 100% of the brief's done-criteria; no-skill failed the console criterion outright and was judged unshippable on mobile. The with-skill mobile score (25/30) beat no-skill (16/30) by **+56%**.
- **Skill vs Fable 5 baseline, visuals:** +15 points blind (**+16%**), plus a defect-free audit vs. panel-flagged craft issues.
- **The honest caveat:** on pure desktop aesthetics this round, no-skill's big artistic swing beat with-skill by 7% blind. In the earlier (since-deleted) landing round, with-skill won the same panel format 109 vs 102. Read together: **the skill reliably raises the floor — verification, accessibility, mobile robustness, zero shipped defects — while the aesthetic ceiling still varies run to run.** Both of this round's with-skill aesthetic misses (brand-moment color drift, decoration colliding with text) are now rules in [frontend.md](.claude/skills/fable-5/references/frontend.md).

### Earlier rounds (artifacts removed after verification, numbers kept for the record)

- **Data-table task:** Opus+skill **8/10, only build to meet the bar**; Opus no-skill 7/10 (no error-retry path, 3 mutation survivors); Fable 5 no-skill 7/10 (shipped a real timezone bug). Bar-pass: 75% with skill (incl. backend & architecture tasks) vs 0% without.
- **REST API:** Opus+skill 8/10 (pass) vs Haiku+skill 6/10 (UTF-8 chunk corruption — now a skill rule).
- **First landing round ("Nocturne"):** blind panel — Opus+skill 109, Opus no-skill 102, Fable 5 baseline 86; with-skill self-caught 5 shippable defects incl. two WCAG AA contrast failures.

### The feedback loop — every judged failure became a skill rule

| Failure observed (any round) | Rule now in the skill |
|---|---|
| Inverted 404/403 security guidance (critic caught it in the skill itself) | backend.md: 404 for sensitive-existence — "a 403 confirms the resource exists" |
| UTF-8 corruption across chunk boundaries (Haiku) | backend.md: Buffer concatenation + multi-chunk unicode verification |
| PUT silently respecified from "full" to "partial" | SKILL.md contract lens: verbatim requirement recheck |
| Test passing on correct AND broken behavior | testing.md: dual-outcome assertion ban |
| Rejection test without acceptance twin (off-by-one survivable) | testing.md: paired boundary assertions |
| Convenient fixtures hiding bugs (no zeros, no accents) | testing.md: "convenient data is complicit data" |
| "No browser available" claimed without checking | frontend.md: probe before claiming |
| Design doc's `pending` rows with no exit transition | architecture.md: complete state lifecycles |
| Doc handwaving its own hardest constraint | architecture.md: "the hard part gets the most detail" |
| Default list markers shipped beside custom numbering | frontend.md: rendered-artifact pass |
| Headless screenshots lying about mobile overflow | frontend.md: viewport emulation + in-page scrollWidth check |
| Verifying over `file://` instead of the served flow | already covered: "exercise the real flow" — validated by this round |
| Hot-orange peaks where the brief said pink-gold | frontend.md: a named brand moment is a requirement, not inspiration |
| Star glyph rendering inside headline text | frontend.md: decoration never fights text |

**Caveats:** single run per cell; LLM judges; the brief itself demands verification, which lifts the no-skill baselines above their natural level. Deltas are conservative.

---

## Round 2 benchmark — fable-5-full vs base fable-5 ("Meridian" dashboard)

One identical brief — *a solar-farm operations dashboard as a single standalone `index.html` (runs from a double-click, zero external anything): app shell, 4 KPI tiles with deltas, pure-SVG generation chart with tooltips, sortable/filterable sites table, alerts feed, all five states, both schemes, keyboard accessible* — built twice by Opus 4.8: once following **base fable-5**, once following the full **fable-5-full** stack (including the mandatory 97-point audit, logged per-item in its [NOTES.md](skill-test-results/round2-fable5-full/dashboard-opus-full-skill/NOTES.md)).

### Execution audit (mine, independent)
Both builds passed everything measurable: exactly the allowed files, zero console errors over BOTH `http://` and `file://`, no overflow at a real 320px viewport, working sort/filter/toggle/states. The engineering floor was equal — so the visual verdict below isolates what the full layer adds.

### Blind panel (3 judges — product design director, dataviz specialist, staff frontend engineer)

| Build | Aggregate /150 | Verdicts |
|---|---|---|
| **Opus 4.8 + fable-5-full** | **119** | **Winner 3/3, unanimously** (40–29, 40–28, 39–25) |
| Opus 4.8 + base fable-5 | 82 | — |

**+45% blind-judged quality from the full layer**, with the judges independently citing exactly what fable-5-full teaches:
- *Point of view*: "an actual point of view — a control-room mono/sans system… site codes linking table rows to alerts" (design-directions: Neo-Grotesque base + Terminal accent, committed).
- *Data honesty*: "the best KPI honesty of the pair: each delta names the correct per-metric basis… outputs sum to the claimed 381 MW, capacities sum exactly to 690" (ui-elements data-display bar + the output contract).
- *Craft*: the base build was dinged for truncated KPI comparison text, a wrapped "−2.2 pp" delta, unitless table columns, and ~150px of dead chart space — all defect classes the 97-point audit checks and the full-skill build's audit log shows it caught in its own work (10 items FIXED, including unused variables, decoration-over-text, and sub-11px type).
- The full-skill build's four-lens review also self-caught a mutation bug in its relative-time code and a tooltip being wiped by re-render — before any judge saw it.

**Caveats as always:** one run per cell, LLM judges, and the full stack costs more (~326k tokens for the full-skill run vs ~263k for the base build including its consolidation pass — plus ~28k of skill reading). The buy is consistency and the ceiling, not economy.

---

## Round 3 benchmark — the updated fable-5-full, with the intelligence layer ("Nightjar")

Before this round, fable-5-full was extended with the intelligence layer ([reasoning-mastery.md](.claude/skills/fable-5-full/references/reasoning-mastery.md) + [code-intelligence.md](.claude/skills/fable-5-full/references/code-intelligence.md)). Round 3 tests the updated stack on a fresh brief with the round-1 arm structure — *a landing page for "Nightjar", a late-night vinyl listening bar (hi-fi sound, rare records, low-lit rooms, natural wine, 8pm–3am): one standalone `index.html`, zero external requests, all imagery CSS/SVG, both color schemes via `prefers-color-scheme` PLUS a visible toggle, keyboard accessible, no overflow at a real 320px viewport, zero console errors over http* — built three ways with identical prompts (± the skill instruction):

- **Opus 4.8 + fable-5-full (updated)** → [nightjar-opus-full-skill/](skill-test-results/round3-nightjar/nightjar-opus-full-skill/) (state file with the full audit log: [NOTES.md](skill-test-results/round3-nightjar/nightjar-opus-full-skill/NOTES.md))
- **Opus 4.8, no skill** → [nightjar-opus-noskill/](skill-test-results/round3-nightjar/nightjar-opus-noskill/)
- **Fable 5, no skill** (baseline) → [nightjar-fable5-baseline/](skill-test-results/round3-nightjar/nightjar-fable5-baseline/)

### Execution audit (mine, independent — served over http, headless Chromium)

All three builds passed the hard floor: zero console errors, zero failed and zero external requests, 0 horizontal overflow at a real 320px viewport, a working theme toggle (flips, restores, persists), and a working mobile menu with an opaque panel and correct `aria-expanded`. Differences the audit did find:

| Finding | Opus + full skill | Opus no skill | Fable 5 baseline |
|---|---|---|---|
| Heading structure | ✅ contiguous | ❌ H2→H4 skip in the footer — its own report claimed "logical H2/H3/H4 order" | ✅ contiguous |
| Defects self-caught & fixed during its own run | **4 classes logged in NOTES.md**: a contrast specificity collision (fixed to 9.55:1), light-theme tokens below 4.5:1 (darkened, all ≥4.5), a 280px overflow root-caused to a grid track inflated by an unbreakable email (`minmax(0,1fr)` fix), heading skip + 40px touch targets | 1 (favicon 404) | 2 (a 329px header overflow at 320px; favicon 404) |
| Verification depth (self-reported, spot-checked by me) | overflow at **7 widths in both themes**, measured contrast audit, focus trap + focus return, no-JS fallback, reduced-motion | toggle/nav/320px over http | 20 scripted checks incl. persistence and Escape-close |

**Audit-tooling honesty note:** my first probe declared the no-skill toggle broken, and my first menu screenshots showed two of the three mobile menus as transparent wrecks. Both were artifacts of measuring mid-CSS-transition (a synchronous background read at t=0 of a color transition; screenshots snapped before panels finished animating). Per the skill's own anomaly rule the contradiction was investigated rather than shipped: probes re-run with settle time, all menus confirmed opaque and working, screenshots re-taken, and the first panel's verdicts **discarded** and re-judged from scratch on settled evidence.

### Blind design panel (3 fresh judges — design director, editorial art director, conversion designer; anonymized entries, settled screenshots: desktop dark/light/full-page + 320px closed/menu-open)

| Build | Aggregate /150 | Judge scores | Panel highlights |
|---|---|---|---|
| **Opus 4.8 + fable-5-full (updated)** | **127** | 41 · 42 · 44 — **winner 3/3, unanimously** | "The only entry that feels like a *place*… nobody else could run this page"; the roman-to-italic hero pivot called "the most sophisticated type move in the competition"; "the only team that designed the room; the others designed a website about one" |
| Fable 5, no skill | 116 | 39 · 37 · 40 | "The most professionally finished… nothing broken, everything considered" — but "flawless manners, familiar face": dinged as the tasteful-default answer, light scheme "a recolor, not a second design" |
| Opus 4.8, no skill | 104 | 35 · 35 · 34 | "Strongest verbal identity… best headline in the competition" — but judged down for a cramped short menu panel, dense low-contrast spec sections, and crude illustration detail ("charming from across the room, clip-art up close") |

### What the numbers say

- **Skill vs no skill, same model: +23 points blind (+22%)** — and unlike round 1, the with-skill build won on *aesthetics*, not just correctness: it took the top score from all three judges including concept (9/10 across the panel) and atmosphere. The round-1 caveat ("the skill raises the floor, the ceiling varies") moved: this round the updated skill held the ceiling too.
- **Skill vs Fable 5 baseline: +11 points blind (+9%)** — Opus 4.8 under the updated fable-5-full out-designed the stronger model without it, unanimously, while also out-verifying it (7-width overflow sweep + measured contrast vs the baseline's 20 checks).
- **The intelligence layer showed up where it should:** the with-skill build's NOTES.md reads like the protocol — root-caused fixes (the 280px overflow traced to a min-content grid track, not padded away), an explicit verified-by-execution vs inspection-only split, and zero requirement drift; the no-skill build shipped the round's one silent contract violation (claimed clean headings, had a skip).
- **Remaining with-skill nits (all finish-level, per judges):** garbled curved micro-text on the record label, a too-thin tonearm, a half-drawn crescent toggle icon, and a menu sheet judged translucent-looking. All four are now feedback-loop candidates for the next skill revision, alongside a new tooling rule from this round: *never screenshot or measure a transitioning element — wait for the settled state.*

**Caveats as always:** single run per cell; LLM judges; the brief itself demands verification, which lifts the no-skill baselines; and the full stack remains the most expensive arm by a wide margin.

---

## Gallery

### Round 3 — Nightjar listening bar (identical brief, blind-judged)

**Opus 4.8 + fable-5-full (updated) — 127/150, unanimous winner**
![full skill nightjar](skill-test-results/round3-nightjar/screenshots/nightjar-opus-full-skill_desktop.png)

**Fable 5 baseline, no skill — 116/150**
![baseline nightjar](skill-test-results/round3-nightjar/screenshots/nightjar-fable5-baseline_desktop.png)

**Opus 4.8, no skill — 104/150**
![no skill nightjar](skill-test-results/round3-nightjar/screenshots/nightjar-opus-noskill_desktop.png)

**Light scheme (a second design, not an inversion — the winning build)**
![full skill nightjar light](skill-test-results/round3-nightjar/screenshots/nightjar-opus-full-skill_desktop_light.png)

| Full skill @320px | Baseline @320px | No skill @320px |
|---|---|---|
| ![full skill mobile](skill-test-results/round3-nightjar/screenshots/nightjar-opus-full-skill_mobile320.png) | ![baseline mobile](skill-test-results/round3-nightjar/screenshots/nightjar-fable5-baseline_mobile320.png) | ![no skill mobile](skill-test-results/round3-nightjar/screenshots/nightjar-opus-noskill_mobile320.png) |

### Round 2 — Meridian dashboard (identical brief)

**Opus 4.8 + fable-5-full — 119/150, unanimous winner**
![full skill dashboard](skill-test-results/round2-fable5-full/screenshots/dashboard-opus-full-skill_desktop.png)

**Opus 4.8 + base fable-5 — 82/150**
![base skill dashboard](skill-test-results/round2-fable5-full/screenshots/dashboard-opus-base-skill_desktop.png)

| Full skill @320px | Base skill @320px |
|---|---|
| ![full mobile](skill-test-results/round2-fable5-full/screenshots/dashboard-opus-full-skill_mobile320.png) | ![base mobile](skill-test-results/round2-fable5-full/screenshots/dashboard-opus-base-skill_mobile320.png) |

### Desktop (identical brief, blind-judged)

**Opus 4.8, no skill — 115/150 (panel winner, but failed the console criterion + ship-blocking mobile nav)**
![no skill desktop](skill-test-results/round1-alpenglow/screenshots/alpenglow-opus-noskill_desktop.png)

**Opus 4.8 + skill — 107/150 (only defect-free build; best mobile 25/30)**
![with skill desktop](skill-test-results/round1-alpenglow/screenshots/alpenglow-opus-with-skill_desktop.png)

**Fable 5 baseline, no skill — 92/150**
![baseline desktop](skill-test-results/round1-alpenglow/screenshots/alpenglow-fable5-baseline_desktop.png)

### 320px mobile (true viewport emulation)

| Opus + skill (25/30) | Opus no skill (16/30) | Fable 5 baseline (20/30) |
|---|---|---|
| ![with skill mobile](skill-test-results/round1-alpenglow/screenshots/alpenglow-opus-with-skill_mobile320.png) | ![no skill mobile](skill-test-results/round1-alpenglow/screenshots/alpenglow-opus-noskill_mobile320.png) | ![baseline mobile](skill-test-results/round1-alpenglow/screenshots/alpenglow-fable5-baseline_mobile320.png) |

---

## Repo guide

```
.claude/skills/fable-5/                base skill (SKILL.md + 14 references)
.claude/skills/fable-5-full/           unbounded layer (SKILL.md + 11 references incl. the intelligence layer)
skill-test-results/
  round1-alpenglow/                    fable-5 benchmark (landing brief)
    alpenglow-opus-with-skill/         Opus 4.8 following fable-5
    alpenglow-opus-noskill/            Opus 4.8, identical prompt, no skill
    alpenglow-fable5-baseline/         Fable 5, no skill
    screenshots/
  round2-fable5-full/                  fable-5-full benchmark (dashboard brief)
    dashboard-opus-full-skill/         Opus 4.8 following fable-5-full
    dashboard-opus-base-skill/         Opus 4.8 following base fable-5
    screenshots/
  round3-nightjar/                     updated fable-5-full benchmark (landing brief)
    nightjar-opus-full-skill/          Opus 4.8 following fable-5-full + intelligence layer
    nightjar-opus-noskill/             Opus 4.8, identical prompt, no skill
    nightjar-fable5-baseline/          Fable 5, no skill
    screenshots/                       desktop dark/light/full-page + 320px closed/menu-open
```

To view any page: `python3 -m http.server` inside its folder, then open `index.html`. All three are single files with zero external requests.
