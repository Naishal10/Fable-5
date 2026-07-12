# Refactoring Bar

A refactor changes structure while provably preserving behavior. If behavior changes, it's not a refactor — it's a rewrite wearing a disguise, and it gets reviewed like one.

## Procedure — restructuring safely, step by step

1. **Pin current behavior FIRST.** Before touching structure, establish the proof you'll re-run after every step: the existing test suite if it covers the code, or characterization tests you write now if it doesn't (call the code with representative + boundary inputs, assert whatever it CURRENTLY does — bugs included; write the current behavior down, fix bugs in a separate change).
2. **Map the blast radius.** Every caller, every implementer/override, every reflective or string-based reference (DI containers, route tables, serialization, templates) of what you'll move or rename. Grep beats memory; the string-based references are the ones type systems and IDEs miss.
3. **Plan reversible steps.** Decompose so the code compiles and the proof passes after EVERY step, and any single step can be abandoned without unwinding the others. If a step can't be made safe in one move (public API rename), use expand → migrate → contract: add the new alongside the old, migrate callers incrementally, delete the old only when nothing references it.
4. **Separate mechanical from semantic.** Renames, moves, and extract-function are mechanical — do them with tooling (LSP rename, IDE refactor) where possible, and keep them in their own steps/commits. Logic restructuring is semantic — it gets its own step with extra review. A diff that mixes both is unreviewable: the mechanical noise hides the semantic risk.
5. **Inner loop per step**: apply → compile/lint → run the pinned proof → green? next step; red? the step changed behavior — fix or revert THAT step before proceeding. Never carry a red state into the next step.
6. **Sweep the corpses.** After the last step: dead code, orphaned files, stale imports, comments describing the old structure, docs naming the old API. Grep for every old name — zero hits or explained hits.
7. **Outer loop**: full suite + real-flow verification + hostile diff review (is any behavior change hiding in here? any accidental API change — parameter order, default values, error types, nullability?). Findings → fix → re-verify until a pass is clean.

## Rules
- **No drive-by features or fixes.** Behavior improvements discovered mid-refactor are recorded and reported, not slipped in. One change, one intent.
- **Interfaces are the risk.** Changing a signature, return shape, error type, or event payload isn't refactoring for your callers — it's a breaking change; treat it with the expand→migrate→contract pattern and say so.
- **Performance is behavior** here: a refactor that turns O(n) into O(n²) or adds queries per call "preserved behavior" only in the demo. Watch loops-over-calls introduced by extraction; re-check any hot path you restructured.
- **Refactor toward a need, not toward beauty.** The justification is a concrete next change made easier, duplication with a bug history, or measured comprehension cost — "I'd have written it differently" is not a reason. If the user asked for cleanup, the smells THEY named define scope (see task-protocol.md de-vaguing).
- **Untested legacy + no time for characterization tests = don't refactor.** Reducing the ask to what can be done safely, and saying so, beats a confident rewrite of unverifiable behavior.

## Verify — refactor exit-check
- Pinned proof green after every step and at the end; full relevant suite green.
- The real flow exercised end-to-end once at the finish.
- Grep for every removed/renamed symbol: no stale references (including strings, configs, docs).
- Diff review confirms: no signature/default/error-type changes beyond the announced ones, no logic edits smuggled into mechanical steps.
