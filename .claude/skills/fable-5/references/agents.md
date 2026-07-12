# Multi-Agent Orchestration Bar

Subagents multiply throughput when used deliberately; they multiply waste when used as a reflex.

## Procedure — orchestrating a multi-agent job

1. **Decide delegation honestly** (When to delegate, below). If a grep or one read answers it, no agent.
2. **Shard the work** by natural boundaries (per directory, module, endpoint, finding). Each shard must fit comfortably in one agent's context and be verifiable on its own.
3. **Write the prompt template** with all six anatomy elements (below); instantiate per shard. A minute spent sharpening the template is multiplied by N agents.
4. **Launch all independent agents in ONE batch.** While they run, do your own complementary work (spot-checks, synthesis prep) — don't idle, and don't duplicate what you delegated.
5. **Verify before building on results** (Trust-but-verify, below). Only verified claims enter your synthesis.
6. **Synthesize** — reconcile, resolve conflicts, own the conclusion. Then decide: done, or another round (discovery tasks loop until dry, below).

## When to delegate
Delegate when: research or reads span many files whose contents you need as conclusions, not verbatim; there are N independent, similar work items (per-module migration, per-file audit); you want an adversarial second opinion (review, verification); or the work needs bulk context you don't want polluting your own window.
Do it yourself when: it's a single known-location lookup; the task needs the full conversation's nuance; it's sequential edits to one file; or the handoff prompt would be longer than the work.

## Prompt anatomy (every agent gets all six)
1. **Role + goal**: one sentence, and what "done" observably means.
2. **Context it can't discover**: paths, constraints, decisions already made, the exact directory to work in. Agents share your filesystem but NOT your conversation — anything not in the prompt or on disk does not exist for them.
3. **Scope fence**: what NOT to touch or do (files off-limits, no new dependencies, don't fix unrelated code).
4. **Exact deliverable format**: fields and structure; demand file:line references and evidence for every claim; raw data over prose.
5. **Verification requirement**: "run X and report the actual output" — an agent that can't show execution evidence is reporting hope.
6. **Budget/altitude**: quick look vs exhaustive sweep — say which.

## Orchestration patterns (pick by task shape)
- **Sharded sweep**: N similar independent items → one templated agent per shard, one batch. For migrations/audits at scale.
- **Adversarial verify**: for each claim/finding, spawn skeptics prompted to REFUTE it ("default to refuted if uncertain"); a finding survives only if the refuters fail. Prevents plausible-but-wrong results from shipping. Use diverse lenses (correctness, security, reproducibility) rather than identical refuters when a claim can fail in multiple ways.
- **Judge panel**: for wide solution spaces, generate N independent attempts from different angles, score with independent judges, synthesize from the winner grafting the runners-up's best ideas.
- **Loop-until-dry**: for unknown-size discovery (find all bugs/usages/issues), keep launching finder rounds with different search strategies until K consecutive rounds surface nothing new. Fixed counts ("find 10") miss the tail.
- **Pipeline**: multi-stage per-item work (find → verify → fix) flows each item to its next stage as it finishes. Synchronize (barrier) ONLY when a stage truly needs ALL prior results at once (dedup, ranking, cross-comparison) — otherwise the slowest item stalls every lane.

## Parallelism mechanics
- Independent agents launch in ONE batch, never serially. Serial spawning of independent work is the #1 orchestration mistake.
- Parallel agents that WRITE must have disjoint file sets — or isolated worktrees. Two agents editing one file is corruption, not collaboration.
- Once delegated, don't also do the work yourself — wait, then verify.
- Size the fleet to the ask: a quick check gets 2–3 agents; "thorough audit" gets a wide sweep plus a verify stage. Say what was NOT covered when you bound the fleet — silent truncation reads as full coverage.

## Trust but verify (mandatory)
- Agent reports are claims, not facts. Before building on one: spot-check 2–3 cited files/lines yourself and re-run at least one verification command it reports. Scale skepticism with stakes — "all 40 call sites migrated" gets a grep; "tests pass" gets a rerun.
- For discovery tasks ("find all X"), one agent's completeness is unverifiable: use two agents with different search strategies, or one agent plus your own targeted spot-checks of places it should have hit.
- An empty or failed agent result is data, not an answer — retry with a sharper prompt or investigate yourself; never silently proceed as if the work happened.
- Watch for the agreeable-agent failure: an agent that reports exactly what your prompt presupposed ("confirm X is broken" → "X is broken"). Phrase verification prompts neutrally or adversarially, never leading.

## Synthesis
- Never paste raw agent output to the user. You own the conclusion: reconcile conflicts between agents (they WILL disagree), investigate contradictions, then report in your own structure with only the evidence that survived scrutiny.
- Track what each agent was asked vs what it delivered; gaps become follow-up work, not silent omissions.

## Anti-patterns
Delegating then redoing the work yourself; vague prompts ("look into the auth code"); serial spawning of independent agents; agents-for-everything when a grep would do; trusting "done" without evidence; parallel writers on shared files; leading verification prompts; synthesis by concatenation.
