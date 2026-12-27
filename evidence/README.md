# Evidence index

Status checked on 2026-12-27 against GitHub Actions, pull request, and repository settings metadata. Hosted runs are linked below; local-only artifacts are labeled separately in `local-verification.md`.

## Repository and protection

- PR #4 remediation bundle merged as `493b74c`: [PR #4](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/pull/4).
- UI repair PR #1 merged as `96c28ad`: [PR #1](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/pull/1).
- ZAP repair PR #3 merged as `754857e`: [PR #3](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/pull/3).
- Main runs after PR #4 and PR #1 passed: [52124577399](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/52124577399) and [52125780914](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/52125780914). Main run after PR #3 passed all jobs: [52126166632](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/52126166632).
- Branch protection requires `quality-gate` on `main`, requires up-to-date PR branches, enables admin enforcement, requires conversation resolution, blocks force pushes and branch deletion, and sets approvals to zero for the solo maintainer flow. Verified through the authenticated GitHub API.
- Repository secret `DEMO_TOKEN` is generated synthetic data. It is not stored in source or printed by workflows; it is mapped only to API/UI test steps.
- Published Playwright report: https://ahmedmohamed987.github.io/food-dash-shopgate-pipeline/

## Seeded faults and repair evidence

| Fault | Red run | Green repair evidence | Result |
|---|---|---|---|
| UI/API cleanup request and order assertions ([PR #1](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/pull/1)) | [47791707050](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/47791707050) | [52123148792](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/52123148792), attempts 2, 3, and 4 all passed on unchanged head `9fccd928838127be180db602314be0130a41f1e8`; updated head passed in [52125158366](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/52125158366) | Invalid delete URL repaired; synthetic order totals/payment mode asserted; merged. |
| k6 impossible threshold (exit 99) ([PR #2](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/pull/2)) | [47791809764](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/47791809764) | [47792372510](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/47792372510) | Threshold restored; red and green evidence exist. |
| ZAP rule 10021 set to FAIL ([PR #3](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/pull/3)) | [47791969966](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/47791969966) | [52124199489](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/52124199489) and up-to-date [52125930686](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/52125930686) | Restored the agreed baseline rule and retained response-header evidence; merged. |

## Failure proof and local checks

- Missing-secret CI failure: attempt 1 of [PR #4 run 52123639412](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/52123639412) failed API/UI token preflights while the repository secret was absent. After adding the approved synthetic secret, attempt 2 passed on the same commit. Failure logs were checked without exposing any credential.
- ZAP now writes reports and `response-headers.txt` inside the mounted `zap` directory; the scanner no longer receives a writable mount of the whole repository.
- Local Playwright/typecheck, missing-secret check, `test.only` guard, retry trace diagnosis, k6 smoke, and ZAP baseline are recorded in [local-verification.md](local-verification.md). These are not described as hosted test results.
- No GitHub settings screenshot was saved. Branch protection was checked through the authenticated GitHub API.

