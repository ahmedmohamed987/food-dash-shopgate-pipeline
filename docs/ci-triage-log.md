# CI failure triage

These entries are from actual GitHub Actions runs. Both failures were in the ZAP container startup path; API, UI and k6 passed in each run.

## Run 1 â€” initial ZAP startup failure

- Run URL / commit: https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/46666594633 â€” `a9d0647`
- First failing step and error line: `Run the authorized passive baseline scan`; `Failed to start ZAP :(`, ZAP exit code 3, followed by `Decision: FAIL - the scan did not complete`.
- Classification: Environment / container startup failure. This was not a detected application alert; the scanner did not complete.
- Evidence checked: The Actions job log; the successful API, UI, and performance jobs; the uploaded artifact list. No ZAP report was produced, so no alert conclusion was drawn.
- Smallest fix and verification: Added diagnostics and adjusted container networking while isolating the issue. Those attempts still failed; the later permission correction is recorded in Run 2 and successful main run #7 verifies the fix.

## Run 2 â€” ZAP daemon log could not be created

- Run URL / commit: https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/46669572230 â€” commit before the workspace permission fix.
- First failing step and error line: ZAP baseline returned exit code 3; diagnostic output reported `cannot open '/zap/wrk/zap.out' for reading: No such file or directory` and the scan was marked incomplete.
- Classification: Environment / container filesystem permissions. The ZAP container user could not create its daemon log at the mounted workspace root; failure to read the expected log was the diagnostic symptom.
- Evidence checked: The complete failed step output and upload step; earlier startup failures; successful API, UI and k6 jobs. A missing log alone did not establish a scan result.
- Smallest fix and verification: Changed preparation to `chmod a+w . zap`, allowing the container user to create root-level `zap.out` and report files. The PR fix passed and merged; main run #7 (https://github.com/ahmedmohamed987/food-dash-shopgate-pipeline/actions/runs/46670812409) completed `security-zap`, `quality-gate`, and report publishing successfully.

