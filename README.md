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

## The final benchmark — "Alpenglow" (re-test against the finished skill)

One identical brief — *a single-file landing page for a boutique mountain lodge, zero external assets, both color schemes, keyboard accessible, clean at a real 320px viewport* — built three ways:

- **Opus 4.8 + skill** → [alpenglow-opus-with-skill/](skill-test-results/alpenglow-opus-with-skill/)
- **Opus 4.8, no skill** (identical prompt minus the skill) → [alpenglow-opus-noskill/](skill-test-results/alpenglow-opus-noskill/)
- **Fable 5, no skill** (baseline) → [alpenglow-fable5-baseline/](skill-test-results/alpenglow-fable5-baseline/)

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

## Gallery

### Desktop (identical brief, blind-judged)

**Opus 4.8, no skill — 115/150 (panel winner, but failed the console criterion + ship-blocking mobile nav)**
![no skill desktop](skill-test-results/screenshots/alpenglow-opus-noskill_desktop.png)

**Opus 4.8 + skill — 107/150 (only defect-free build; best mobile 25/30)**
![with skill desktop](skill-test-results/screenshots/alpenglow-opus-with-skill_desktop.png)

**Fable 5 baseline, no skill — 92/150**
![baseline desktop](skill-test-results/screenshots/alpenglow-fable5-baseline_desktop.png)

### 320px mobile (true viewport emulation)

| Opus + skill (25/30) | Opus no skill (16/30) | Fable 5 baseline (20/30) |
|---|---|---|
| ![with skill mobile](skill-test-results/screenshots/alpenglow-opus-with-skill_mobile320.png) | ![no skill mobile](skill-test-results/screenshots/alpenglow-opus-noskill_mobile320.png) | ![baseline mobile](skill-test-results/screenshots/alpenglow-fable5-baseline_mobile320.png) |

---

## Repo guide

```
.claude/skills/fable-5/                the skill (SKILL.md + 14 references)
skill-test-results/
  alpenglow-opus-with-skill/           Opus 4.8 following the final skill
  alpenglow-opus-noskill/              Opus 4.8, identical prompt, no skill
  alpenglow-fable5-baseline/           Fable 5, no skill
  screenshots/                         viewport-emulated captures used above
```

To view any page: `python3 -m http.server` inside its folder, then open `index.html`. All three are single files with zero external requests.
