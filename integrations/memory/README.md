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
