# Local verification record

Date: 2026-12-27 (Windows, Node.js 24.22.1, npm 11.19.1). These are local checks in this working copy, not GitHub Actions evidence.

- `npm ci`: completed; npm reported 0 vulnerabilities.
- API Playwright suite: 7 passed with a disposable local `DEMO_TOKEN`.
- UI Playwright suite: 5 passed with a disposable local `DEMO_TOKEN`.
- TypeScript check (`npm run typecheck`): passed.
- UI repeat-each: `npx playwright test --project=ui --repeat-each=10` — 50 passed in 28.8 seconds. Full console output: `evidence/local-repeat-each.log`.
- Missing secret: with `DEMO_TOKEN` removed, API tests exited 1 and printed `Error: Required environment variable DEMO_TOKEN is not set.`. Hosted CI also failed the API/UI preflight on PR #4 attempt 1 before the synthetic repository secret was configured; attempt 2 passed after configuration.
- `test.only`: with `CI=true` and one temporary focused test, Playwright exited 1 and said focused tests are not allowed by `forbidOnly`. The source was restored.
- Trace: a deliberately wrong local menu-heading expectation failed on the first attempt and retry. The retry trace error context showed the locator expected `Today’s menu (seeded local failure)`, timed out after 5000 ms, and reported `element(s) not found`. The app’s actual heading is `Today’s menu`; the deliberate mutation was reverted.
- k6 smoke: passed with 2 VUs for 30 seconds; 120 requests, 100% checks, 0% failed requests, overall p95 8.36 ms.
- ZAP passive baseline: exit 0, 67 PASS, 0 WARN, 0 FAIL. HTML/JSON reports and actual curl response headers are saved in `evidence/`.

Docker k6/ZAP were run locally against FoodDash only. Hosted run links and PR repair status are indexed in `evidence/README.md`.
