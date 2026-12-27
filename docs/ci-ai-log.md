# AI assistance log

This log describes the help used for this remediation. AI-assisted code and documentation must be reviewed by the project owner before submission. Do not claim an AI suggestion or a CI result was personally verified unless the evidence is available.

| Work | Assistance | Verification/evidence | Status |
|---|---|---|---|
| Assignment and archive review | Compared the brief, pasted grader notes, repository files, and attached course ZIP. | The visible assignment says only an owned e-shop may be tested. The ZIP’s `STARTER-README.md` identifies its app as a booking app. | Confirmed; FoodDash remains the synthetic store target. |
| Seeded-fault evidence audit | Queried public PR, Actions-run, and job-result metadata for this repository. | PRs #1–#3 are open. PR #2 has red run 47791809764 and green run 47792372510. PR #1’s latest inspected run 47795003199 and PR #3’s repair run 47792379630 are red. Exact raw logs were unavailable. | Evidence links added with limits stated. |
| Missing-secret behavior | Added explicit workflow preflight and `requireEnv` checks to the API/UI Playwright suites. | Reviewed the edited source and workflow. The deliberate CI missing-secret run has not been performed. | Local code change; hosted proof pending. |
| Documentation repair | Replaced unsupported seeded-PR, old-run, branch-protection, and reliability claims with the observed facts and open evidence items. | Cross-checked each run URL and job result with GitHub’s public API. | Completed in this working copy; not pushed to GitHub. |
| Local verification | Ran API/UI tests, TypeScript check, missing-secret behavior, a temporary `test.only` guard check, and a seeded local UI failure with retry trace. | Exact local counts and outputs are recorded in `evidence/local-verification.md`; no CI artifact is claimed. | Completed locally. |
| Failure investigation guide | Drafted a repeatable way to capture curl header output and ZAP report decisions. | Procedure is guidance; hosted evidence still needs to be captured. | Follow it before making CI claims. |

This assistant authored a substantial portion of the remediation text and proposed the code changes above. The project owner should reflect that honestly in the assignment’s AI-use choice and explain the use in their own words.