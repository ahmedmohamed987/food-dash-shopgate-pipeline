# CI failure triage

## Scope of this log

The previously handed-in notes cited run IDs 46666594633 and 46669572230 as ZAP startup failures. On 2026-12-27, those IDs and the associated 46670… IDs returned not found from the public Actions API for this repository. The prior notes also cited details that were not independently available in the current repository’s public run data. They are retained here only as an audit trail of the mismatch; they are not claimed as verified evidence for this hand-in.

## Current repository seeded-fault runs

| Run | Observed result from public GitHub job metadata | Classification |
|---|---|---|
| [47791707050](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/47791707050) | `ui-tests` and `quality-gate` failed; other gates succeeded | Expected UI fault on PR #1. Raw failure line and trace were not accessible through the public API used here. |
| [47791809764](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/47791809764) | `perf-smoke` and `quality-gate` failed | Expected impossible k6 threshold on PR #2. The fixed PR run 47792372510 succeeded. |
| [47791969966](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/47791969966) | `security-zap` and `quality-gate` failed | Expected ZAP seeded fault on PR #3. Later run 47792379630 still had `security-zap` and `quality-gate` fail, so root cause of the repair-run failure remains open. |

Do not infer the exact failing assertion, k6 exit code, or ZAP alert solely from a job-level red status. Read the run log and report artifact before recording exact output. Capture the fixed-green runs for PR #1 and PR #3 before calling those demonstrations complete.

## Missing-secret check

The workflow now has a preflight step in both Playwright jobs. When `DEMO_TOKEN` is absent it prints `Required environment variable DEMO_TOKEN is not set. Configure the repository Actions secret.` and exits 1. A CI run demonstrating this path is still needed; no repository secret was changed as part of this local remediation.