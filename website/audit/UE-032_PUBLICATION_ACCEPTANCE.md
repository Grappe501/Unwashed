# UE-032 — publication acceptance audit and remediation

Baseline exact development SHA 1d0555c500716be182180f293406724a4b252e2d, Netlify preview 6b163c56dcdd4c90a5ec781b, GitHub run 47752650747 both jobs success. Main a64eaee7f7b60ed3d1138f89bbec544de791e7ce unchanged, draft PR 204 commits ahead before this pass.
Static inventory: 645 routes, 19,001 href references, 78 asset references, 645 fragments, 644 reachable (only disabled thanks direct-only), 641 search records, 179 unique external URLs inventoried not fetched. HTML 2,364,504 bytes, largest 30,644; CSS 60,524; search 649,055. No static errors. 216 browser page/viewport combinations, 85 checks, zero critical, 89 observations; exactly 89 vertical-overflow entries (discovery 18, review 19, public learning 20, atlas 16, other 16). The log did not separately expose co-occurring low-severity axe/image findings. Six priority dashboard screen-fit gates passed. Most severe: discovery explorer at 320x568 2,497px beyond viewport; 390x844 1,947px; CL-06 review assignment at 320x568 1,857px; science discovery topic at 320x568 1,693px. Research detail scrolling is intentional, but these lengths burden mobile use.
PDF audit: seven passed. Legal p6 10 words; implementation p5 58 words; packet pp7/29 repeat them; precedents p6 exactly 65 words (borderline). These are flags, not visual inspection or confirmed clipping. Publication text extraction tests paragraph starts, not complete text equivalence or actual outline navigation. Human render inspection still required. 
Changes: mobile graph page size 2 at short screens and 3 at other mobile widths; desktop 8. Native keyboard-accessible evidence disclosure reduces review assignment initial length. Explicit browser observation categories and non-layout details in logs and artifact. Expanded README with build and release boundaries. No PDF generator change pending visual inspection. No production, source data, registration or sharing changes.
Prioritized remediation queue:
1. Verify new mobile pagination and review disclosure by CI and actual human use; shorten long topic paths with accessible pagination if needed.
2. Inspect PDF rendered pages and actual bookmark / link navigation; correct sparse legal and implementation tails without deleting citations.
3. Human keyboard, screen reader, zoom/reflow and PDF reading order review; automated axe is not conformance.
4. Re-audit all external source transport and substantive scope; earlier 162 tested, 179 current unique URLs.
5. Verify live preview response headers and no unintended external requests; noindex is not confidentiality.
6. Independent counsel and food safety review; no current sign-off, 99 unassigned tasks.
7. Empirical economic evidence and national unresolved classifications; distinguish research limitations from release blockers.
8. Owner-approved publication scope, branch protection, and rollback exercise before any main promotion.
9. Separate privacy/security intake review and approval before registration activation.
10. Classify content redundancy and link depth; retain canonical source records, avoid duplication of research claims.
Decision: HOLD production. Engineering candidate only. Exact revision CI and matching preview required for UE-032 acceptance. Human visual, live-network and specialist acceptance not completed.
