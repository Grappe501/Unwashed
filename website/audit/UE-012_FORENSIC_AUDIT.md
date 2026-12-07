# UE-012 — Production-readiness forensic audit
Audit baseline: 1c3b94cc2377dcd63c07fb63859d82bf2fa37f03, dev/citizen-website, 2026-12-06.
Method: source review of build, styling, public resources, data, browser modules, CI and Netlify configuration; GitHub Actions job 146340951750 logs verified 196 routes and 11 draft anchors, economics test passed; Netlify preview 6b161022551e10366e0e36af ready at same commit. Production deployment 6b16096da58ecbf2b57f51b6 remains on main a64eaee7f7b60ed3d1138f89bbec544de791e7ce. Forms disabled. Public URL retrieval failed in web and local DNS; no latest visual rendering inspected. Prior user screenshots show older version only. Ten roles below are simulated reviewer perspectives, not independent people or user studies. Scores are subjective software planning estimates on a 0–10 scale, not measured accessibility/performance or legislative positions.
## Ten-role panel
| Role | Score | Strength | Gap |
|---|---:|---|---|
| Editorial art director | 6 | Coherent palette, serif hierarchy, photo-led concept | Generic cards; interim egg image, no approved custom hero, image reliability unproven |
| Mobile UX reviewer | 5 | Responsive grid, grouped bill topics | 8 top-level links, 5 features, 3 participation links and two data sections may exceed one viewport; tiny text; no measured fit |
| Information architect | 7 | Stable deep routes, 11 provision anchors | Fixed home depth rail points at eligibility only; long region and claim indexes; no search |
| Accessibility reviewer | 5 | Skip link, semantic headings, focus indicators, form labels | No axe or keyboard tests; focus, overflow, tap targets, contrast, nested scroll need verification |
| Legislative research editor | 5 | Exact draft, alternatives, source records | Five briefs contain ~1035 words incl section headings total (234/226/207/187/181); not dense white papers; no full HTML reading/print view |
| Scientific evidence reviewer | 5 | Contrary findings and claim limits | 14 records, full text/expert review incomplete; source-level limitations and verification dates need stronger treatment |
| Citizen resource reviewer | 6 | Fact sheets, native share/copy, writing outline | Only 3 posts; preview URLs in copied text; no share cards/metadata or media kit; no device tests |
| Privacy/security reviewer | 4 | Preview collection disabled, minimal proposed fields, honeypot | Forms off; no active privacy contact, consent version, server-side validation/dedupe/receipt evidence, approved retention/role audit |
| Performance/deployment reviewer | 6 | Dependency-free static generator, green CI, preview at correct SHA | Remote photo fallback, no budget or browser measurements; noindex in both preview/production; no launch sitemap/rollback proof |
| Product/quality reviewer | 6 | Source-driven routes, economics unit test, clear draft status | No user acceptance, route count not quality, stale data risks, no full E2E or release checklist |
Equal weight subjective mean 5.5/10. No independent usability or expert validation. Current design is not production-ready.
## Findings
P0: keep support data collection off pending privacy governance, access controls, validation and tested form lifecycle. Keep draft status; legal/scientific expert review outstanding. Do not publish unsupported safety, market-demand, legislative status or savings claims.
P0: no browser-level testing; establish reproducible viewport, link, asset, keyboard, interaction and accessibility audit. No clipping as a substitute for compact pages.
P1: original approved design is not implemented pixel-for-pixel; photo manifest 6 records; Netlify downloads at build with external URL fallback, no verified local image integrity at audit time. Need durable approved imagery with licenses.
P1: five policy papers are short, source lists at paper level, few inline references; expand with source anchors, limitations, alternatives, complete HTML/print and versioned downloadable packets. No PDF currently.
P1: discoverability: 196 pages, no search, long region lists and claim index, some deep routes require repeated navigation. Add global search, meaningful breadcrumbs, bounded pagination and direct evidence access.
P1: no official status history engine; draft status static. No verified filing or sponsor. Keep official status separate from internal draft timeline and source timestamps.
P1: share module uses location.origin, preview shares preview URLs; avoid preview publication. No OG metadata or social image previews.
P1: no full source-link audit, generated route checker only href beginning slash; no duplicate-route rejection; no browser script, asset, focus or screenshot test. Calculator model tests cover only computational logic.
P2: no county data, interactive national comparison map or complete state review; don't fabricate values. Data views should distinguish unknown.
P2: production indexing deliberately off, no canonical sitemap, launch gates need explicit review; no automated rollbacks tested.
## Ordered next ten passes
UE-012 QA baseline + discoverability: browser viewport checks, audit artifacts, generated search index, route and asset validation. Gate: reproducible report, no false pass.
UE-013 premium visual system: people-free approved hero, locally retained licensed assets, strong nav cards, layout at 1440x900, 1366x768 and 390x844; measure actual overflow; use accessible responsive pagination instead of clipping.
UE-014 legislative reading room: expand five briefs into evidence-linked papers, one-page summary, comparison and full print/read view, version history, complete downloads and editorial review.
UE-015 legal evidence hardening: verify current primary statutes, administrative rules and federal scope; close ambiguity, review counsel gates and official session/status links. No claims of sponsorship.
UE-016 scientific evidence hardening: full text access, methods and quantitative outcomes, adverse evidence, independent review, consumer safety FAQ and claim-level citations.
UE-017 comparative/Arkansas data: complete state research, scoped map and filters, aggregate county census where available, data-driven counts, missing-value labels.
UE-018 economics and public research: robust model validation, scenario comparisons, neutral survey pilot/protocol, documented fiscal estimates where supplied; no invented demand.
UE-019 citizen/media library: sourced facts, neutral writing prompts, printable fact sheets, share cards and explicit user-controlled copy/share; verify URLs, metadata, accessible controls.
UE-020 support registration readiness: consent version, privacy contact, approved retention, restricted operator access, server-side validation, abuse protection, submission and deletion tests with synthetic data only; no public supporter records.
UE-021 release candidate: browser regression and accessibility, performance budget, review corrections, legal/food-safety gate, production indexing configuration, rollback runbook, user approval and deploy verification.
## Closure criteria
No P0 issue unresolved. Actual screenshots and browser test evidence, no unverified quality claims. Expert review status must be visible; no bill filed claim. Production publication separate from signup activation. No people in imagery. Main untouched until approved. Preserve research branch. This audit is not legal or food safety approval.
