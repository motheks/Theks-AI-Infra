# Changelog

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
