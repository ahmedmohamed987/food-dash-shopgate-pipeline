# Evidence index

The public Actions API and run pages were checked on 2026-12-27. Links below point to actual pull requests and Actions runs. Job results are recorded from GitHub’s public run/job metadata; the API did not expose raw job logs, so exact step output and trace contents are not claimed here.

## Main run and report

- Successful main run: [run 47792684765](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/47792684765). The run completed successfully.
- Published Playwright report: https://ahmedmohamed987.github.io/food-dash-shopgate-pipeline/
- The current PR numbering is #1 UI/API, #2 k6, and #3 ZAP. Old notes calling PR #1 a ZAP workspace fix were unmatched and should not be reused as evidence.

## Seeded-fault PR status

| Fault | PR | Red run | Repair run | Verified status |
|---|---|---|---|---|
| UI/API regression | [PR #1](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/pull/1) | [47791707050](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/47791707050) — `ui-tests` and `quality-gate` failed | [47795003199](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/47795003199) — still failed | Red proof exists; fixed-green proof is missing. Inspect the latest diff and restore the valid UI assertion and cleanup request before a green rerun. |
| k6 impossible threshold (exit 99) | [PR #2](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/pull/2) | [47791809764](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/47791809764) — `perf-smoke` and `quality-gate` failed | [47792372510](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/47792372510) — all gate jobs and `quality-gate` succeeded | Red and fixed-green runs exist. The current PR diff restores the agreed threshold. |
| ZAP rule 10021 set to FAIL | [PR #3](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/pull/3) | [47791969966](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/47791969966) — `security-zap` and `quality-gate` failed | [47792379630](https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/47792379630) — `security-zap` and `quality-gate` still failed | Red proof exists; fixed-green proof is missing. The repair commit is not proven green. |

The latest inspected PR heads are #1 `6739b3d`, #2 `017f482`, and #3 `80d9eb8`. PR #1 and #3 are still open and need valid final repair commits followed by green Actions runs. Do not describe these two as completed demonstrations yet.

## Local verification already done

Local Playwright/typecheck, missing-secret and `test.only` results, retry trace diagnosis, k6 smoke result, and ZAP baseline are recorded in [local-verification.md](local-verification.md). Local curl headers, repeat-each output, and ZAP reports are saved beside it. These are clearly marked as local results.

## Other evidence still to capture

- Branch protection screenshot from repository Settings, showing `quality-gate` required on `main`.
- Three consecutive reruns of one unchanged PR commit, with exact run URLs and matching head SHA.
- A CI run with `DEMO_TOKEN` intentionally absent, showing the explicit missing-variable failure. Do this only after the fixed workflow is pushed and do not delete a needed repository secret permanently.
- A `test.only` CI failure and a short trace-reading note linked to its uploaded artifact.
- The workflow now retains `zap/response-headers.txt` with the ZAP artifact. A hosted green ZAP run still needs to confirm the final baseline.

No screenshot or report is represented as captured when it is not present in this repository.