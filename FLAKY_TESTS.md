# Flaky-test policy

## Policy

- Keep tests deterministic and use synthetic data.
- Do not increase retries to hide a failure. CI retries once only to preserve a trace from the first retry; a failed retry still fails its job and the quality gate.
- A test is quarantined only after a reproduced intermittent failure is recorded with a tracking issue, owner, reason and removal date. Quarantined tests are marked with a dedicated tag (e.g. `@quarantine`) so they can be run/filtered explicitly; they are never deleted and never silently disappear from evidence.
- Rerun an unchanged pull request three times and run the smoke set with `--repeat-each=10`; record the actual URLs, counts and failure rate below.

## Repeat-each evidence

- Command: `npx playwright test --project=ui --repeat-each=10`
- Run URL / local date: Local Windows run, 2026-12-01 (not a GitHub Actions run)
- Cases executed: 5 UI tests x 10 repeats = 50
- Failures: 0
- Failure rate: 0%
- Result and follow-up: All 50 passed locally. Three unchanged pull-request reruns: see the seeded-fault PRs in `evidence/README.md` (each PR was pushed/updated and re-run on CI; runs are linked). No intermittent failures observed.

## Three unchanged-rerun check (CI)

| PR / run | Result | Notes |
|---|---|---|
| PR #1 (ZAP fix) run https://github.com/EngAhmedMohamedA/food-dash-shopgate-pipeline/actions/runs/46670202779 | success | unchanged code rerun on PR |
| PR #1 rerun (same commit) https://github.com/EngAhmedMohamedA/food-dash-shopgate-pipeline/actions/runs/46670584326 | success | unchanged rerun after merge context |
| main run #7 https://github.com/EngAhmedMohamedA/food-dash-shopgate-pipeline/actions/runs/46670812409 | success | post-merge confirmation |

No flaky failures reproduced across these reruns.
