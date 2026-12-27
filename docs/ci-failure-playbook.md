# CI failure evidence playbook

These steps describe evidence to collect. They are not represented as completed runs until the run URL and artifact are added to `evidence/README.md`.

## `test.only` guard

1. In a temporary branch, change one Playwright test declaration to `test.only(...)`.
2. Push the branch and open a PR. `playwright.config.ts` sets `forbidOnly: isCI`; the expected result is a Playwright configuration failure and a red API/UI job, then a red `quality-gate`.
3. Record the run URL and job result. Remove `.only`, push the repair, and record the green repair run.
4. Do not merge a branch containing `test.only`.

## Read a UI trace from a red run

1. Open the failed run and its `ui-tests` job.
2. Download the `playwright-report-ui` artifact. The workflow uploads both `playwright-report/` and `test-results/`; inspect the trace ZIP under `test-results/` for the failed test.
3. Open the trace with `npx playwright show-trace path/to/trace.zip` (or the Playwright Trace Viewer). Check the action timeline, DOM snapshot, and network request around the first failure.
4. Write down the first failing assertion and the trace artifact name. For this working copy, a deliberately wrong menu-heading expectation produced a retry trace; its `error-context.md` confirmed the locator searched for the wrong accessible heading name and no element matched. The test was restored and the full UI suite passed.

## Missing `DEMO_TOKEN`

The workflow preflight prints the explicit missing-variable message and exits 1 before Playwright. To prove this in CI, use a controlled run where the secret is unavailable; do not permanently remove a needed repository secret. Save the run URL and sanitized job output. A local run with `DEMO_TOKEN` unset was also verified to exit 1 with `Required environment variable DEMO_TOKEN is not set.`. Never include a token value.

## Keep curl output and triage ZAP

Start only the local FoodDash app, then save response headers to a text file:

```powershell
curl.exe -sS -D evidence\curl-headers.txt -o NUL http://127.0.0.1:3307/api/health
```

Review the saved headers for `X-Content-Type-Options: nosniff` and the other configured headers. The workflow now uploads `zap/response-headers.txt` with the ZAP reports. For CI, download the `zap-reports` artifact and record the matching plugin ID, risk, evidence, decision, and action in `zap-triage.md`. A missing or failed ZAP report is an incomplete scan, not a clean result.