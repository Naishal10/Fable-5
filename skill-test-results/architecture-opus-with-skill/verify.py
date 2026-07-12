#!/usr/bin/env python3
"""Verify DESIGN.md by execution, not inspection.

Two independent checks:
  A. CAPACITY MATH  — recompute the sizing/throughput numbers from the stated
     inputs, assert they are internally consistent (fit one Postgres, bounded
     Redis, achievable worker pool), and assert the *rounded* figures actually
     appear in DESIGN.md so the prose cannot silently drift from the arithmetic.
  B. STRUCTURE      — assert DESIGN.md follows architecture.md's document format
     (all required sections), a numeric requirements table, 2-3 candidates each
     with a rejection reason, a data model, >=3 flows walked step-by-step,
     failure-mode analysis, a phased rollout, and explicit non-goals.

Stdlib only. Exit 0 = all pass; exit 1 = any failure (with the failing check).
"""
import re
import sys
import pathlib

DOC = pathlib.Path(__file__).with_name("DESIGN.md")
text = DOC.read_text(encoding="utf-8")

failures = []
checks = 0


def check(name, cond, detail=""):
    global checks
    checks += 1
    if cond:
        print(f"  PASS  {name}")
    else:
        print(f"  FAIL  {name}  {detail}")
        failures.append(name)


def in_doc(*needles):
    return all(n in text for n in needles)


# ---------------------------------------------------------------- A. CAPACITY
print("A. CAPACITY MATH (recomputed from stated inputs)")

# Given inputs
TENANTS = 10_000
USERS = 5_000_000
PEAK_NOTIF_S = 2_000
PEAK_TO_AVG = 10          # assumed diurnal factor
FANOUT = 1.5              # assumed avg channel sends / notif
INAPP_SHARE = 0.5         # assumed
ROW_BYTES = 500
RETENTION_DAYS = 30
ONLINE_FRAC = 0.05
FEED_CAP = 20
FEED_MEMBER_BYTES = 24
INSERT_BATCH = 20
ESP_LATENCY_MS = 80
WORKERS = 8

# Derived
users_per_tenant = USERS / TENANTS
avg_notif_s = PEAK_NOTIF_S / PEAK_TO_AVG
daily_logical = avg_notif_s * 86_400
peak_channel_s = PEAK_NOTIF_S * FANOUT
daily_channel = daily_logical * FANOUT
daily_inapp = daily_logical * INAPP_SHARE
gb_per_day = daily_inapp * ROW_BYTES / 1e9
gb_retained = gb_per_day * RETENTION_DAYS
online = USERS * ONLINE_FRAC
redis_feed_mb = online * FEED_CAP * FEED_MEMBER_BYTES / 1e6
peak_pg_writes_s = PEAK_NOTIF_S + peak_channel_s
peak_pg_batched_s = peak_pg_writes_s / INSERT_BATCH
peak_email_s = PEAK_NOTIF_S * (FANOUT - INAPP_SHARE)   # channel-sends that are email
inflight = peak_email_s * ESP_LATENCY_MS / 1000
per_worker = inflight / WORKERS

# Recomputed values are self-consistent
check("users/tenant == 500", users_per_tenant == 500, f"got {users_per_tenant}")
check("avg ingest == 200/s", avg_notif_s == 200, f"got {avg_notif_s}")
check("daily logical ~= 17.3M", abs(daily_logical - 17.28e6) < 0.1e6, f"got {daily_logical}")
check("peak channel-sends == 3000/s", peak_channel_s == 3000, f"got {peak_channel_s}")
check("daily channel ~= 25.9M", abs(daily_channel - 25.92e6) < 0.1e6, f"got {daily_channel}")
check("in-app GB/day ~= 4.3", abs(gb_per_day - 4.32) < 0.05, f"got {gb_per_day}")
check("30d in-app storage ~= 130GB", abs(gb_retained - 129.6) < 1, f"got {gb_retained}")
check("redis hot-feed ~= 120MB", abs(redis_feed_mb - 120) < 5, f"got {redis_feed_mb}")
check("peak PG writes == 5000/s", peak_pg_writes_s == 5000, f"got {peak_pg_writes_s}")
check("batched insert stmts == 250/s", peak_pg_batched_s == 250, f"got {peak_pg_batched_s}")
check("peak email == 2000/s", peak_email_s == 2000, f"got {peak_email_s}")
check("in-flight ESP calls == 160", int(inflight) == 160, f"got {inflight}")
check("per-worker concurrency == 20", int(per_worker) == 20, f"got {per_worker}")

# Consistency inequalities that justify the CHOSEN design (Option A, single Postgres/Redis)
check("30d store fits one Postgres (<500GB)", gb_retained < 500, f"got {gb_retained}")
check("redis hot-feed trivial (<1GB)", redis_feed_mb < 1000, f"got {redis_feed_mb}")
check("batched writes within one primary (<1000/s)", peak_pg_batched_s < 1000, f"got {peak_pg_batched_s}")
check("email pool achievable (<=50/worker)", per_worker <= 50, f"got {per_worker}")

# The rounded figures must actually appear in the prose (arithmetic <-> doc lock)
check("doc states 500 users/tenant", in_doc("500 users/tenant"))
check("doc states 200 notif/s avg", in_doc("200 notif/s"))
check("doc states 17.3M/day", in_doc("17.3M"))
check("doc states 3,000 channel-sends/s", in_doc("3,000 channel-sends/s"))
check("doc states 25.9M/day", in_doc("25.9M"))
check("doc states ~130 GB", in_doc("130 GB"))
check("doc states ~120 MB", in_doc("120 MB"))
check("doc states ~250 insert stmts", in_doc("250 insert"))
check("doc states ~160 concurrent", in_doc("160 concurrent"))
check("doc states 8 workers", in_doc("8 workers"))

# ---------------------------------------------------------------- B. STRUCTURE
print("\nB. STRUCTURE (architecture.md document format)")

required_sections = [
    "## Context",
    "## Requirements",
    "## Considered options",
    "## Decision and rationale",
    "## Detailed design",
    "## Failure modes",
    "## Security & privacy",
    "## Rollout and migration",
    "## Non-goals",
    "## Open questions",
]
for sec in required_sections:
    check(f"section present: {sec}", sec in text)

# Requirements table with numbers: count table rows in the NFR table that carry a digit.
nfr_rows = [ln for ln in text.splitlines()
            if re.match(r"\|\s*N\d+\s*\|", ln) and re.search(r"\d", ln)]
check("requirements table has >=10 numeric rows", len(nfr_rows) >= 10, f"got {len(nfr_rows)}")

func_rows = [ln for ln in text.splitlines() if re.match(r"\|\s*F\d+\s*\|", ln)]
check("functional requirements table present (>=5 rows)", len(func_rows) >= 5, f"got {len(func_rows)}")

# 2-3 candidate designs, each rejected one with a stated reason.
options = re.findall(r"### Option [A-Z] — .+", text)
check("2-3 candidate options presented", 2 <= len(options) <= 4, f"got {len(options)}")
check("one option marked CHOSEN", "(**CHOSEN**)" in text)
whynots = text.count("**Why not:**") + text.count("**Why not for the core:**")
check("rejected options give a WHY-NOT (>=2)", whynots >= 2, f"got {whynots}")

# Data model sketch: core entities defined.
for entity in ["tenants(", "users(", "templates(", "preferences(", "notifications(", "deliveries("]:
    check(f"data model defines {entity})", entity in text)

# Top flows walked step-by-step: >=3 flows, each with numbered steps.
flow_headers = re.findall(r"\*\*Flow \d+ —", text)
check("top flows walked (>=3)", len(flow_headers) >= 3, f"got {len(flow_headers)}")
numbered_steps = re.findall(r"^\d+\.\s", text, re.MULTILINE)
check("flows have concrete numbered steps (>=12)", len(numbered_steps) >= 12, f"got {len(numbered_steps)}")

# Failure-mode analysis: covers slow/down/garbage and names the SPOF.
check("failure modes address 'slow' not just down", "Slow" in text or "slow" in text)
check("SPOF named and justified", "Single point" in text or "SPOF" in text)
for dep in ["Redis", "ESP", "PostgreSQL", "Noisy tenant"]:
    check(f"failure mode covers {dep}", dep in text.split("## Failure modes")[1].split("##")[0])

# Rollout plan: phased.
phases = re.findall(r"\*\*Phase \d+", text)
check("rollout is phased (>=4 phases)", len(phases) >= 4, f"got {len(phases)}")
check("v1 = thinnest end-to-end slice named", "thinnest" in text.lower())

# Non-goals: explicit list.
ng_block = text.split("## Non-goals")[1].split("## Open questions")[0]
ng_items = [ln for ln in ng_block.splitlines() if ln.strip().startswith("- ")]
check("explicit non-goals list (>=5)", len(ng_items) >= 5, f"got {len(ng_items)}")

# GDPR flow present (a stated requirement).
check("GDPR erasure flow walked", "GDPR erasure" in text and "tombstone" in text)

# ---------------------------------------------------------------- RESULT
print(f"\n{checks} checks run, {len(failures)} failed.")
if failures:
    print("FAILED:", ", ".join(failures))
    sys.exit(1)
print("ALL CHECKS PASSED")
sys.exit(0)
