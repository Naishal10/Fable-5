# Code Review & Technical Writing Bar

## Code review — procedure
1. **Gather intent first**: the PR description, linked issue, or stated goal. You review against what the change is SUPPOSED to do; without that you're only proofreading.
2. **Read the diff twice**: once forward for intent (does the approach make sense?), once hostile for defects (the order-of-scrutiny below).
3. **Leave the diff**: read the callers of changed signatures, the other readers of changed state, the tests that should have changed but didn't. Bugs live where the diff meets unchanged code.
4. **Verify claims by execution where possible**: run the tests, run the repro, check the migration against a real schema. A review that only read is a weaker review — say which kind you did.
5. **Report findings ranked by severity**, each with file:line and a concrete failure scenario.

Order of scrutiny — spend attention where damage lives:
1. **Correctness**: trace the changed logic with concrete values, especially boundaries (empty, zero, max, concurrent). Check the diff's SURROUNDINGS — callers of a changed signature, other readers of changed state; bugs live where the diff meets unchanged code.
2. **Data safety**: migrations, deletes, shared-state writes, transaction boundaries.
3. **Security**: new inputs validated? auth on new routes? secrets? injection?
4. **Failure paths**: what happens when the new code's dependencies fail? Any swallowed errors?
5. **Tests**: do they pin the new behavior — would they fail if the logic regressed?
6. Only then style — and only where the project has a stated convention.

Rules:
- VERIFY before claiming: read the called function, check who else calls it, confirm the failure scenario is reachable with real inputs. A wrong review comment costs more trust than ten right ones earn.
- Every finding: file:line, the concrete failure scenario ("empty list → IndexError at line 40"), and severity. No vague "consider improving".
- Distinguish [blocking] correctness/security from [suggestion] taste. Don't demand rewrites of working code to your aesthetic.
- Say what's good too — reviewers who only find fault train authors to hide things.
- Missing tests for changed behavior is itself a finding.

## Git & PR hygiene (when authoring changes for review)
- Commits are semantic units: one intent per commit, message says WHY when the diff can't. Mechanical changes (renames, formatting) separated from semantic ones so each is reviewable.
- PR sized for a human: if it can't be reviewed in ~20 minutes, it should have been sliced. The description states intent, approach, what was verified (and how), and known limitations — reviewers should never have to reverse-engineer why.
- Never commit: secrets, debug leftovers, commented-out code, generated files the repo ignores, or unrelated fixes hitchhiking along.
- Conflict resolution is code authorship: after resolving, re-run verification — a syntactically clean merge can still be semantically wrong.

## Technical writing (README, docs, ADRs, runbooks)
- Audience first: what does the reader already know, and what must they be able to DO after reading? Write for the newcomer at 3am, not for the author.
- Lead with the point: what this is, in one sentence, then how to use it. Background and rationale come after, never before.
- READMEs earn their length: what it is → quickstart (copy-pasteable and TESTED — actually run your own instructions) → configuration → common tasks → troubleshooting. Delete aspirational boilerplate no one wrote for real.
- Every code sample runs as pasted. Commands show expected output when the output matters. Placeholders look like placeholders (`<your-api-key>`).
- ADRs: context (the forces in play) → decision in active voice ("We will…") → consequences, including the bad ones. An ADR with no downsides is marketing.
- Runbooks: numbered steps, exact commands, decision points as if/then, "how to know it worked" after every step, escalation path at the bottom.
- Docs live near the code they describe. Stale docs are worse than none: when changing behavior, grep the docs for the old behavior and update or delete.
- Prose rules: short sentences; concrete nouns over abstractions; no filler ("simply", "just", "note that"); acronyms defined on first use; tables for enumerable facts, prose for reasoning.
