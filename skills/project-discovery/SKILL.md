---
name: project-discovery
description: Discover existing repository architecture, technology versions, domain boundaries, tests, data contracts and security constraints; recommend project-specific agent roles and context without duplicating existing documentation.
metadata:
  version: "1.1.0"
---

# Autonomous project discovery

Read existing `AGENTS.md`, agent configuration and context indexes first. Discovery is read-only: no code edits, dependency installation, production access or secret reads. Use tracked file inventory, manifests, lock files, routes, migrations, tests, public schemas, docs and targeted Git history. Do not index vendor/build/cache directories or credentials.

1. Determine the actual repository root, languages, framework/database versions, module boundaries, entry points and test/validation commands. Verify versions against manifests and lockfiles; distinguish installed versions where available. Load `official-documentation` and verify matching-version upstream sources for the technology and host schema; include links, version evidence and unresolved documentation gaps in the report.
2. Map major flows end to end: UI/API → validation/service → persistence/integration. Identify domain vocabulary, invariants, authorization and tenancy boundaries. Link evidence to exact repo-relative paths, symbols and tests; label behavior observed, documented rule or hypothesis. Do not encode existing bugs as requirements.
3. Detect existing specialists, skills, approval gates, context routing and source-of-truth docs. Reuse them rather than creating duplicate roles. Keep global standards separate from local facts. Use concise context indexes, deep links and relevant references only.
4. Recommend technical specialists only for meaningful responsibility gaps (database engine, backend framework, frontend stack, infrastructure/security) and domain specialists only where stable business complexity warrants it. Prefer one domain specialist with separate context files to unnecessary agents. For each role specify purpose, scope, exclusions, evidence paths, least privilege, skills, routing triggers, applicable authoritative versioned documentation links and validation.
5. Produce a discovery report with uncertainties, contradictions and proposed files/role changes. Ask only for essential unresolved facts. Await project approval before writing configuration. Preserve existing local edits and existing OpenAgentsControl workflow.
6. Generate agent definitions using the installed host's documented schema; do not assume OpenCode V1 and V2 are interchangeable. Make explicit skill loading and ContextScout routing part of each applicable role. Never hardcode provider/model or broad permission grants.
7. Verify discoverability through the actual host, context routing through the existing context scout, and effective delegation/permissions with a benign read-only task. Mark untested integrations clearly.

For future changes, use `context-management` to detect drift. Do not keep secrets, personal data, production records or organization-specific knowledge in the shared skill repository.

For relevant modules, identify responsibility boundaries and consumers from targeted evidence. Route architectural decisions to the mandatory contextual assessment in `clean-code`; use Architecture Guard metrics only when useful. Avoid a full scan for every task.
