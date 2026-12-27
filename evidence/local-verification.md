# Local verification record

Date: 2026-12-27 (Windows, Node.js 24.22.1, npm 11.19.1). These are local checks in this working copy, not GitHub Actions evidence.

- `npm ci`: completed; npm reported 0 vulnerabilities.
- `DEMO_TOKEN=local-demo-only-change-me npm run test:api`: 7 passed.
- `DEMO_TOKEN=local-demo-only-change-me npm run test:ui`: 5 passed.
- `npm run typecheck`: passed.
- With `DEMO_TOKEN` removed, API tests exited 1 and printed `Error: Required environment variable DEMO_TOKEN is not set.`.
- With `CI=true` and one temporary `test.only`, Playwright exited 1 and printed that focused tests are forbidden by `forbidOnly`. The source was restored afterwards.
- A deliberately incorrect local menu-heading expectation failed on the initial attempt and retry. Its trace attachment was opened with Playwright Trace Viewer; the trace error context identified the wrong accessible heading name and `element(s) not found`. The deliberate mutation was reverted and the regular UI suite passed.

No CI artifact, GitHub run URL, branch-protection screenshot, or k6/ZAP container run is claimed by this local record.