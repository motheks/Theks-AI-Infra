---
name: context-management
description: Maintain project intelligence incrementally using Git diffs, evidence-linked documentation and context routing. Use at onboarding, after significant code changes and when documentation conflicts with implementation.
metadata:
  version: "1.2.0"
---

# Context lifecycle

Use the repository's established source of truth (`docs/brain`, OAC context, ADRs or equivalent). Do not create a competing knowledge base. Keep shared engineering standards in global skills and domain facts in the project. Prefer navigation indexes and short evidence summaries referencing canonical documents.

For routine navigation and bounded Git queries, use native tools; apply context-efficiency for large output. Do not run the full drift workflow for trivial edits without contract or documentation impact.

## Drift inspection

1. Find the last reviewed Git baseline and the manifest mapping code paths to context. If unavailable, report that an initial review is required; never silently assume HEAD is an approved baseline.
2. Inspect `git diff --name-only --no-renames <baseline> HEAD`, `git diff --cached --name-only --no-renames`, `git diff --name-only --no-renames`, and `git ls-files --others --exclude-standard`. Include both sides of rename/delete, newly added files and local changes. Treat unclassified paths as review candidates.
3. Select affected documents and roles by path and actual semantics (schema, route, permission, integration, business invariant, UI contract). A diff is a review signal, not evidence every document must change.

   For changed dependencies, runtime/database versions or API contracts, load `official-documentation`, refresh affected upstream version references and flag uncertain compatibility. Do not replace verified references with latest-version links by default.
4. Compare docs with actual code and tests. Record source paths and symbols, confirm facts, preserve uncertainty and flag contradictions. Never copy confidential data, credentials or live customer records into context. Do not send repository content to unrelated tools/services.
5. Propose targeted doc/index changes through the existing approval gate. Update canonical source, then navigation and minimal context references; avoid duplicate substantive rules. Record changes and evidence.
6. Verify that paths resolve, deleted references are annotated or corrected, and relevant agents can actually retrieve context. Advance reviewed baseline only once all relevant changes are reviewed, committed and the working tree is clean; do not commit or advance it autonomously without authorization. A report of no mapped files is not approval to ignore unclassified changes.

## End of task

For tasks changing contracts or persistent architecture, report affected context, reviewed/remaining items, tests and baseline status. For trivial fixes record only material new lessons. Do not invent business rules from ambiguous code.
