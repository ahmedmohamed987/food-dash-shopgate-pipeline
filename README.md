# FoodDash CI Quality Pipeline

This repository contains the FoodDash Mini Checkout practice store and a GitHub Actions pipeline for its Playwright API/UI checks, k6 smoke test, and passive OWASP ZAP baseline scan. Orders are synthetic, stored in memory, and never charged.

The course ZIP attached to the assignment is the MergeGuard booking application, not an e-shop. The assignment says to test only an e-shop you own. FoodDash is the project’s own synthetic store target; the booking app is not substituted as the scan target.

[![Build FoodDash CI quality pipeline](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/workflows/continuous-testing.yml/badge.svg?branch=main)](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/workflows/continuous-testing.yml)

- Public repository: https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline
- Successful main run checked during this remediation: [run 47792684765](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/47792684765)
- Published Playwright report: https://ahmedmohamed987.github.io/food-dash-shopgate-pipeline/

## Pipeline jobs

| Job | Purpose |
|---|---|
| `api-tests` | Playwright API and order validation |
| `ui-tests` | Chromium checkout regression checks |
| `perf-smoke` | k6, 2 VUs for 30 seconds on read-only endpoints |
| `security-zap` | Passive ZAP baseline against the local app |
| `quality-gate` | Fails unless all four checks succeed |
| `publish-report` | Publishes the UI report on a successful push to `main` |

The workflow runs on pull requests to `main`, pushes to `main`, and manual dispatch. The app has no database; its catalog and demo orders live in process memory. The pipeline uses only synthetic values and the disposable `DEMO_TOKEN` secret for cleanup checks.

## Evidence status

The seeded-fault PRs exist. PR #2 has a red run for the impossible k6 threshold followed by a green run after restoring the threshold. PR #1 and PR #3 have red gate runs, but the most recent recorded repair runs remain red. They are not complete demonstrations until each repaired PR has a green `quality-gate` run.

See [evidence/README.md](evidence/README.md) for run URLs and what still needs capture. Branch protection screenshot, three unchanged-commit reruns, a CI missing-secret run, and the test.only/trace walkthrough also remain outstanding evidence.

## Local setup

Requirements: Git, Node.js 22+, npm, Docker Desktop (for k6/ZAP), and Playwright Chromium.

### Windows PowerShell

```powershell
Copy-Item .env.example .env
npm ci
npx playwright install chromium
npm run test:api
npm run test:ui
```

### macOS/Linux

```bash
cp .env.example .env
npm ci
npx playwright install chromium
npm run test:api
npm run test:ui
```

`.env.example` contains only a disposable local demo token. Never use or commit a real credential. If `DEMO_TOKEN` is unset, the CI preflight and Playwright `beforeAll` fail with a clear missing-variable error. The workflow secret is passed only to test steps that need it.

## Run performance and security checks locally

Start the app in one terminal with `npm run start`. The examples use port 3307 from `.env.example`.

```powershell
Get-Content perf/smoke.js | docker run --rm -i --add-host=host.docker.internal:host-gateway -e BASE_URL=http://host.docker.internal:3307 grafana/k6:0.49.0 run -
```

```bash
cat perf/smoke.js | docker run --rm -i --add-host=host.docker.internal:host-gateway -e BASE_URL=http://host.docker.internal:3307 grafana/k6:0.49.0 run -
```

For the authorized passive ZAP scan, run from the repository root:

```powershell
docker run --rm --add-host=host.docker.internal:host-gateway -v "${PWD}:/zap/wrk:rw" -w /zap/wrk ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t http://host.docker.internal:3307 -c zap/baseline.conf -r zap/baseline.html -J zap/baseline.json --autooff
```

```bash
docker run --rm --add-host=host.docker.internal:host-gateway -v "${PWD}:/zap/wrk:rw" -w /zap/wrk ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t http://host.docker.internal:3307 -c zap/baseline.conf -r zap/baseline.html -J zap/baseline.json --autooff
```

Use these commands only against the local app or its own GitHub runner copy. Keep ZAP reports as evidence and review them before claiming a scan passed.
## Pipeline and triage notes

- [Pipeline plan](docs/pipeline-plan.md)
- [CI failure triage](docs/ci-triage-log.md)
- [AI assistance log](docs/ci-ai-log.md)
- [Seeded-fault and run evidence](evidence/README.md)
- [Flakiness policy](FLAKY_TESTS.md)
- [ZAP alert triage](zap-triage.md)
- [Failure investigation playbook](docs/ci-failure-playbook.md)
