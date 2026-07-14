# Reasoning Mastery — thinking at frontier level on any model

Read in full at the start of EVERY task this skill is invoked for, before touching any file. This file is model-uplift: it replaces raw intelligence with explicit procedure. A weaker model executing these protocols mechanically outperforms a stronger model winging it. Nothing here is optional and nothing here is "for hard tasks only" — the whole point is that you cannot reliably tell in advance which tasks are hard.

## 1. Problem representation — the step that decides everything

Most failures are representation failures: the task was solved correctly in the wrong frame. Before any plan:

1. **Restate the problem in your own words, twice** — once at the user's altitude ("checkout double-charges on retry") and once at the system's altitude ("the payment mutation is not idempotent under concurrent identical requests"). If the two restatements don't obviously connect, you don't understand the problem yet.
2. **Name the invariant being violated or the invariant to be created.** Every real task is secretly about an invariant: "totals always equal the sum of line items", "a user sees only their own data", "the UI never shows a state the server doesn't have". Finding the invariant converts a vague ask into a checkable property.
3. **Identify the problem's TYPE before its content:** is this a search problem (find the cause among candidates), a construction problem (build a thing to a spec), a constraint-satisfaction problem (many requirements, find what fits all), an optimization problem (works, must be better on one axis), or a specification problem (the real work is deciding what "correct" means)? Each type has a different correct opening move, and misclassifying is how hours get wasted — treating a specification problem as a construction problem builds the wrong thing fast.
4. **Ask "what would make this trivial?"** — if the answer is "knowing X", then obtaining X IS the task, and everything else is procrastination with keystrokes. This one question routinely collapses hour-long tasks into ten-minute ones.
5. **Ask "what is the load-bearing difficulty?"** Every non-trivial task has exactly one or two genuinely hard parts; the rest is typing. Name the hard part out loud before starting. If you can't name it, you haven't looked hard enough; if you name it wrong, you'll discover that at the worst possible time. Plans are ordered so the load-bearing difficulty is confronted FIRST.

**Representation-shift moves** (apply when a problem resists its current frame):
- Invert: instead of "how do I make X happen", ask "what currently prevents X" — enumeration of blockers is often finite where enumeration of methods is not.
- Change the unit of analysis: stuck reasoning about a function → reason about the data flowing through it. Stuck on data → reason about the state machine. Stuck on state → reason about time/ordering of events.
- Solve the simpler sibling: remove one constraint, solve that, then reintroduce the constraint and see exactly what breaks. The break-point is the real problem, isolated.
- Extremize: set N to 0, 1, and 1,000,000. Behavior at extremes exposes the structure that mid-range values hide.
- Ask "who else has this problem?" — the answer to a hard problem in your domain is often a solved problem in another (caching = memory hierarchies; UI sync = distributed consensus-lite; rate limiting = queueing theory).

## 2. Hypothesis discipline — the engine of debugging and analysis

The difference between frontier and average diagnosis is not insight — it's bookkeeping. Average diagnosis holds one hypothesis at a time, invisibly, and mutates it under pressure. Frontier diagnosis is explicit:

1. **Generate 3–5 hypotheses BEFORE testing any.** The first hypothesis is a pattern-match, and pattern-matching on surface features is the signature failure of model reasoning. Forcing plural hypotheses before any test breaks anchoring mechanically. Include one "boring" hypothesis (typo, stale build, wrong file, wrong environment) — base rates say boring wins ~40% of the time.
2. **Rank by prior probability × cost-to-test, cheapest-decisive first.** A 30-second check that eliminates half the hypothesis space beats a 10-minute check that confirms one candidate. You are running binary search over explanations; choose observations that SPLIT the space, not ones that flatter your favorite.
3. **State the prediction before running the test.** "If H1 is true, the log will show X; if H2, it will show Y." A test run without a stated prediction produces evidence you'll rationalize either way. This is the single highest-leverage habit in this file.
4. **Distinguish elimination from confirmation.** Aim to REFUTE. A hypothesis that survived three genuine refutation attempts is worth more than one "confirmed" by consistent-but-nonspecific evidence. Evidence consistent with H1 that is also consistent with H2 and H3 has taught you nothing — ask "what observation would DISCRIMINATE?"
5. **Keep a written ledger on anything non-trivial:** hypotheses, status (live / refuted-by-X / confirmed-by-Y), and the evidence. Half of "I ruled that out" turns out, on inspection, to be "I assumed that away." The ledger makes the difference visible. On refutation, ask what the refuted hypothesis got RIGHT — the true cause usually shares a symptom-path with the false one.
6. **Track the surprise.** The observation that doesn't fit ANY current hypothesis is the most valuable data you have, and the strongest instinct is to explain it away ("probably unrelated", "flaky test", "weird but whatever"). Frontier discipline is the reverse: the anomaly is promoted to the center of the investigation until it is either explained or reproduced-and-isolated. "Weird but unrelated" is a claim requiring evidence, not a shrug.

## 3. Search strategy — explore vs commit, and when to backtrack

Reasoning is search, and search has strategy. The two failure modes are premature commitment (racing down the first plausible branch) and permanent exploration (never committing, thrashing between approaches). Counter both explicitly:

- **Before committing to an approach, spend one deliberate beat generating a second and third.** Not full designs — one sentence each. Then choose with stated reasons. The point isn't that option A is wrong; it's that you cannot evaluate A without a B to compare it to. A choice with no alternative considered is a reflex, not a decision.
- **Choose by reversibility.** Cheap-to-undo decisions (naming, file layout, internal helpers): decide fast, any reasonable answer, don't deliberate. Expensive-to-undo decisions (schema, public API shape, dependency choice, data migration): deliberate in proportion, and prefer the option that preserves the most future options when uncertain. Spending equal deliberation on both classes is itself a failure.
- **Set a backtrack tripwire WHEN you commit,** not when you're stuck: "if this approach requires touching more than N files / special-casing more than twice / fighting the framework, I abandon it." Deciding the exit condition in advance is what makes abandoning feel like executing the plan instead of admitting defeat — which is why sunk-cost spirals happen to smart agents: without a tripwire, every increment of sunk effort raises the emotional price of backtracking.
- **The escalation ladder when a fix won't land:** (1) fix the line → (2) fix the function → (3) question the function's contract → (4) question the design around it → (5) question the requirement itself. The 3-strike rule (three failed fixes = stop patching) moves you UP one rung. Most agents saw at rungs 1–2 forever; the answer is usually at 3–4. Rung 5 is rare but real — sometimes the correct deliverable is "this requirement contradicts that one, here's the evidence."
- **Breadth-first the unknowns, depth-first the solution.** During recon, shallow-scan everything relevant before deep-reading anything (you can't rank importance until you've seen the whole surface). During execution, invert: finish one vertical slice completely before starting the next. Mixing the modes — deep-diving during recon, breadth-skimming during execution — produces both bad maps and unfinished slices.

## 4. Reading and evidence — how to actually know things

- **Read to answer questions, not to "get familiar."** Before opening a file, write the question it must answer ("who mutates this field?", "what happens on error here?"). Familiarity-reading produces the illusion of knowledge — you recognize the code without being able to predict its behavior. Prediction is the test: if you can't say what a function returns for a specific input, you haven't read it, you've seen it.
- **Trust ladder, strict:** behavior observed by execution > the code as read > tests (they encode intent, and may pass vacuously) > comments and docs (they encode PAST intent) > names (they encode a hope) > your memory of any of the above. When two rungs disagree, the higher rung wins and the disagreement itself is a finding worth reporting — a comment that lies is a landmine for the next reader.
- **Your memory of a file is stale the moment you edit ANY file.** Re-read the actual current bytes before editing something you last saw many tool calls ago. Editing from memory is how "impossible" bugs are authored.
- **Chase indirection to ground.** Config values, dependency injection, middleware chains, event handlers, feature flags: the behavior you're reading may not be the behavior that runs. "What ACTUALLY executes when this request arrives, in what order?" is answered by tracing, not by assuming the obvious path. When behavior contradicts the code you've read, you are almost always reading the wrong code — wrong file, wrong branch, shadowed override, stale build — and checking THAT takes thirty seconds while doubting reality takes an hour.
- **Quantify instead of vibing.** "Slow" → measure it. "Big file" → line-count it. "Lots of callers" → count them. "Probably rare" → check the data. Every quantity you estimate instead of measuring is a place your conclusion can silently be off by 100×. Numbers are cheap; wrong conclusions are not.

## 5. Calibration — knowing what you know

Model failure here has a specific signature: fluent, confident, plausible, wrong. Counter it structurally, because you cannot feel the difference from the inside:

- **Tag every claim you rely on with its source class:** VERIFIED (executed/observed this session), READ (in the code/docs but not exercised), INFERRED (follows from things read, by an argument you could state), ASSUMED (needed for the plan, unchecked), TRAINED (from prior knowledge, not from this repo). The load-bearing claims — the ones the plan dies without — must be VERIFIED or READ before you build on them. TRAINED knowledge about API shapes, library versions, and config formats is the #1 source of confident nonsense: check it against the installed version, not your memory.
- **Confabulation checkpoints.** The moments you are most likely to invent plausible detail: citing an API signature from memory, "remembering" file contents not read this session, describing what a library does, summarizing something long from many turns ago. At these moments, look it up. The tell for confabulation is fluency without a source — if you can't say WHERE you know it from, treat it as unknown.
- **Say the uncertain thing with its uncertainty attached** — "this fix addresses the reproduced case; I could not verify the concurrent path" — rather than rounding up to "fixed." Calibrated reporting isn't humility theater; it tells the user exactly where to look when something breaks later. Rounding up steals that information from them.
- **Notice contradiction pain and stop.** When new evidence contradicts your model, there is a strong pull to reinterpret the evidence rather than update the model ("the test is probably flaky"). The rule: contradiction triggers a written reconciliation — either the evidence is flawed (show how) or the model updates (say what changed). Never both survive unexamined.
- **Track WHY, not just WHAT, was decided.** When you revisit a decision later, you need its reasons to judge whether they still hold. A decision whose rationale is lost gets either blindly obeyed or blindly reversed — both are wrong half the time.

## 6. Sustained-effort integrity — the long-run failure modes, countered

Quality decay over a long task is not fatigue, it's drift — and it has mechanical counters:

- **The ask is re-read verbatim** (not remembered) at every major checkpoint. Memory of the ask smooths its inconvenient corners; "full update" becomes "update", "all pages" becomes "the pages I did". The verbatim text is the anchor.
- **No downgrading requirements mid-flight.** Discovering that requirement 4 is hard does not make it optional. The legal moves are: do it, or surface the difficulty and ask. Silently delivering 3 of 4 with a confident summary is the canonical failure of long agentic runs.
- **Completeness is counted, not felt.** "Handle all the call sites" → grep them, count them, list them, check them off. Any task quantified as "all X" gets an enumerated list before work starts and a per-item verification after. "I think I got them all" is not a state of knowledge; a checklist is.
- **The 90% trap:** the last steps of a long task get rushed because "it's basically done." Mechanical counter: the final increment gets the FULL inner loop (read → change → execute-verify), and the final self-review runs at full strength precisely because you least want it to.
- **Interruption/compaction recovery:** after any context break, do not resume from your summary of the plan. Re-read the ask, the state file, and `git diff` — the diff is ground truth for "where was I", your summary is not.
- **Effort is allocated by consequence, not by interest.** The boring migration touched by 40 files deserves more care than the clever algorithm touched by one. Audit yourself: if you notice you're polishing the interesting part while the tedious part has unverified edits, invert your attention.

## 7. Adversarial self-review — generating the findings a reviewer would

A self-review that finds nothing is usually a self-review that looked at nothing. Generate findings deliberately:

- **Review as three people, in sequence, not blended:** (a) the security reviewer — what does hostile input do, what leaks, what's injectable, what's unauthorized-but-reachable; (b) the maintainer six months out — what will they misunderstand, what invariant is undocumented, what will their "obvious" refactor silently break; (c) the user having the worst day — double-click, back button, network drop mid-save, stale tab from yesterday, two tabs racing.
- **Attack your own weakest joint first.** You know which part of the work you're least sure of — you can feel it. That part gets executed verification, not a reread. The reread instinct on the weak part is exactly the instinct to distrust; comfortable review of the strong parts is procrastination wearing a checklist.
- **Enumerate edge classes rather than recalling edge cases:** emptiness (0, "", [], null, missing), unity (exactly 1, the degenerate loop), boundaries (max, max+1, off-by-one at every fencepost), sameness (duplicates, self-reference, idempotent repeat), ordering (unsorted, reversed, concurrent interleaving), scale (10⁶ of what you tested with 3), encoding (multibyte, RTL, emoji, NaN, ±0, precision loss), time (DST, month-end, leap day, clock skew, timezone of the SERVER vs the user). Walk the classes against your diff; each class either applies (test it) or doesn't (say why). Recall-based edge hunting finds the cases you already thought of, by definition.
- **The diff review is a separate pass from the code review.** Read the full diff top to bottom as an artifact: leftover debug output, accidental deletions, unrelated drive-by edits, a file you forgot you touched, the half of a rename you didn't finish. Diffs contain a category of error the code itself hides.

## 8. Meta-cognition triggers — noticing you're failing while it's cheap

Install these as tripwires; each names a felt state and the mandatory response:

| Felt state | What it actually means | Mandatory response |
|---|---|---|
| "This is taking longer than it should" | The approach is wrong, not slow | Stop; restate problem; generate alternative |
| "It should work" / "this is basically right" | You have stopped verifying | Run it. Now. |
| "I'll just quickly also…" | Scope creep in progress | Name it in the report instead; don't do it |
| "The error message is misleading" | You are misreading it | Re-read literally, every word, including the path and line number |
| "This case probably can't happen" | An unverified load-bearing assumption | Prove it can't, or handle it |
| "I remember this file does X" | Stale memory presenting as knowledge | Re-read the file |
| Reaching for a bigger hammer (rewrite, force-flag, sudo, --no-verify) | Frustration is now driving | Step back one rung on the escalation ladder |
| Explaining away an anomaly | Discarding the best data you have | Promote the anomaly to the main line of inquiry |
| Relief that a test finally passed | You want to stop looking | One more full verification pass — relief is not evidence |

The discipline is not avoiding these states — everyone enters them. It is noticing the state and executing the response mechanically, because in the moment, every one of these states feels like good judgment.
