# UE-020 — Support registration governance
Status: collection disabled in all environments. Proposed policy v0.1; not approved. No personal records acquired or live service configured.
## Decision and threat model
Netlify form inventory returned empty. Netlify static forms offer honeypot/spam filtering, not a verified atomic consent-validation and deduplication boundary. Retire the original env-only activation path. Do not enable form detection or deploy a real intake until the owner approves the privacy policy and an end-to-end server-side path passes independent review. No public supporter totals, maps, ZIP breakdowns, targeting, voter-file matching, newsletters, third-party sharing for unrelated purposes or publication of individual names.
## Proposed minimum record
Name, email, five-character ZIP (preserve leading zeros), separate adult and affirmative consent attestations, consent version and draft version, server receipt time. Email normalization is a provisional duplicate key, not proof of identity. The production adapter must use atomic uniqueness and generic public responses so an outsider cannot test whether a person supports the proposal. No raw PII in logs, URLs, analytics, build artifacts, test fixtures or GitHub. No bulk exports by default.
## Access and lifecycle
Owner appoints data steward and approves a real monitored privacy mailbox. Least privilege, named accounts, MFA, no shared credentials. Record access/deletion actions without contact data in public logs. Verify a requester's authority privately before disclosure or deletion. Proposed retention maximum 12 months from receipt (or earlier when no longer needed), subject to approved policy and applicable obligations. Review retention monthly; delete from live storage and manage backups, exports and processor copies according to documented schedules. No promise of immediate backup removal. If collection is later enabled, rollback must disable the server endpoint, not just hide the form.
## Live intake acceptance gates
1. Owner approval, published policy, real privacy contact, identified processor and permissions.
2. Verified private storage with server-side validation, current consent, receipt time and atomic deduplication; no public read or enumeration.
3. Rate limiting, bot mitigation, body limits, no sensitive request logging; generic responses; test bypass attempts.
4. Separate synthetic staging store; verify insert, duplicate race, invalid input, access denial, deletion, retention and rollback. Never send test records to production.
5. Confirm no real records in preview/build/search, verify administrator access, and explicit release authorization.
## Current implementation
Pure validation and a transient in-memory synthetic registry for unit tests only. No endpoint or durable store. All build contexts fail closed, including production with enablement variables. Existing preview layout retained with disabled controls. Data stewardship, approved policy, private storage, authenticated admin workflow, rate limiting, production deletion and actual integration tests remain outstanding.
