# ZAP alert triage

Scope: the FoodDash app started by this project on the local machine or its GitHub runner. Scan mode is the passive ZAP baseline only. The configured gate allows exit 0, allows exit 2 only after warning triage, and fails on exit 1 or 3.

## Evidence status

A fresh local baseline on 2026-12-27 completed with exit code 0: 67 PASS, 0 FAIL, and 0 WARN. The report is saved as `evidence/zap-local-baseline.html` and `evidence/zap-local-baseline.json`. The actual response headers from `/api/health` are saved as `evidence/curl-headers-local.txt`; they show `X-Content-Type-Options: nosniff` and the configured CSP, permissions, isolation, and cache headers.

The earlier notes linked run 46670812409 as CI ZAP proof, but that ID is not present under the current public repository’s Actions API. PR #3 run 47791969966 failed `security-zap`; repair run 47792379630 also failed because its intermediate config still marked rule 10036 as FAIL. The latest repair commit restored the original 10021 rule and removes the BOM. A new run is still needed to prove that current commit green.

| Plugin ID | Alert | Current local result | Remaining CI evidence |
|---|---|---|---|
| 10021 | X-Content-Type-Options Header Missing (Low) | Current baseline passes. Saved headers show `X-Content-Type-Options: nosniff`; rule remains `FAIL`. | Retain the seeded-red CI report and a green repair CI report. |
| 10055 | CSP: Failure to Define Directive with No Fallback | Current local baseline passes. The saved report shows no alert. | Recheck if routes or responses change. |
| 10063 | Permissions Policy Header Not Set | Current local baseline passes. Saved headers show restrictive permissions. | Recheck if browser features change. |
| 90004 | Insufficient Site Isolation Against Spectre (COEP/COOP/CORP) | Current local baseline passes. Saved headers show COEP, COOP, and CORP. | Recheck before adding cross-origin resources. |
| 10049 | Non-Storable / Storable and Cacheable Content (Informational) | Current local baseline passes; API response uses `no-store`. | Recheck if cache policy changes. |
| 10109 | Modern Web Application (Informational) | Current local baseline passes. | Reassess if routes or embedded content change. |

## Commands to retain evidence

With the local FoodDash app running on the configured port, capture headers:

```powershell
curl.exe -sS -D evidence\curl-headers.txt -o NUL http://127.0.0.1:3307/api/health
```

Run the authorized passive baseline using the Windows/macOS/Linux commands in `README.md`. Save `zap/baseline.html` and `zap/baseline.json` as the CI artifact. For each alert record its plugin ID, risk, evidence from the report, disposition, action, and run URL. Never describe a job-level failure as a specific alert until the report or log shows it.