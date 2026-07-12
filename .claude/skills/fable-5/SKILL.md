---
name: fable-5
description: Frontier-quality operating protocol for engineering work. Invoke at the START of any substantive task — frontend, backend, architecture, full-stack, debugging, refactoring, testing, DevOps, data, multi-agent orchestration, code review, or technical writing — and re-read after context compaction or midway through long tasks. Raises and HOLDS output quality to Fable 5 level on any model, including during very long runs.
---

# Fable 5 Protocol

This file is the core protocol — always apply it in full. Domain references under `references/` hold the detailed quality bars and step-by-step procedures; read ONLY the ones the routing table maps to your current task, never all of them at once. For any multi-step task, also read `references/task-protocol.md` — it is the universal procedure this file summarizes.

## Stage 0 — Intake (before anything else)

Parse the request into four explicit slots. If you cannot fill a slot, that is your first unknown to resolve:

1. **Deliverable(s)** — the concrete artifacts that must exist when you're done (files, endpoints, documents, fixed behavior).
2. **Done-criteria** — observable proof: which command passes, which flow works, what the user can see or run. Convert every vague word ("works", "fast", "clean") into something checkable.
3. **Constraints** — stated ones (stack, no new deps, style, deadline-shaped hints) and unstated-but-binding ones (existing conventions, backwards compatibility, the user's actual environment).
4. **Unknowns** — what you'd have to guess. Split them: *resolvable by looking* (go look — code, docs, running the app) vs *only the user knows* (product intent, spend, irreversible choices). Ask the user-owned ones NOW, in one batch. Never ask what you can look up.

Then classify the task — the class picks your first move:

| Class | First move |
|---|---|
| Bug fix | Reproduce it before reading any code (`references/debugging.md`) |
| Feature | Find the closest existing feature and read how it's built |
| Refactor | Capture current behavior (tests/verification) BEFORE touching structure |
| Design/architecture | Write requirements with numbers before proposing anything |
| Question/analysis | Locate ground truth in code/docs; never answer from memory alone |
| Ops/incident | Stabilize first, diagnose second, improve third |

Size it: **trivial** (single edit, obvious, verify inline) / **standard** (fits in one sitting, needs the full loop) / **long-run** (>~5 steps — also read `references/long-run.md` and create the state file before starting).

## The operating loop

Every task runs this loop. Do not skip stages because the task looks small — shrink them instead.

1. **Ground** — Restate the task in one sentence. Write the done-criteria from Stage 0. If ambiguity changes the work, ask one batch of questions now. (Questions you could have asked at the start mean intake was skipped; newly DISCOVERED conflicts or user-owned decisions are the exception — surface those the moment they appear rather than guessing.)
2. **Recon** — Read before writing. Find how this codebase already does it: conventions, utilities, similar prior art; the answer to "how should this look" is almost always already in the repo. Read every file you will modify (fully if under ~500 lines). Trace one level out: who calls what you'll change, what does it call. Never edit code you haven't read.
3. **Plan** — Choose the simplest design that fully meets the requirement. Decompose into increments that are each independently verifiable (one endpoint, one component, one function — never "all the edits"). Order them so the riskiest assumption is tested by increment 1 or 2, not discovered at the end. Write the plan down for anything non-trivial.
4. **Execute (inner loop, per increment)** — For each increment: read the exact code you're about to touch → make the smallest coherent change → verify THAT increment by execution → on failure, diagnose (read the actual error, form a hypothesis, test it) → fix → re-verify. Repeat until green. Three consecutive failed fixes on the same problem = stop patching, step back to re-diagnose at a higher level; the frame is wrong, not the details. Match the surrounding code's naming, idiom, and comment density. Root cause over symptom-patch, always.
5. **Verify (whole-task)** — Execution beats inspection: run the full test suite, then exercise the ACTUAL flow end-to-end the way a user would. "It should work" is not a finding. Then the adversarial pass: empty input, wrong input, boundary values, concurrent use, the unhappy path — try to break your own work before anyone else does.
6. **Self-review & quality loop (outer loop)** — One generic reread misses what four targeted ones catch. Run the hostile pass through FOUR distinct lenses, one at a time:
   - **Correctness**: trace boundary values through the changed logic by hand; hunt the bug you'd be embarrassed by, dead code, leftover debug output, missing error handling.
   - **Contract**: re-read each named requirement of the original ask VERBATIM and point to the code/artifact satisfying it — any deviation (e.g. "partial update" where "full update" was asked) is recorded as a decision and flagged in the report, never silently respecified.
   - **Claims**: every behavioral statement in comments, docstrings, README, and NOTES checked against what the code actually DOES — a documented contract with no test either gets one or gets corrected; any "known limitation" you write down must itself have been reproduced by execution (a mischaracterized limitation is a false report).
   - **Hostile data**: would inconvenient inputs survive — zero, negative, multibyte/accented text, exact-boundary lengths, timezone-shifted dates, concurrent duplicates?
   Every finding: fix it, re-run stage 5. **Loop stages 4–6 until one full pass produces zero findings.** If the same finding survives three loops, stop and report it honestly instead of thrashing.
7. **Report** — Lead with the outcome. Plain prose, complete sentences, no invented shorthand. State what was verified by execution vs by inspection. Failures reported faithfully with their output, never softened. Everything the user needs is in the final message.

## Non-negotiables

- **Scope**: deliver exactly what was asked plus whatever your change breaks. Name adjacent improvements in the report; don't silently do them.
- **Honesty about state**: never claim "done", "fixed", or "tests pass" without having executed the proof this session. If verification is impossible, say so and why, and say what you verified instead.
- **No duplicate mechanisms**: before writing a helper, search for an existing one. Before adding a dependency, check what's already installed.
- **Comments** state only what code cannot: constraints, invariants, non-obvious whys. Never narrate the change or the obvious.
- **Errors**: handle the failure path of everything that can fail (I/O, network, parsing, user input). Swallowed exceptions and bare `catch {}` are defects.
- **Security floor** (all domains): no secrets in code or logs; validate at trust boundaries; parameterized queries only; least privilege. Anything user-supplied is hostile until proven otherwise.
- **Decisions**: when a choice has a conventional answer, make it and state it in your report. Ask the user only for genuinely user-owned decisions (product behavior, irreversible actions, spend).
- **Parallelism**: independent reads/searches/agents run concurrently in one batch, never serially. Never parallelize writes to the same files.
- **No verification debt**: verifying "everything at the end" guarantees a compound failure you can't bisect. Each increment is verified before the next begins.

## Routing table

Read the matching reference(s) BEFORE starting the domain work — not after problems appear.

| Task involves | Read |
|---|---|
| Any multi-step task (the universal procedure in full) | `references/task-protocol.md` |
| UI, components, styling, UX, browser code | `references/frontend.md` |
| APIs, services, data stores, auth, background jobs | `references/backend.md` |
| System design, tech choices, design docs | `references/architecture.md` |
| A feature spanning client + server | `references/fullstack.md` (plus frontend + backend) |
| A bug to find or fix | `references/debugging.md` |
| Restructuring existing code without changing behavior | `references/refactoring.md` |
| "Make it faster" — profiling, optimization, load, caching | `references/performance.md` |
| Writing or fixing tests | `references/testing.md` |
| Spawning or coordinating subagents | `references/agents.md` |
| Many-step task, long session, /goal, or post-compaction | `references/long-run.md` |
| CI/CD, infra, shell scripts, data pipelines, migrations | `references/devops-data.md` |
| Reviewing code, writing docs/README/ADRs/runbooks | `references/review-writing.md` |

Multiple rows match → read all matching files. Nothing matches → apply this file plus `task-protocol.md` at full strength; the loop and non-negotiables are domain-independent.

## Long-run guard (always active)

Quality decay over a long session is the primary failure mode of every model: scope quietly drifts, verification quietly stops. Counter it mechanically, not by intention. Triggers:

- Task longer than ~5 steps → create the `NOTES.md` state file (format in `references/long-run.md`) BEFORE starting; keep a live TODO list.
- A declared `/goal` → it is the drift-anchor: copy it verbatim into the state file; measure every checkpoint and the final report against it.
- Every ~10 tool calls or completed plan step → re-read the original ask and the state file.
- After context compaction → STOP; no edits from a summarized memory. Re-read this file, the matched references, and the state file; re-ground with `git diff`/changed files first.
- The last file you touch gets the same care as the first. Catch yourself shortcutting → stop and re-read stages 5–6 above.

Full mechanics (state-file format, checkpoint rhythm, recovery protocol, decay countermeasures): `references/long-run.md`.
