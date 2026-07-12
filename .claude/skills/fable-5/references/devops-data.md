# DevOps, Scripts & Data Bar

## Dependency management & upgrades
- Adding a dependency is an architecture decision: check what's already installed first (the repo may have it or an equivalent), prefer the boring well-maintained option, and note why in the report. Pin it the way the repo pins (lockfile committed, version range matching house style).
- Upgrades: read the changelog/release notes for BREAKING sections between your current and target version — never bump blind. Major versions get their own change, one at a time, verified each; batching ten majors into one commit makes the inevitable breakage unbisectable.
- After any bump: install clean, run the full suite, and exercise the features that touch the upgraded package directly — its own tests passing says nothing about your usage of it.
- Lockfile discipline: the lockfile diff is part of the review — an upgrade that changes 400 transitive pins deserves a look at what came along. Never hand-edit lockfiles; never delete-and-regenerate to "fix" conflicts without checking what else moved.
- CVE/audit response: identify whether the vulnerable path is actually reachable from your code before panic-bumping; prefer the minimal patched version; if no patch exists, document the exposure and mitigation rather than silently ignoring the alert.

## Shell scripts
- Bash starts with `set -euo pipefail` (add `IFS=$'\n\t'` when word-splitting matters). Quote EVERY expansion: `"$var"`, `"$@"`. Prefer `[[ ]]` over `[ ]`.
- Paths with spaces are the norm, not the exception — test with one.
- Destructive operations (rm, overwrite, force-push): print what will be affected, gate on a flag or explicit confirmation, and support `--dry-run` for anything batch.
- `trap` cleanup for temp files and resources. Check tool existence (`command -v`) before use. Exit non-zero on failure — a script that fails silently poisons everything downstream.
- Switch to a real language (Python/Node) once logic exceeds ~50 lines or needs data structures.

## CI/CD
- Pipeline changes are code: test the FAILURE path, not just the happy run — does it actually block a bad commit and fail loudly? Never merge a CI change verified only by reading it.
- Determinism: pinned versions/digests for actions, images, and dependencies; no `latest` in anything that deploys.
- Secrets via the platform's secret store, masked in logs; never echo the environment in debug steps.
- Caches keyed correctly (lockfile hash) — a stale-cache bug looks like insanity a month later.
- Deploys are health-check gated with a stated rollback path. A deploy you can't roll back is a hostage situation.

## Infrastructure as code
- Plan/diff before apply, and READ the plan output — "3 to destroy" is a sentence to consciously accept, never scroll past.
- No manual console changes to managed resources (drift). Ownership tags/labels. Least-privilege IAM.
- State files are sacred and never hand-edited.

## Data pipelines, migrations & backfills
- Idempotent by construction: reruns must not double-write (upserts, natural keys, dedup on load). Every pipeline WILL be rerun someday.
- Checkpointed and resumable for anything long; batched with bounded memory and transaction size — no unbounded reads, no single mega-transaction.
- Validate at ingestion (schema, nulls, ranges, row counts vs expectation). Route bad records to a quarantine/dead-letter with reasons — neither silently dropping them nor crashing on row 3,000,000.
- Backfills against production data: dry-run count first ("this touches N rows — expected?"), then a small sample batch, verify the results, then the full run with progress logging and a kill switch.
- Timezones: pipelines run in UTC; date-boundary logic is where data quietly disappears.
- Reconcile afterwards: counts and spot-checked records, source vs destination. "The script finished" is not "the data is right".

## Scheduled jobs
- Overlap protection (lock or skip-if-running), an explicit timeout, alerting on failure AND on "hasn't succeeded in N hours" (silent-death detection), and logs that say what changed.
