# UE-079 browser recovery — proposed, not executed

Baseline: 4eff02ca967d9565390c4ae920d7803c26f12708. Workflow 47901040213: validate 146913988483 success; browser 146913988681 failure (45-minute command timeout, exit 124); readiness 146945700019 skipped. Partial diagnostic archive 16100506542, 75 files, 22,087,649 bytes. Screenshot contents not inspected. Preserve baseline ref and production.

## Proposed isolated engineering branch
Create a new branch from the exact static baseline, not the research branch. Inspect checkpoint and diagnostic artifact first; identify actually completed tasks and any critical defects. Distinguish intentional vertical article length from horizontal reflow defects. Do not waive accessibility or dashboard-fit requirements.

## Bounded execution
Inventory every existing browser assertion, route, viewport and interaction as stable task IDs. Partition page sweeps by viewport and deterministic route chunks; isolate functional interactions, no-JS, reduced motion, analytical reconciliation and deployed acceptance as separate jobs. Set per-navigation and per-task deadlines and a job deadline (initial target 15 minutes per shard, tune from measured timings). Each job emits exact revision, task manifest hash, attempted/completed IDs, findings, screenshots and atomic checkpoints even on failure. Keep all existing assertions and all route/viewport combinations; no skipped tests. Build once per exact SHA and verify identical artifact hashes across shards. Prevent concurrent production deployment.

## Aggregation gate
Fail closed on missing, duplicated, mismatched or incomplete task IDs, timeout, critical finding, or wrong revision. Require all original static gates, frozen hashes, exact legislative excerpts and full browser coverage; review actual screenshot artifacts and resolve demonstrated defects before rerun. Run exact-revision immutable preview checks separately. No production promotion without explicit approval. Strategy only; no workflow modifications, dispatch or browser acceptance claimed.
