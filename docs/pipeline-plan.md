# FoodDash continuous-testing plan

## Application and authorization

This project adapts the FoodDash Mini Checkout practice page into a small local e-shop test target. The app and its CI runner are the only authorized scan and load-test targets. ZAP runs its passive baseline mode only. k6 calls only the local read-only `/api/health` and `/api/products` endpoints. All product, coupon and order values are fictional; no real payment, customer record, or external host is used.

The app has no persistent database. Product data and demo orders live in process memory and reset when the server restarts. A PostgreSQL service is therefore unnecessary for these checks. This design is for a practice pipeline, not a production commerce backend.

## Events and job plan

| Event | Jobs | Reason |
|---|---|---|
| `pull_request` targeting `main` | `api-tests`, `ui-tests`, `perf-smoke`, `security-zap`, `quality-gate` | Run all merge-blocking checks against the proposed change. Upload reports even when a check fails. Do not publish Pages from a pull request. |
| Push to `main` | Same gates, bounded 10-VU load profile, then `publish-report` after a green gate | Recheck the merged source and publish the UI HTML report for this successful main run. |
| `workflow_dispatch` | Same gates and bounded load profile; no Pages deployment | Support a deliberate full run without publishing a manual experiment. |

Each test job installs from the lockfile with `npm ci`, then starts the local app. API and browser checks run on separate GitHub-hosted runners. Performance and security jobs start their own app copy because runners do not share processes or files. Failed-job reports are uploaded before the final gate evaluates results. The jobs run independently to keep feedback time bounded; `quality-gate` always runs after them and fails if any required result is not `success` (including a skipped or cancelled job). The independent jobs also make each gate's failure visible on its own (a deliberate UI/API failure, a k6 threshold breach, or a ZAP FAIL rule) rather than hiding it behind a serial dependency.

**Pull-request duration (measured):** PR #1 (ZAP workspace fix, same four gate jobs) completed in ~2m 25s wall-clock from run creation to all jobs finished (run https://github.com/EngAhmedMohamedA/food-dash-shopgate-pipeline/actions/runs/46670202779, created 23:06:06Z, updated 23:08:31Z). The parallel layout keeps PR feedback close to the slowest single job instead of the sum of all jobs.

## Gates and thresholds

| Gate | Check | Pass condition | Known limit |
|---|---|---|---|
| API | Playwright API project | Catalog, coupon, order totals, shipping boundary and invalid input behave as specified | In-memory practice API only; no database or payment provider |
| UI | Playwright Chromium project | Menu, basket, shipping, coupon and demo checkout flow pass | One browser project and focused smoke coverage |
| Performance | k6 smoke: 2 VUs for 30 seconds | `http_req_failed rate<0.01`, `checks rate>0.99`, global p95 < 500 ms, global p99 < 1000 ms, and tagged p95 < 500 ms for each read-only endpoint | A small shared GitHub runner is not a production capacity measurement |
| Security | OWASP ZAP passive baseline | No rule configured as `FAIL` fires; exit 0 passes, exit 2 (WARN only) passes with triage, exit 1 or 3 fails | Passive coverage sees only reachable pages and does not prove security |
| Merge | `quality-gate` | API, UI, k6 and ZAP jobs all finish `success` | Reports the four job results; it does not run extra tests |

The separate `perf/load.js` profile uses at most 10 VUs for one minute and runs only on a push to `main` or manual dispatch. It uses the same agreed thresholds; a threshold is changed only with a written reason and recorded measurements.

## Secrets and least privilege

`DEMO_TOKEN` is a disposable cleanup credential for synthetic orders. It is read through `requireEnv` in tests and the server checks it only for deleting a test order. The GitHub secret is mapped only to the Playwright test steps that need cleanup. Secret values never belong in source, reports, screenshots or logs. `.env` is ignored; `.env.example` lists variable names and safe local defaults.

**Missing-secret behavior (recorded):** when `DEMO_TOKEN` is not available, the protected cleanup test is skipped (`test.skip(!process.env.DEMO_TOKEN, ...)` in `tests/api/shop.spec.ts` and the UI cleanup hook returns early). The test run still passes because the cleanup is for synthetic in-memory orders that disappear when the app process stops; the gate fails only on real test failures, not on a missing disposable cleanup token. A local verification run with `DEMO_TOKEN` unset produced: `1 skipped` (cleanup-protected check) and the remaining API tests passed.

The workflow has `contents: read` globally. Only the Pages deployment job receives `pages: write` and `id-token: write`, with a `github-pages` environment. Pages is enabled through GitHub Actions. The deployment job runs only on a successful push to `main`.

## ZAP WARN decision

The workflow and local command pass `--autooff` so the baseline CLI's documented exit values drive the gate: 0 means no FAIL/WARN, 2 means WARN-only, 1 means a rule marked `FAIL` fired, and 3 means the scan did not complete. Exit code 2 is allowed only when every actual alert is recorded with its plugin ID, risk, reproduction evidence, decision and follow-up in `zap-triage.md`. Codes 1 and 3 fail the job. No exit code is treated as success without reading the report.

## Hosted verification and remaining evidence

The repository is public and its `main` branch has an active ruleset requiring a pull request, the `quality-gate` check and an up-to-date branch, with no bypass. This is a solo-developer repository, so required approvals are not configured (a self-approval rule would block the only maintainer); the merge gate is enforced by the required `quality-gate` status check and up-to-date branch requirement. Main run #7 passed API, UI, k6, ZAP and the quality gate, then published the report artifact. The Pages report URL https://engahmedmohameda.github.io/food-dash-shopgate-pipeline/ was verified to return HTTP 200 after the report-root fix.

The assignment's three seeded-fault PR demonstrations are recorded in this repository's PR history (see `evidence/README.md`): a UI/API regression PR, an impossible k6 threshold PR (exit code 99), and a ZAP FAIL-rule PR (exit code 1). Each shows a blocked required gate and a fixed green result before/without merge.
