# Debugging Bar

The goal is the root cause — proven, fixed, and pinned by a test. Not a change that makes the symptom go away.

## Procedure — the debugging loop

```
reproduce → observe → hypothesize → test ONE hypothesis → narrowed?
   ├─ yes → repeat from observe, on the narrowed space
   └─ no  → next hypothesis; 3 failures → escalation protocol below
found root cause → prove it → pin with failing test → fix → verify → sweep siblings
```

1. **Reproduce first.** A bug you can't trigger, you can't verify fixed. Get the exact failing input/steps into a command or test you can rerun in seconds — that command is your instrument for the whole session. Can't reproduce → gather evidence (logs, versions, timing, data, environment diffs) until you can; simulate only as a last resort, and say so in the report.
2. **Read the actual error.** The full message, the full stack, and the FIRST error — later ones are usually cascade. Line numbers and messages are evidence, not decoration. Half of all debugging time is wasted by skimming the error and guessing.
3. **Localize before theorizing.** Establish the last place the data/state is known-good and the first place it's known-bad. Everything outside that window is out of scope. Shrink the window by checking the midpoint (binary search over layers: request → handler → service → query → row).
4. **State hypotheses, then test ONE.** List plausible causes ranked by likelihood × cheapness-to-check. Design the observation that cuts the space in half. Change NOTHING while observing — observation and modification are different modes; mixing them destroys evidence.
5. **Instrument over guess.** Targeted logging, asserts, or a debugger at the boundary under test. Print the actual values — the bug is usually in a value you were sure about. Remove instrumentation afterwards.
6. **Root cause, not first cause.** When you find the broken line, keep asking "why was that possible?" until you reach a broken assumption or design decision. The fix belongs where the assumption broke — not where the exception happened to surface.
7. **Prove it before fixing it.** You should be able to predict: "if I change X, the repro will pass, and here's why." If the fix is a shrug ("maybe this helps"), you haven't found it.
8. **Fix and pin.** Write the regression test first and watch it FAIL on unfixed code — a regression test that never failed proves nothing. Apply the fix, watch it pass, rerun the original reproduction, then run the surrounding suite for collateral damage.
9. **Sweep for siblings.** The same wrong assumption usually lives elsewhere — grep for the pattern. Fix siblings only when they are within the scope of the ask (or trivially co-located with your fix); otherwise report them precisely (file:line, same failure mode) so the user can decide. Silent sibling-fixing is scope creep; silent sibling-ignoring is negligence.

## Rules
- Never fix by coincidence: if you don't know WHY the change fixes it, it isn't fixed — keep digging.
- Never widen a try/except, add a null-check, add a retry, or add a sleep to make a symptom vanish without explaining the cause it papers over.
- Two changes at once teach you nothing — revert to known-bad between experiments. Keep a scratch list of what you've tried and what each attempt ruled out; without it you'll re-try attempt #1 an hour later.
- Trust the evidence over the documentation, the comments, and your model of the code. When evidence and mental model disagree, the model is wrong.

## Escalation protocol (fires mechanically after 3 failed hypotheses)
1. Stop. Re-read the error literally, word by word — is it saying something different from what you've been treating it as?
2. Write down everything you're SURE of, then actually verify each item. The bug lives inside one of your certainties: right file? right branch? right environment? is the code you're editing the code that's running (stale build, cache, wrong process)?
3. Minimal reproduction: rebuild the failure in the smallest isolated harness possible. Reproduces → tractable case. Doesn't → the difference between harness and reality IS the clue; bisect the difference.
4. Widen one level: the bug may be in the caller, the config, the data, or the tooling — not the function you've been staring at.
5. Still stuck after a second full escalation → write the honest stuck-report (task-protocol.md §7): symptoms, evidence, ruled-out list with proof, ranked remaining hypotheses. That report is a deliverable, not a failure.

## Special cases
- **Heisenbugs (timing/concurrency)**: stop single-stepping — the debugger changes the timing. Add timestamped/thread-id logging and run many iterations to make the race statistical. Suspect: shared mutable state, missing awaits, check-then-act windows.
- **Works-on-my-machine**: diff the environments mechanically (versions, env vars, locale/timezone, data). The difference is finite and findable; guessing is optional.
- **Regression** ("worked before"): `git bisect` beats cleverness. Find the breaking commit; the diff usually names the root cause for you.
- **Intermittent in CI only**: order-dependence between tests, shared state without reset, or real time/network sneaking in. Run the failing test alone, then in the failing order.

## Report format
State: the root cause (the broken assumption), the evidence chain that proves it, the fix and why it sits at the right layer, the regression test (seen failing, then passing), and any sibling occurrences found.
