# Arkansas Unwashed Eggs — research edition

Independent research and a discussion draft for a possible Arkansas own-flock direct-household shell egg sales pathway. Not a filed or enacted bill, not legal advice, and not independently approved. Current law remains in effect.

## Development and verification

Node 22, Python 3.12 recommended. From repository root:
```sh
python3 -m pip install -r website/requirements-pdf.txt
node website/build.mjs
node website/audit/release-inventory.mjs
node --test research/models/egg-economics.test.mjs research/models/advanced-economics.test.mjs
python3 -m pip install pypdf==5.9.0
python3 website/audit/pdf-audit.py
npm install --no-save --no-package-lock playwright@1.51.1 axe-core@4.10.3
npx playwright install chromium
node website/audit/browser-audit.mjs
```
PDF audit needs Poppler pdfinfo/pdftotext/pdftoppm. Serve generated dist locally with `python3 -m http.server 8000 --directory dist` (development only; does not reproduce Netlify headers). Netlify build and security headers in netlify.toml.

## Architecture

- research/data: dated canonical law, science, state and agricultural inputs.
- research/legislation: versioned draft and memorandum.
- research/models: deterministic economics, graph and independent review register.
- website/build.mjs: static generator; modular domain renderers, stylesheet and same-origin client scripts.
- website/publish-pdfs.py: seven PDF editions and hash manifest.
- website/audit: static inventory, browser, publication and source-transport checks; audit-output is generated QA evidence.

## Release boundaries

Development branch dev/citizen-website / draft PR #1. No automatic merge or production promotion. Preview is publicly addressable; noindex is not access control. The supporter signup feature is removed; no personal-information intake is part of the site. External sharing is disabled. No personal data or private reviewer findings in the repository. Independent legal, food-safety, editorial and human accessibility review remain outstanding. Explicit owner acceptance and tested rollback procedure required before production promotion. See website/audit/UE-032_PUBLICATION_ACCEPTANCE.md and prior UE-021 acceptance notes.

## No signup or intake
Owner decision: supporter registration is removed, not merely disabled. No signup route, collection form, registration laboratory or database is part of this build. Historical audit notes are retained as history; UE-036 supersedes the signup plan.

## Release readiness
CI aggregates revision-matched static, browser and publication artifacts in `release-readiness.json`. It reports engineering gates only and always holds production pending independent review and explicit owner approval. See `website/audit/UE-037_MASTER_READINESS.md` for the baseline and roadmap.

## Immutable preview smoke test
`Audit immutable Netlify preview` checks a supplied immutable deployment URL and exact revision (from Netlify deploy metadata). It is read-only; the configured push checks the pinned UE-046 candidate. For that candidate it compares all seven live PDF hashes and sizes with the exact CI artifact. Other revisions receive live-manifest checks only. Manual dispatch on the development branch for each candidate. No production approval inferred. See `website/audit/UE-045_HARDENING.md`.

## Release operator governance
See `website/audit/UE-048_RELEASE_RUNBOOK.md` and `UE-048_GOVERNANCE.json`. The frozen candidate passed exact live checks, but production remains on HOLD. Governance verification is read-only and cannot authorize release.

## Current engineering candidate (UE-056)
Frozen UE-055 revision `05103b6ffe8495b50ff9499058b0d50c61698cda`; exact CI and source transport passed. See `website/audit/UE-056_CANDIDATE.json`, `UE-056_GOVERNANCE.json` and `UE-056_RELEASE_ACCEPTANCE.md`. Live proof pending; production HOLD. Historical UE-047/048 records preserved.

## UE-057 publication remediation
UE-056 frozen product passed all 43 live checks including seven exact publication hashes. Edition 1.6 source changes align the December 7 compilation date across working papers and media, add English-language PDF metadata and verify HTML alternatives. A new exact revision requires its own validation and live proof. No PDF/UA or human approval claimed; HOLD.

## Merge closeout
Owner direction 2026-12-07: close engineering issues before merging main. UE-058 fixes the two exact UE-057 validation failures. A passing rerun, publication visual acceptance and exact live candidate verification are required before a merge decision. Open research questions remain explicitly documented; do not misrepresent independent reviews. Production remains held pending acceptance of the exact revision and release scope.
