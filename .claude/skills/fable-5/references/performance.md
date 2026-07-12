# Performance Bar

Optimization without measurement is superstition. The deliverable is a measured before/after under stated conditions — not "should be faster now".

## Procedure — making something faster, step by step

1. **Define the metric and the target.** Which operation, measured how (p50/p95/p99 latency, throughput, memory, bundle size), from whose perspective, and what number counts as done. "Fast" de-vagued into a number is half the task (task-protocol.md). No target from the user → propose one and state it.
2. **Measure the baseline** under realistic conditions: production-like data volume and shape (10 rows hides what 100k reveals), warm vs cold stated, several runs with variance noted — a single run is an anecdote. Record the exact command/scenario so after-measurements are comparable.
3. **Profile before hypothesizing.** Find where the time/memory actually goes: profiler, flame graph, query EXPLAIN/ANALYZE, browser performance panel, network waterfall. The bottleneck is nearly always not where intuition points; guessing costs days, profiling costs minutes.
4. **Attack the biggest cost first**, one change at a time. Common wins by layer, in the order they usually pay:
   - **Algorithmic**: O(n²) hiding in nested loops/lookups (fix with maps/sets), repeated recomputation (memoize), work done then discarded.
   - **I/O counts**: N+1 queries (join/batch), chatty request waterfalls (parallelize/combine), missing indexes (EXPLAIN proves it), unbounded fetches (paginate).
   - **Caching**: only after the above — and every cache added states its invalidation story and stampede behavior (see architecture.md). A cache that's a guess is a correctness bug on a delay.
   - **Payloads**: overfetching columns/fields, oversized images/bundles, missing compression, un-lazy heavy routes.
   - **Concurrency**: parallelize independent I/O; never parallelize into a shared resource that serializes anyway (one DB connection, one lock).
5. **Re-measure after EACH change** with the baseline's exact scenario. Change didn't help → revert it (dead "optimizations" are complexity debt). Helped → keep, record, continue until the target is met.
6. **Verify correctness after every keep**: run the suite + the real flow. Optimizations love to break edge cases (cached staleness, reordered async, skipped validation).
7. **Guard the win**: where the repo supports it, pin the result — a benchmark in CI, a bundle-size budget, a query-count assertion in a test. Unguarded performance regresses silently.
8. **Report**: baseline → after, same conditions, variance included; what changed and why it worked; what was tried and reverted; the target met or the honest distance remaining.

## Rules
- One optimization per measurement cycle — two at once and you don't know which worked (or which broke correctness).
- Respect the hierarchy: an algorithmic fix usually beats a caching layer that papers over it; measure before reaching for infrastructure ("add Redis" is step 4c, not step 1).
- Load testing for server work: ramp to find the knee, not just a single heroic burst; watch p99 and error rate, not just the mean; test WITH realistic data distribution and payload sizes.
- Don't optimize the cold path: code that runs once at startup or for 0.1% of requests earns optimization only with a stated reason (SLA, cost).
- Micro-benchmarks lie: dead-code elimination, JIT warm-up, and unrealistic data shapes make small loops meaningless — benchmark the real operation at the realistic scale.
- Frontend specifics: measure on throttled CPU/network, not your dev machine; layout thrash (read-write-read DOM loops) and unkeyed large-list re-renders before micro-tuning; images and bundles first — they usually dwarf JS execution.

## Verify — performance exit-check
- After-measurement under the SAME recorded conditions as baseline, run multiple times, variance stated.
- Full suite + real flow green after the final state.
- Every added cache has a written invalidation story; every reverted experiment is actually reverted (no zombie flags/config).
- The guard (benchmark/budget/assertion) exists where the repo can host one, or its absence is stated.
