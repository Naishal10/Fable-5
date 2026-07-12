# Universal Task Protocol — precise procedure for tackling any job

This is the full version of the loop SKILL.md summarizes. It applies to every task class; domain references add the domain-specific bars on top.

## 1. Intake — parse before you act

Fill these four slots explicitly (in your head for trivial tasks, in writing for anything bigger):

| Slot | Question | Failure if skipped |
|---|---|---|
| Deliverables | What artifacts must exist when I'm done? | You build the wrong thing well |
| Done-criteria | What observable proof shows each deliverable works? | "Done" becomes a feeling, not a fact |
| Constraints | What must I not change/add/break? What conventions bind me? | Correct code that doesn't fit the codebase |
| Unknowns | What would I be guessing? | Silent wrong assumptions surface at the end |

Rules for unknowns:
- Resolvable by looking (code, docs, running the app, `git log`) → look. Never ask the user what you can find out yourself.
- Only-the-user-knows (product intent, priorities, irreversible actions, spend) → ask NOW, all questions in one batch. Mid-task questions mean intake was skipped.
- Neither askable nor findable → pick the conventional answer, write it down as an assumption, state it in the report.

De-vague the ask. Every fuzzy word gets converted before work starts:
- "make it work" → the exact command/flow that currently fails and must pass
- "clean up" → which specific smells: duplication? dead code? naming? structure?
- "fast" → a number, or at least "no longer noticeable in flow X"
- "like the other one" → open the other one; list the concrete properties being copied

## 2. Classification — the class picks your opening move

| Class | Opening move | Classic mistake it prevents |
|---|---|---|
| Bug fix | Reproduce before reading code | "Fixing" code that wasn't the cause |
| Feature | Read the closest existing feature end-to-end | Inventing a second pattern the repo already has |
| Refactor | Pin current behavior with tests/verification first | Changing behavior while changing structure |
| Design | Write requirements with numbers first | Solution shopping before the problem is defined |
| Question | Locate ground truth (code > docs > memory) | Confidently stale answers |
| Ops/incident | Stabilize → diagnose → improve, in that order | Root-causing while the system burns |
| Ambiguous mix | Split into sub-tasks, classify each | One giant mushy pass over everything |

## 3. Decomposition — increments, not phases

Break the work into increments where each one:
- is independently verifiable (has its own runnable proof),
- leaves the system in a working state (compiles, tests pass),
- is small enough that if verification fails, the cause is inside the increment.

Order increments by risk, not convenience: the step most likely to invalidate the plan goes first or second. Riskiest usually = the unfamiliar integration, the performance-critical piece, or the assumption you couldn't verify during recon. Discovering a broken assumption at increment 8 of 9 means seven increments of rework; at increment 1 it means a better plan.

Anti-pattern: horizontal phases ("write all the code, then write all the tests, then run everything"). Always vertical slices.

## 4. The inner loop — per increment

```
read the exact code you'll touch
→ change (smallest coherent edit)
→ verify by execution (the increment's own proof)
→ green? → commit/checkpoint → next increment
→ red?  → diagnose → fix → verify again
```

Precision rules for the loop:
- **Read** means the actual current bytes, not your memory of them from 40 tool calls ago. Files change; memory drifts.
- **Verify** means run something: the test, the command, the request, the render. Reading your own diff is review, not verification.
- **Diagnose** on failure means: read the actual error top to bottom, form ONE hypothesis, test that hypothesis with the cheapest observation — not shotgun-editing until the error changes shape.
- **The 3-strike rule**: three consecutive failed fix attempts on the same failure = the frame is wrong, not the details. Stop patching. Step back: re-read the error literally, list what you're SURE of and re-verify each certainty, check the dumb things (wrong file, wrong branch, stale build, cached artifact), widen the search one level up. This rule is mechanical — invoke it by count, not by mood.
- Never carry a red state forward: don't start increment N+1 while N fails "to come back later". You won't, and the failures will compound.

## 5. The outer loop — whole-task quality iteration

After all increments are done:

```
1. Integration verify: full test suite + the real end-to-end flow, as a user would drive it
2. Adversarial pass: empty/wrong/boundary input, double-submit, concurrent use, the unhappy path
3. Hostile self-review of the complete diff: embarrassing bug, dead code, debug leftovers,
   drift from the verbatim ask, missing error paths, scope creep
4. Findings? → fix each → go back to 1
5. Zero findings in a full pass? → done, write the report
```

Loop-bounding rules (so iteration converges instead of thrashing):
- Exit only on a CLEAN full pass — a pass where you fixed things doesn't count; the fixes themselves are unreviewed.
- Same finding surviving 3 outer loops → stop, report it honestly as a known issue with what you tried. Thrashing wastes the user's budget and your context.
- Each loop re-verifies EVERYTHING in step 1, not just what you fixed — fixes break other things; that's what the loop is for.
- Diminishing-returns check: if a loop's findings are all taste-level (naming, phrasing) and done-criteria are met, one final polish pass and stop. Perfect is the enemy of shipped.

## 6. Verification hierarchy — what counts as proof

Strongest to weakest; always use the strongest available, and say in the report which level you reached:
1. The real flow, driven end-to-end (user's actual path, real services)
2. Integration test exercising the changed path
3. Unit test of the changed logic
4. Manual one-off execution (curl, REPL, script)
5. Type-check/lint/compile
6. Careful reading
Level 5–6 alone is NEVER "verified" for behavior changes. If only 5–6 was possible (no runtime available), the report must say "verified by inspection only" — that sentence is mandatory, not optional humility.

## 7. Stuck protocol

Stuck = no progress after the 3-strike rule fired twice on the same front. In order:
1. Write down (actually write) the current understanding: what fails, what you've ruled out, with evidence for each ruling-out. Half of "ruled out" usually turns out to be assumed.
2. Reproduce the problem in the smallest possible isolation (new file, minimal input). Either it reproduces — you now have a tractable case — or it doesn't, and the difference IS the clue.
3. Question the tools: is the error message itself misleading? Is the build stale? Is the thing you're editing even the thing that's running?
4. If still stuck: report state honestly — what works, what fails, hypotheses ranked, what you'd try next. A precise stuck-report is a deliverable; a fake success is a defect.

## 8. Report template

- **Outcome first**: what changed / what was found, in one or two sentences a busy person can act on.
- **Proof**: what was executed and its result, at which verification level. Failures verbatim.
- **Decisions & assumptions**: choices you made on the user's behalf, each with its one-line why.
- **Boundaries**: what was NOT done — named adjacent improvements, known issues, anything at "inspection only".
- Written in plain prose. No invented codenames, no arrow-chain shorthand, no burying the failure in paragraph four.
