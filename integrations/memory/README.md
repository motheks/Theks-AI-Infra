# AI Memory pilot (opt-in, not activated)

We selected [Fabio Akita's AI Memory](https://github.com/akitaonrails/ai-memory), with release 3.8.3 initially pinned in the central dependency lock. Its upstream supports local persistence, indexed retrieval, and OpenCode V1/V2 adapters. Theks does not fork upstream.

## Stage a version on Linux/WSL

Use the same public NPX package as the normal installer, replacing install with `memory plan`, `memory install` or `memory doctor`. No sudo. The install subcommand downloads the pinned x64/arm64 release archive over HTTPS, verifies the release SHA-256, streams one executable from the verified archive and stages it under `~/.local/share/theks-ai-infra/ai-memory/<version>/`. It preserves other versions and refuses overwrite. Doctor verifies staged files; it is not a service/host doctor. It does not start a service, change PATH, register MCP, enable capture, or migrate a database. Windows native setup is not managed yet.

A separate read-only GitHub-hosted smoke workflow tests staging and binary version on trusted same-repository PRs that change memory inputs, using a disposable home. It does not start the server or configure OpenCode.

## Activation acceptance gate

Run the staged binary with its documented commands only after reviewing its [versioned release](https://github.com/akitaonrails/ai-memory/releases/tag/v3.8.3) and [MCP installation documentation](https://github.com/akitaonrails/ai-memory/blob/main/docs/mcp-install.md). Upstream provides setup and `install-mcp --client opencode`; do not blindly run broad setup, hook installation or transcript import in an existing work profile. First use an isolated disposable OS user/project and synthetic data, separate configuration and storage. Confirm authenticated localhost binding and no external embedding/consolidation provider by default. No automatic activation command is provided until the host pilot verifies the actual release behavior.

- Verify exact binary version, local authentication, explicit memory writes and bounded recall.
- Verify OpenCode V2 MCP configuration and Context Mode doctor; test Orca session start/end and reload.
- Confirm data isolation between two synthetic projects, no global promotion, no raw transcript capture, no credentials or client information, and no unintended external calls.
- Compare quality, token usage and overhead with baseline.

Memory is a retrieval aid, not a source of truth. Keep reviewed architecture decisions, RCA summaries, regression evidence, constraints and handoff state only with project scope, source paths/commits and date. Local embeddings when practical. Never store passwords, tokens, environment files, production data or personal/customer information.

## Upgrade and rollback

The dependency monitor proposes new versions but does not activate them. Keep the old staged binary. For a live deployment, stop the isolated service, back up its configuration and data according to the approved upstream release docs, test restoration on a copy, and never downgrade a migrated database in place. Restore the matching prior backup and binary if needed. No automatic backup or rollback of live memory is implemented in the pilot; there is no initialized memory to migrate by default.

See [dependency governance](../dependencies/README.md), [upstream security](https://github.com/akitaonrails/ai-memory/blob/main/docs/security.md) and [data handling](https://github.com/akitaonrails/ai-memory/blob/main/DATA_HANDLING.md).

## Pilot authentication regression (3.8.3 / OpenCode 2.6.7)

Host pilot evidence: generated TOKEN=null and a custom data directory caused unauthenticated hook requests (401), silently discarded by the upstream queue. Setting AI_MEMORY_DATA_DIR and regenerating hooks in allowlist mode restored session-start, user-prompt and stop delivery in standalone mode; an unmarked synthetic checkout produced no events. Shared-server restart, restart persistence, two-authorized-project isolation and sensitive payload exclusion remain acceptance gates.

Explicit new commands (draft pilot, not automatic activation): `memory hooks` regenerates the global OpenCode V2 plugin through upstream, only for an existing private pilot directory, file-backed bearer, loopback port 49375 and disabled backfill. Stop using the shared server until its plugin is verified. `memory env` prints a shell export, never the token. Add that exact export once to the startup profile actually used by ORCA/OpenCode (review existing definitions first); launch from that shell. `memory capture-doctor` checks local files and current shell, not the running server or delivery. `memory authorize` creates a marker exclusively in the current checkout root and refuses overwrite or ancestor markers. Use only synthetic projects until the acceptance gates pass; review capture exclusions before authorizing anything. Existing MCP/service setup remains manual. No profile editing, restart, database migration or backfill is automated.

Rollback: stop the test instance, restore the upstream timestamped plugin backup and remove the managed export from the shell profile if added. Do not restore denylist while authenticated capture is active. Preserve existing data and markers. See [versioned marker docs](https://github.com/akitaonrails/ai-memory/blob/v3.8.3/docs/marker-file.md).
