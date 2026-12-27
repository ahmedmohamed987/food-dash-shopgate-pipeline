# ZAP alert triage

Scope: the FoodDash app started by this project on the local machine or its GitHub runner. Scan mode is the passive ZAP baseline only. The configured gate allows exit 0, allows exit 2 only after warning triage, and fails on exit 1 or 3.

## Evidence status

An earlier local note in this repository recorded 67 PASS, 0 FAIL, 0 WARN and exit code 0 on 2026-12-01. It also described temporary removal of `X-Content-Type-Options`, `curl -I` checks, and a local seeded ZAP exit 1. The raw curl output and ZAP report were not retained here, so those statements are historical notes, not attached evidence.

The earlier notes also linked run 46670812409 as CI ZAP proof. That run ID is not present under the current public repository’s Actions API. Current PR #3 run 47791969966 has a failed `security-zap` job; repair run 47792379630 also has `security-zap` failed. The exact alert/output needs inspection from the Actions job artifact before the ZAP demonstration can be called fixed.

| Plugin ID | Alert | Previous project note | Current evidence needed |
|---|---|---|---|
| 10021 | X-Content-Type-Options Header Missing (Low) | Previously recorded as a true positive when the header was removed, with the local `curl -I` output and ZAP report described but not saved. The rule remains configured as `FAIL`. | Save response-header output and the seeded red ZAP report; then save a green report after restoring `nosniff`. |
| 10055 | CSP: Failure to Define Directive with No Fallback | Previous local note says explicit CSP directives and a valid local sitemap removed the alert. | Retain a current ZAP report showing the result. |
| 10063 | Permissions Policy Header Not Set | Previous local note says the app now sets a restrictive Permissions-Policy. | Retain current curl headers and ZAP report. |
| 90004 | Insufficient Site Isolation Against Spectre (COEP/COOP/CORP) | Previous local note says same-origin isolation headers were added. | Retain current curl headers and ZAP report. |
| 10049 | Non-Storable / Storable and Cacheable Content (Informational) | Previous note says `no-store` is limited to API responses while public assets remain cacheable. | Recheck current API and static responses if the alert returns. |
| 10109 | Modern Web Application (Informational) | Previous note accepted this as informational for the static practice page. | Reassess if routes or embedded content change. |

## Commands to retain evidence

With the local FoodDash app running on the configured port, capture headers:

```powershell
curl.exe -sS -D evidence\curl-headers.txt -o NUL http://127.0.0.1:3307/api/health
```

Run the authorized passive baseline using the Windows/macOS/Linux commands in `README.md`. Save `zap/baseline.html` and `zap/baseline.json` as the CI artifact. For each alert record its plugin ID, risk, evidence from the report, disposition, action, and run URL. Never describe a job-level failure as a specific alert until the report or log shows it.