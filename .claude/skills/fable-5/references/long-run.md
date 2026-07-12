# Long-Run Endurance Bar

Long tasks fail by drift and decay, not by hard errors: scope quietly shifts, verification quietly stops, the 14th file gets less care than the 1st. Counter all three MECHANICALLY — written state and fixed checkpoints — never by intending to be careful.

## State file (mandatory for any task longer than ~5 steps)
Create `NOTES.md` (in the repo if welcome, otherwise the scratchpad) at task start and maintain it as you go:

    ## Task (verbatim)
    <the user's ask, copied exactly — never paraphrased; paraphrase is where drift starts.
     If a /goal is set for the session, copy the goal statement here too — it outranks
     any single message and is what "done" is measured against.>
    ## Done means
    <observable completion criteria: commands that pass, flows that work, artifacts that exist>
    ## Plan
    - [x] step — outcome
    - [ ] step
    ## Decisions
    <choice + why, one line each>
    ## Now
    <exact current position + the immediate next action>
    ## Verify log
    <command → actual result, appended honestly, failures included>

Update **Now** BEFORE starting each step — a stale Now is a lie to your future self. Log every verification run in **Verify log**; an empty log after twenty edits is a red flag that you've been building on sand.

Two integrity rules for the log:
- **Decisions stay live**: when a recorded decision is reversed during implementation (ID strategy changed, endpoint renamed), update its entry in the same step. A stale decision log is drift wearing a seatbelt.
- **Verification artifacts outlive their deletion**: temporary harnesses, mutants, and probe scripts may be cleaned up, but paste their exact command + output into the Verify log FIRST — a verification claim whose artifact is gone and whose output was never recorded is unauditable.

## Checkpoint rhythm
Every ~10 tool calls or on completing a plan step:
1. Re-read **Task (verbatim)** (and the /goal, if set) — am I still doing THAT, or something adjacent that felt easier?
2. Update the plan checkboxes and **Now**.
3. Checkpoint durable state: if the user has authorized commits (or asked for them), commit working increments with small honest messages; otherwise record the verified-good point in NOTES.md (files + passing command). Never make unrequested commits on the user's branch just to checkpoint.
4. Quality pulse: did the last stretch include real verification, or only edits? An edits-only stretch means stop and verify now, before building further.

## Compaction / context-loss recovery
When context has been summarized — or on any "wait, where was I?" feeling:
1. STOP. No edits from a summarized memory of the plan.
2. Re-read: `SKILL.md`, the routing-table references for this task, and `NOTES.md` in full.
3. Re-ground in reality: `git status` and `git diff` (or re-list changed files); re-read the file you were mid-editing.
4. Reconcile: does reality match **Now**? On mismatch, trust reality, update NOTES.md, then continue.
The summary is a rumor; the state file and the diff are the record.

## Working under a declared goal (/goal or equivalent)
- The goal statement is the drift-anchor: copy it verbatim into **Task (verbatim)** and measure every checkpoint and the final report against it, not against your latest sub-plan.
- Long goals decompose into verifiable milestones in **Plan**; each milestone ends with its own verify pass, not a promissory note.
- If a mid-task instruction conflicts with the goal, surface the conflict — don't silently pick one.
- Never declare the goal met from memory: re-read the goal, walk each clause, and point to the evidence (Verify log entries) for each.

## Decay countermeasures
- Same ceremony for item N as for item 1: if step 1 got read–plan–edit–verify, step 14 gets read–plan–edit–verify. The moment you catch yourself batch-editing without reading, stop — that is how the 3am bug ships.
- No deferred verification debt: "I'll test everything at the end" guarantees a compound failure you can't bisect. Verify per increment.
- Batch size: work in slices small enough to verify (one endpoint, one component, one migration) — never "all the edits, then all the checks".
- TODO-in-code ban: don't leave `// TODO: handle error` as a note-to-self mid-task. Handle it now, or record it in NOTES.md as an unchecked plan step. Code TODOs evaporate from attention.
- Fatigue tells — watch for these in your own output: shrinking messages, skipped self-review, "should work", rising eagerness to declare done. Each one means: re-read SKILL.md stages 5–6 and slow down.

## Ending a long task
Before the final report: diff-review EVERYTHING changed since start against **Task (verbatim)** and **Done means**; rerun the full verify suite one last time (what passed at step 3 can be broken by step 12); reconcile every unchecked plan item — done, dropped (say why), or remaining (say so).
