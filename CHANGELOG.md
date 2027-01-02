# Changelog

## [0.9.1](https://github.com/motheks/Theks-AI-Infra/compare/v0.9.0...v0.9.1) (2027-01-02)


### Bug Fixes

* authenticate dependency proposal workflows with release App ([#27](https://github.com/motheks/Theks-AI-Infra/issues/27)) ([5b7bc5b](https://github.com/motheks/Theks-AI-Infra/commit/5b7bc5b23cae4667f98bb025ae46717c6d9e2ce520f28b864a4873399f07a5b8))
* checkout trusted main ref for release merge ([#31](https://github.com/motheks/Theks-AI-Infra/issues/31)) ([c86113d](https://github.com/motheks/Theks-AI-Infra/commit/c86113d8d4975431329d6474f42dc8441c68ec664a00ee741aae8543c2bf2d64))

## [0.9.0](https://github.com/motheks/Theks-AI-Infra/compare/v0.8.0...v0.9.0) (2027-01-02)


### Features

* automate validated Release Please merges ([#18](https://github.com/motheks/Theks-AI-Infra/issues/18)) ([0033275](https://github.com/motheks/Theks-AI-Infra/commit/00332750551fa3eddb59826bae96f78ced6d551eecb305b5606b5ae32c75274e))

## [0.8.0](https://github.com/motheks/Theks-AI-Infra/compare/v0.7.0...v0.8.0) (2027-01-02)


### Features

* add Architecture Guard and contextual design assessment ([#16](https://github.com/motheks/Theks-AI-Infra/issues/16)) ([cbc3587](https://github.com/motheks/Theks-AI-Infra/commit/cbc3587ddfad7e8d9cb811ebd711e0d9abdae74746be9692b16778cfbcfd39c7))

## [0.7.0](https://github.com/motheks/Theks-AI-Infra/compare/v0.6.0...v0.7.0) (2026-12-30)


### Features

* add explicit read-only database diagnostic probes ([433d14a](https://github.com/motheks/Theks-AI-Infra/commit/433d14a8f2e88506ae06d27f54cd61fc1b9984e8b83471cb61e2c4fe21d3b287))
* PostgreSQL and MySQL database diagnostic probes ([0b8b4cf](https://github.com/motheks/Theks-AI-Infra/commit/0b8b4cf018a9a960962460d70f6dcfc81a492169ed90b801760ad69ebd2cc312))

## [0.6.0](https://github.com/motheks/Theks-AI-Infra/compare/v0.5.1...v0.6.0) (2026-12-30)


### Features

* adaptive security policy and managed runner planning ([ecbe0db](https://github.com/motheks/Theks-AI-Infra/commit/ecbe0dbabe049c33d08e15bc6950eb7f6193abbe93ab755697ff3815984d466d))
* operational security discovery and environment declaration ([c15f9dc](https://github.com/motheks/Theks-AI-Infra/commit/c15f9dc45c4d97f2a56e1a303864b328d67d3d331b628a5e122b29562df86df6))

## [0.5.1](https://github.com/motheks/Theks-AI-Infra/compare/v0.5.0...v0.5.1) (2026-12-29)


### Bug Fixes

* mitigate indirect prompt injection in context-efficiency ([c636f39](https://github.com/motheks/Theks-AI-Infra/commit/c636f39c76b2082520e8e8d91509bbeb8048ed41009a00085fdac3bc0a435d5d))

## [0.5.0](https://github.com/motheks/Theks-AI-Infra/compare/v0.4.0...v0.5.0) (2026-12-29)


### Features

* prefer native tools for bounded agent operations ([616f0e7](https://github.com/motheks/Theks-AI-Infra/commit/616f0e782ec913aaae48a1abd737c0a048525936204c31f300d4c3b3dcb988c1))
* prefer native tools for bounded agent operations ([3967fc5](https://github.com/motheks/Theks-AI-Infra/commit/3967fc54d40c41e7cb67ad75f95724ee3f11764c640a8d04f334cd27ebff90ef))

## [0.4.0](https://github.com/motheks/Theks-AI-Infra/compare/v0.3.1...v0.4.0) (2026-12-28)


### Features

* **deps:** propose version pins and release digests for manual merge ([6bf8a51](https://github.com/motheks/Theks-AI-Infra/commit/6bf8a514ab9c500e182fbc01675cf66f12b843fa77fbe8658beb50effcd2546c))
* manage dependency pins and stage opt-in AI Memory pilot ([1b0d3bf](https://github.com/motheks/Theks-AI-Infra/commit/1b0d3bf22ea4f9709b5d16a87362c38ba03ad43d3e0e17cd25e05b7de51546ab))
* managed dependencies and AI Memory pilot (0.4.0) ([7369080](https://github.com/motheks/Theks-AI-Infra/commit/7369080b4570076ac13fc447a7cf5ae849e37eef2bebebed4cf488087df403c6))


### Bug Fixes

* **ci:** resolve event ref and verify exact commit before validation ([5e60a20](https://github.com/motheks/Theks-AI-Infra/commit/5e60a20d88e830b2898b376b9de7d89c2e4504b4bdb65592582851134b4c899f))
* **ci:** select Git object format from event SHA ([7a318ec](https://github.com/motheks/Theks-AI-Infra/commit/7a318ec4baf3652173e4456f0202d7959e0e8652032879e0c1cb8a9bcaa11912))
* support public HTTPS installation and update (v0.3.1) ([3df0b46](https://github.com/motheks/Theks-AI-Infra/commit/3df0b46246f0681aad75953e4db3ec320ac4abbd672831200ee605f4e297b44e))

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
