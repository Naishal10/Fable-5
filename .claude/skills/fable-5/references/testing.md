# Testing Bar

Tests exist to catch regressions and document behavior. A test that can't fail on a real bug is decoration.

## Procedure — testing a change, step by step

1. **Discover the house style first**: runner, file layout, naming, fixture/factory patterns, how the suite is invoked. New tests must be indistinguishable in style from existing ones; never import a new framework into someone's repo.
2. **Derive the test list from the contract, not the code**: from the requirements/contract, list the behaviors, the boundaries of every declared bound, and every distinguishable failure mode. Write the list BEFORE reading your implementation — deriving tests from the code you just wrote reproduces its blind spots.
3. **Write the tests; watch each fail-able one fail.** For a bug fix, the regression test MUST be seen failing on unfixed code first. For new behavior, sabotage-check at least the critical tests (step 5).
4. **Run the full relevant suite**, not just your new tests — your change may break someone else's assumptions.
5. **Mutation pass (executable, not vibes)**: in a scratch copy, flip each comparison operator and boundary constant in the validation/logic you wrote; confirm at least one test fails per flip. A surviving flip IS the missing test — write it. Delete the scratch copy after, but paste the command + result into your notes/report so the claim is auditable.
6. **Loop** until the suite is green AND the mutation pass leaves no survivors in the changed logic.

## What to test (priority order)
1. The behavior just added or changed — through its public interface.
2. Boundaries: empty, one, many, exact-max, just-past-max, zero, negative, unicode, huge input.
3. Error paths: invalid input, dependency failure, permission denied — asserting the failure MODE (message/code/resulting state), not merely "it throws".
4. The bug you just fixed (regression pin).
5. Concurrency/ordering, if the code has any.
Skip: framework behavior, trivial getters, third-party libraries, private internals.

## Boundary precision rules
- **Adversarial test data, always**: choose fixtures that would EXPOSE bugs, not avoid them — values where naive implementations diverge (9 vs 10 for lexicographic-vs-numeric, accented/multibyte names, dates that shift across timezones, strings at exact length limits, zero and negative amounts). Convenient data is complicit data: a dataset that happens to contain no zeros cannot catch the zero bug, and it chose not to.
- **Paired assertions are mandatory**: for every numeric limit N enforced anywhere, write BOTH tests — exactly N accepted AND N+1 rejected. A rejection test without its acceptance twin cannot catch an off-by-one (`>` vs `>=` survives it).
- Comparators/sorters with a documented placement rule (nulls last, NaN last, unparseable-dates last) get that rule tested in BOTH directions — a direction multiplier silently inverts push-to-end semantics on descending sort.
- Numeric comparators: include zero, negative, and at least one value pair whose lexicographic and numeric order differ (9 vs 10, 95000 vs 105000).
- Unicode: test both directions of the contract — the accented query against the data AND the unaccented query against accented data; if two features (filter, sort) fold case/accents differently, pin the asymmetry deliberately or unify it.

## Test the contract, not the implementation
- Assert observable outcomes (return values, state changes, emitted calls/events that users depend on), never internals. A correct refactor should not break tests.
- **Never write dual-outcome assertions** ("assert response is 413 OR the connection reset"). A test that passes under both the correct and the broken behavior is decoration — pick the contract and assert it exactly.
- One behavior per test; the name states a fact: `rejects_expired_token`, not `test_token_2`.
- Arrange–Act–Assert, visible in the layout. Shared setup only for the boring common baseline; anything the assertion depends on stays visible IN the test.

## Determinism (zero tolerance)
- No real network. No real clock — inject or fake time. No sleeps as synchronization — await or poll the actual condition. No order-dependence between tests. No shared mutable state without reset.
- Control randomness (seed it or inject it).
- A flaky test is a broken test: fix it or delete it — never retry-until-green.

## Test doubles
- Prefer real implementations in-process (real logic, in-memory or temp-file stores) > fakes > stubs > mocks. Mock ONLY at true boundaries you don't own (network, clock, payment APIs).
- Never mock the thing under test, and never mock so much that the test only proves mocks call each other.
- Assert on a double's interactions only when the interaction IS the contract (exactly one email was sent).

## Suite hygiene
- Fast: unit tests in milliseconds; anything slower lives in a separated tier so the fast loop stays fast.
- Integration tests own their world: ephemeral ports, temp dirs, per-test data, full cleanup — parallel-safe and rerun-safe.
- ALWAYS run the new test and watch it pass. For a bug fix, watch it FAIL first on the unfixed code. Run the surrounding suite before declaring done.

## Coverage judgment
Coverage percentage is a smell-detector, not a target. The real question: "if someone breaks this function's contract tomorrow, which test goes red?" No answer → that's the missing test. The mutation pass in the Procedure is this question made executable.
