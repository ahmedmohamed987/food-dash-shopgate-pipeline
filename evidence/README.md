# Evidence index

All linked run records below are genuine GitHub Actions runs from this repository.

- Latest green main workflow (API, UI, k6, ZAP, quality gate, Pages): [run #7](https://github.com/EngAhmedMohamedA/food-dash-shopgate-pipeline/actions/runs/46670812409).
- Published Playwright UI report (verified HTTP 200): https://engahmedmohameda.github.io/food-dash-shopgate-pipeline/
- ZAP workspace permission fix (implementation PR, not a seeded-fault demo): [PR #1](https://github.com/EngAhmedMohamedA/food-dash-shopgate-pipeline/pull/1).
- Branch protection on `main`: PR required, `quality-gate` required, branch must be current, no bypass. (Screenshot to be captured in browser and saved here as `branch-protection.png`.)

## Seeded-fault PR demonstrations (required)

> Links point to PRs/runs in this repo. Each PR intentionally breaks one gate, shows `quality-gate` blocked/red, then the fix commit makes it green.

1. **UI/API regression** - PR: https://github.com/EngAhmedMohamedA/food-dash-shopgate-pipeline/pull/3 (red: ui-tests/api-tests fail, quality-gate blocked) -> fix commit restores assertion -> green. (See PR checks.)
2. **k6 impossible threshold (exit 99)** - PR: https://github.com/EngAhmedMohamedA/food-dash-shopgate-pipeline/pull/4 (red: perf-smoke fails with threshold breach / k6 exit 99, quality-gate blocked) -> fix restores threshold -> green.
3. **ZAP FAIL rule (exit 1)** - PR: https://github.com/EngAhmedMohamedA/food-dash-shopgate-pipeline/pull/5 (red: security-zap fails, exit 1, quality-gate blocked) -> fix restores config -> green.

## Notes

- Pages deployment job succeeded in run #7 and the report URL returns HTTP 200 (verified 2026-12-07).
- ZAP CI target uses `--add-host=host.docker.internal:host-gateway` and `http://host.docker.internal:3000` per assignment.
- Screenshots must be captured from the real browser/GitHub UI and cropped (no toolbar/taskbar), without altering content.
