# UE-058 — merge closeout: concrete defects
Owner direction 2026-12-07: close issues, then merge main. No new research expansion. Exact UE-057 3ccc06687ff3e434b06ca4397068310f93ab6d89, application run 47827961152: validate failed PDF language assertion, browser failed visible original 2022 observation year, aggregate skipped. Source audit 47827961060 passed and immutable preview 6b16b0a6c831afac05ca112e ready. Previously verified UE-055/056 remains unchanged (43 live, 158 browser, seven hashes).
## Remediation
1. ReportLab DocTemplate passes lang=None explicitly to canvasmaker, overriding partial defaults. Reproduced locally with installed ReportLab; explicit construction argument resolves. Use dedicated english_canvas factory overriding effective lang, and new real DocTemplate regression with missing/alternate language on pinned CI dependencies. Preserve strict actual PDF catalog assertion. No tagging certification.
2. County graphic included 2022, but shared factual summary/source label omitted the year; add 2022 Census of Agriculture to canonical summary and citation label, visible in both HTML and PDF. Retain compilation date 2026-12-07 and original observation year. Keep browser check and add PDF text assertion.
3. Require actual PDF length to match manifest alongside exact hash.
## Merge checklist
- UE-058 exact application jobs all successful, including strict PDF date/language and original evidence year; no failed browser checks.
- Exact source audit and Netlify deploy ready; obtain exact publication artifact and inspect rendered output; verify new seven PDF hashes on immutable deploy, not mutable alias.
- Record actual source-review limitations and legal/safety/accessibility status. No research result, specialist approval, human accessibility acceptance, branch protection or staging exercise manufactured. Owner must decide whether public discussion-draft release with documented outstanding independent reviews is acceptable; engineering success is not specialist endorsement. Existing eight governance gates remain outstanding.
- Verify current main/PR head, mergeability and PR checks; explicitly identify intended production effect and rollback target. Do not merge while checks fail or unresolved release decision remains. No registration, external-sharing activation, indexing changes or production mutation in this pass.

## Source audit coverage correction
Original UE-058 push did not trigger external transport because media-center and publication renderer paths were omitted. Include these and the build entrypoint in workflow paths; the follow-up commit triggers exact transport and application evidence. No source URLs intentionally changed.

## UE-059 closeout
UE-058A exact application, source transport and Netlify deployment all passed. The two UE-057 defects are closed. New source audit identified original USDA NASS report link HTTP 404. Replaced active citations with verified official USDA NAL archive release; economic paper citation-only patch v0.8.1, same data. See UE-059_FINAL_CANDIDATE.md.
