---
name: root-cause-analysis
description: Investigate bugs, incidents and regressions using repository evidence, Git history and reproducible tests before proposing a fix. Use whenever behavior is wrong, unexpected or previously working.
metadata:
  version: "1.0.0"
---

# Root cause analysis

1. Establish the observed symptom, expected behavior, scope, environment and reproducibility. Separate facts from hypotheses. Read applicable repository instructions and load `clean-code` for engineering changes.
2. Inspect `git status --short`, `git diff`, and `git diff --cached` before attributing a failure to a commit. Preserve unrelated local edits. Never reset, clean, revert, amend or rebase to investigate.
3. Trace the complete data/control flow, including validation, types, null/empty values, permission boundaries, database contracts, external integrations and rendering. Check logs and tests in an authorized environment; do not query production without authorization.
4. Locate relevant changes using `git blame -L <start>,<end> -- <path>`, `git log -p -- <path>`, `git log -S '<literal>' -- <path>`, `git log -G '<regex>' -- <path>`, and `git show <commit> -- <path>`. Use rename-aware history when necessary. For merges inspect the appropriate parents. Blame is evidence of last modification, not proof of introduction. Verify parent/child behavior and relevant subsequent commits. If history is unavailable or incomplete, say so.
5. Record the introducing commit when supported: full SHA, author, date/time with timezone, subject, old/new behavior, causal chain, why detection failed, affected cases and related regressions. Distinguish documented intent from inferred intent; don't invent motives. If a commit is not provably causal, label it a candidate.
6. Reproduce the defect with a focused failing regression test, characterization test or equivalent verification when feasible. Identify negative cases (permissions, cross-tenant access, malformed inputs) and positive controls. Do not use live customer data or destructive database tests. If reproduction cannot run, record the reason and confidence limit.
7. Propose the smallest coherent correction and test plan; respect existing approval gates. Preserve the original legitimate feature and security boundaries. Never silently broaden data access when a filter cannot resolve.
8. After approval, implement, verify targeted tests and relevant integration/static checks, and request independent review for critical changes. Record exact commands/results; do not claim tests passed if not run. Update the project's existing knowledge source with the regression lesson only when reviewed.

## Required concise report

- Symptom and affected scope; confirmed cause vs hypothesis.
- Origin: commit/author/date/subject or explicit unavailable; parent/child evidence and references.
- Why it broke and escaped detection; other affected paths.
- Proposed/applied fix, regression test, verification results, residual risk and pending approval.

For example: do not infer that a numeric-looking business code is a database ID. Model the two input types explicitly and test leading zeros, nonmatching IDs, invalid codes and empty permissions.

When a regression crosses responsibilities, inspect affected consumers and change history. Use the `clean-code` assessment to distinguish a focused correction from incremental extraction. Architecture Guard metrics can guide investigation and do not establish causality.
