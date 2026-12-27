# Flaky-test policy

## Policy

- Keep checks deterministic and use synthetic data only.
- Do not increase retries to hide a failure. CI retries once to preserve trace evidence; a failed retry still fails the job and quality gate.
- Quarantine a test only after reproducing an intermittent failure and recording an issue, owner, reason, and removal date. Mark it with a dedicated tag; never silently remove it from evidence.
- For a reliability claim, rerun the same unchanged PR head three times. Record each run URL and head SHA. Do not combine runs from different commits, PRs, or main.

## Existing repeat-each note

A fresh Windows run on 2026-12-27 completed `npx playwright test --project=ui --repeat-each=10`: 50 passed, zero failures, 28.8 seconds. The console output is retained at `evidence/local-repeat-each.log`. This is local repetition evidence, separate from the three same-commit GitHub reruns still required below.

## Three unchanged-commit CI reruns

**Status: not completed.** The earlier table mixed different commits and a main run, which does not prove three unchanged reruns. The available seeded-fault run history also spans changing head SHAs.

| Attempt | PR | Head SHA | Run URL | Result |
|---|---|---|---|---|
| 1 | Pending | Pending | Pending | Pending |
| 2 | Pending | Pending | Pending | Pending |
| 3 | Pending | Pending | Pending | Pending |

Fill this only after capturing three runs for the exact same PR head SHA.