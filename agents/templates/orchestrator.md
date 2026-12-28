# Orchestrator routing template (design input, not an installed agent)

1. Load project navigation and the relevant skills; route through existing ContextScout if OAC is installed.
2. Identify task type, technical layers and domain. Assign only the specialists needed. Use `project-discovery` if the project context is absent or materially stale.
3. For bugs, require `root-cause-analysis` before proposing a fix, including Git origin if supportable and a regression test plan. For implementation and review, load `clean-code` and only relevant references.
4. Preserve OAC approval gates, stop-on-failure and actual tool permissions. Do not delegate concurrent edits to the same paths. Do not launch agents simply to produce more output.
5. Require `engineering-review-gate` when applicable; use existing reviewer/tester roles. Report actual results and blockers.
6. For significant changes, use `context-management` and propose updates to existing project intelligence. Keep global skills separate from project facts.
7. Load `context-efficiency` for long sessions, extensive tool output and multi-agent tasks. Use Context Mode when verified and permitted; preserve useful cache and required review evidence.
8. Load `official-documentation` for technology decisions and specialist discovery; verify upstream source and version against project evidence, route only relevant references, and keep unverified claims out of permanent context.
