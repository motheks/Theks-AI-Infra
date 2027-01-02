---
name: engineering-review-gate
description: Coordinate independent code review, security and regression-test gates for significant changes. Use before declaring critical fixes or features complete; complements the Clean Code review mode.
metadata:
  version: "1.1.0"
---

# Engineering review gate

Use `clean-code` review mode and the relevant specialized references; do not duplicate its heuristics. Request an independent reviewer when the host supports delegation, especially for permissions, tenant isolation, finance/payroll, data migrations, concurrency or external integrations. Keep reviewer read-only unless explicitly authorized. Avoid simultaneous writes to overlapping files. Use existing OAC CodeReviewer/TestEngineer when available.

Review the actual diff and baseline, acceptance criteria and repository context. Prioritize demonstrable correctness/security regressions and missed edge cases; cite file and line/symbol, severity, reproduction and proposed remedy. Distinguish evidence from style preference. Reviewer must check unresolved identifiers, empty authorization scopes, leading-zero string codes, tenant boundaries and rollback behavior when relevant.

For technology-specific behavior, APIs, queries, migrations and compatibility, load `official-documentation`; validate material claims against the actual version and authoritative upstream sources. Mark missing or conflicting documentation evidence explicitly.

Run focused tests and appropriate static/integration checks in safe environments. Use the project's existing test database safeguards; never run destructive checks against production. For a bug, use `root-cause-analysis`. Record commands, result codes, skipped checks and blockers. If reviewer/delegation is unavailable, disclose that independent review did not occur; do not fabricate approval.

The orchestrator remains responsible for merging findings, proposing adjustments through the existing approval workflow, and presenting a concise final report with pending risks and context drift. Do not silently waive a failed critical gate.

For changes that increase coupling or mix responsibilities, verify the `clean-code` contextual assessment and review affected consumers. Treat Architecture Guard findings as prompts for evidence-based review; size alone does not block a change. Check that reuse and native options were considered without sacrificing security or tests.
