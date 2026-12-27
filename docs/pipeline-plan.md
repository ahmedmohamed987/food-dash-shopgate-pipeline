# FoodDash continuous-testing plan

## Target and authorization

FoodDash Mini Checkout is this repository’s own synthetic e-shop target. It exposes a local menu, coupon and demo-order flow. Orders are in process memory, disappear when the server stops, and do not charge a payment method. The course ZIP inspected for this task contains the MergeGuard booking app, not an e-shop; it is not used as a scan target. k6 and ZAP target only the local app started by this repository and its GitHub runner copy.

## Event and job plan

| Event | Jobs | Reason |
|---|---|---|
| Pull request to `main` | API Playwright, UI Playwright, k6 smoke, passive ZAP, quality gate | Exercise each merge gate, retain artifacts on failures, and block on any result that is not success. |
| Push to `main` | Same checks plus bounded load profile, then Pages publish after green gate | Recheck merged code and publish the UI report only from main. |
| Manual dispatch | Same checks and bounded load profile; no Pages publish | Support a deliberate full check without deploying the report. |

Each job starts its own local app because GitHub-hosted jobs do not share processes. Jobs run in parallel for shorter feedback. `quality-gate` uses `always()` and fails on failure, cancellation, or skip. Only the Pages deployment job has `pages: write` and `id-token: write`; workflow default is `contents: read`.

## Checks and boundaries

| Gate | Pass condition | Boundary |
|---|---|---|
| API/UI | Playwright tests pass on the API and Chromium UI projects | Focused practice-store coverage, not production or cross-browser proof |
| k6 | 2 VUs for 30 seconds; failed request rate <1%, checks >99%, overall p95 <500 ms and p99 <1000 ms; tagged endpoint p95 <500 ms | Read-only `/api/health` and `/api/products` on a shared runner |
| ZAP | Passive baseline: exit 0 passes; exit 2 passes only with warnings triaged; exit 1 and 3 fail | Responses seen by baseline scan only; this is not a penetration test |
| Quality gate | API, UI, perf, and ZAP each finish `success` | Aggregates job status and runs no extra test |

The separate `perf/load.js` profile is bounded to 10 VUs for one minute and runs only on push to main or manual dispatch. It is not the PR smoke gate.

## Credentials

`DEMO_TOKEN` is a disposable credential for synthetic-order cleanup. It is mapped only to the API/UI test steps. The workflow preflight and Playwright `beforeAll` both fail with `Required environment variable DEMO_TOKEN is not set.` when it is absent. `.env.example` contains a fake local-only value; `.env` is ignored. Do not put a real token in source, artifacts, screenshots, or explanations.

## ZAP exit decisions

`zap/baseline.conf` marks rule 10021 as `FAIL`. ZAP exit 0 passes; exit 2 (warnings only) is allowed only after each warning is captured and triaged; exit 1 means a FAIL rule fired and fails the job; exit 3 means the scan did not complete and fails the job. An incomplete scan is never recorded as a pass.

## Evidence status (checked 2026-12-27)

The repository has an actual successful main run at [47792684765](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/47792684765). Seeded-fault PRs #1–#3 and observed job results are listed in `evidence/README.md`. PR #2 has a red run and a green repair run. PR #1 and PR #3 do not yet have green repair runs; they remain open. This plan does not claim those demonstrations complete.

The current branch-protection state and screenshot were not available for independent confirmation. Settings should require a PR, up-to-date branch, and `quality-gate` check with bypass disabled. Required approvals can be omitted for a solo maintainer. Do not mark this configuration evidenced until the settings screenshot is saved.

The older run IDs 46666594633, 46669572230, 46670202779, 46670584326 and 46670812409 are not present under the current public repository’s Actions API. Any prior notes that cite them should be treated as unmatched historical notes, not evidence for this repository.