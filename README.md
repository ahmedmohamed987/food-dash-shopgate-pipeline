# FoodDash CI Quality Pipeline

This repository adapts the FoodDash Mini Checkout practice page into a small, local e-shop test target. GitHub Actions runs Playwright API and UI checks, a k6 performance smoke test and an authorized OWASP ZAP passive baseline scan. `quality-gate` is the single required merge check. The app uses fictional products, coupons and demo orders; it does not process payments or persist orders.

**Scope note:** the supplied course ZIP contains a booking app rather than the required e-shop. FoodDash is therefore a disclosed practice substitute, not the original ShopGate store. It is an in-memory demo without a database or real payment processing.

[![Build FoodDash CI quality pipeline](https://github.com/EngAhmedMohamedA/food-dash-shopgate-pipeline/actions/workflows/continuous-testing.yml/badge.svg?branch=main)](https://github.com/EngAhmedMohamedA/food-dash-shopgate-pipeline/actions/workflows/continuous-testing.yml)

- Latest successful main run: [run #7](https://github.com/EngAhmedMohamedA/food-dash-shopgate-pipeline/actions/runs/46670812409)
- Published Playwright UI report: [GitHub Pages report](https://engahmedmohameda.github.io/food-dash-shopgate-pipeline/) (verified HTTP 200)
- ZAP workspace-fix PR (implementation PR, not a seeded-fault demo): [PR #1](https://github.com/EngAhmedMohamedA/food-dash-shopgate-pipeline/pull/1)

## Pipeline jobs

| Job | Purpose | Gate |
|---|---|---|
| `api-tests` | Playwright API and order validation | API gate |
| `ui-tests` | Chromium checkout smoke coverage | UI gate |
| `perf-smoke` | k6: 2 VUs / 30 sec on two read-only endpoints; 10 VUs / 1 min profile only on `main` or manual dispatch | Performance gate |
| `security-zap` | Passive ZAP baseline against the local app | Security gate |
| `quality-gate` | Requires every test job to finish successfully | Required merge check |
| `publish-report` | Publishes the UI Playwright report from a successful push to `main` | Report deployment |

The workflow runs for pull requests into `main`, pushes to `main`, and manual dispatch. Pull requests never deploy to Pages.

## Local setup

Requirements: Git, Node.js 22 or newer, npm, Docker Desktop (for k6 and ZAP), and Playwright's Chromium browser for UI checks.

### Windows (PowerShell)

```powershell
Copy-Item .env.example .env
npm ci
npx playwright install chromium
npm run test:api
npm run test:ui
npm run test
```

### macOS / Linux (Bash)

```bash
cp .env.example .env
npm ci
npx playwright install chromium
npm run test:api
npm run test:ui
npm run test
```

The app default port is `3000` (from `app/server.js`). `.env.example` sets `PORT=3307` for local runs; the commands below use `3307` to match `.env.example`. If you run without `.env`, use `http://host.docker.internal:3000`.

Use only a disposable local `DEMO_TOKEN` value. `.env` is git-ignored. `requireEnv` names a missing variable without printing its value. The API stores demo orders in memory, so no database service is used; its state resets when the process ends.

**Missing-secret behavior:** when `DEMO_TOKEN` is not set, the protected cleanup test is skipped (it only deletes synthetic in-memory orders). The rest of the suite still runs and the gate fails only on real failures. Local verification (2026-12-07, Windows): running API tests with `DEMO_TOKEN` unset produced `1 skipped, 6 passed` and exit code 0.

## Performance and security runs

Start the local app in one terminal with `npm run start`. In another terminal, run k6:

```bash
# Bash (macOS/Linux) - uses PORT from .env.example (3307)
cat perf/smoke.js | docker run --rm -i --add-host=host.docker.internal:host-gateway -e BASE_URL=http://host.docker.internal:3307 grafana/k6:0.49.0 run -
```

```powershell
# Windows PowerShell - uses PORT from .env.example (3307)
Get-Content perf/smoke.js | docker run --rm -i --add-host=host.docker.internal:host-gateway -e BASE_URL=http://host.docker.internal:3307 grafana/k6:0.49.0 run -
```

Run the authorized passive ZAP baseline scan. `--autooff` keeps the baseline CLI exit values consistent with the project gate decisions:

```bash
# Bash (macOS/Linux)
docker run --rm --add-host=host.docker.internal:host-gateway -v "${PWD}:/zap/wrk:rw" -w /zap/wrk ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t http://host.docker.internal:3307 -c zap/baseline.conf -r zap/baseline.html -J zap/baseline.json --autooff
```

```powershell
# Windows PowerShell
docker run --rm --add-host=host.docker.internal:host-gateway -v "${PWD}:/zap/wrk:rw" -w /zap/wrk ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t http://host.docker.internal:3307 -c zap/baseline.conf -r zap/baseline.html -J zap/baseline.json --autooff
```

Only scan and load-test this locally started app or its GitHub runner instance. The k6 script calls only `/api/health` and `/api/products`. The ZAP report is an artifact; inspect and triage it before making any claim about findings.

## GitHub configuration

A repository Actions secret named `DEMO_TOKEN` is used only for cleanup of synthetic orders. GitHub Pages uses the GitHub Actions source. `main` requires a pull request, the `quality-gate` check, and an up-to-date branch; bypass is disabled. This is a solo-developer repo, so required approvals are not configured (self-approval would block the only maintainer); the merge gate is the required `quality-gate` status check. Only the Pages job receives deployment permissions.

## Project notes and evidence

- Plan and scope: `docs/pipeline-plan.md`
- Actual failed-run diagnosis: `docs/ci-triage-log.md`
- ZAP alert evidence: `zap-triage.md`
- Repeat-each stability result: `FLAKY_TESTS.md`
- Verified assistant-supported decisions: `docs/ci-ai-log.md`
- Screenshots and links from real runs: `evidence/`

## Seeded-fault proof (gate demonstrations)

Each demonstration is a real PR with a deliberate fault, a blocked `quality-gate`/required check, then a fix:

- UI/API regression: PR (see evidence/README.md) — red `ui-tests`/`quality-gate`, fixed by revert.
- k6 impossible threshold (exit 99): PR (see evidence/README.md) — red `perf-smoke`/`quality-gate`, fixed by restoring threshold.
- ZAP FAIL rule (exit 1): PR (see evidence/README.md) — red `security-zap`/`quality-gate`, fixed by restoring rule.

See `evidence/README.md` for the exact PR/run links and screenshots.
