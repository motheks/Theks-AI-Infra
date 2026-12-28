# Changelog

## 0.4.0

- Centralize version pins for Skills CLI, Context Mode and AI Memory; monitor OpenAgentsControl without modifying project installations.
- Add opt-in Linux/WSL versioned AI Memory binary staging using published SHA-256 hashes; no service, MCP registration, hooks or migration by default.
- Add daily release-metadata update PRs with proposed pins and AI Memory asset digests, without changing active main pins before merge.
- Document solo-maintainer review policy and manual integration/rollback acceptance criteria.

## 0.3.1

- Switch public distribution to HTTPS without requiring GitHub SSH credentials. Scope updates to the Theks repository and document migration of legacy SSH locks.
- Add regression coverage for the public source and update selector.
- Select the Git object format (SHA-1 or SHA-256) from the event commit, resolve the event ref before checkout, and fail closed unless HEAD matches the triggering commit exactly.
- Document project mission and architecture in English and Brazilian Portuguese.
- Add Apache 2.0 license for original work, recognize Clean Code's author and preserve external reference provenance.
- Add contribution/review and security policies, pull-request checklist, CODEOWNERS, and deterministic GitHub Actions quality gate with read-only permissions, pinned actions and repository hygiene checks.

## 0.3.0

- Add official-documentation skill with versioned upstream evidence and an adaptable source catalog.
- Add global OpenCode `/theks-onboard` and `/theks-sync` workflows, installed by the unified CLI without overwriting user-edited commands.
- Add plan-only CLI project workflows and connect specialist discovery, review and context maintenance to official documentation.
- Document persistent-memory evaluation separately; no memory server or capture hooks are installed.

## 0.2.1

- Fix nested npm execution: explicitly select the `skills` and `context-mode` packages, isolate inherited npm package/call configuration, and preserve SSH credentials and other environment settings.
- Add regression coverage for nested npm package selection.

## 0.2.0

- Add private Git-backed `theks-ai-infra` CLI with install/update/doctor and optional Linux/WSL Node setup.
- Pin Context Mode 2.2.25; use official setup and validation, without restarting OpenCode services.
- Add context-efficiency skill and deterministic CLI tests.

## 0.1.0

- Import Clean Code 3.2.0 from the user's Drive with 26 Markdown references.
- Add RCA, project discovery, context management and independent engineering review skills (1.0.0).
- Add provider-neutral role templates, OAC onboarding instructions, a read-only context drift helper and validation tests.
- Distribute via the existing `npx skills` CLI; no new package is published to npm.
