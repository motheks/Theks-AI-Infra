# Persistent memory evaluation (not installed)

## Recommendation

Pilot [akitaonrails/ai-memory](https://github.com/akitaonrails/ai-memory) first. Its upstream documentation describes agent lifecycle hooks, project-scoped Markdown/Git knowledge, SQLite full-text and optional vector retrieval, local embeddings, and native OpenCode V1/V2 support. It fits our multi-agent engineering work better than adding a raw vector store alone. Start with MCP recall/write of approved summaries; defer automatic transcript capture until data controls and compatibility have been verified.

Other candidates: [Basic Memory](https://github.com/basicmachines-co/basic-memory) (Markdown/knowledge graph, appropriate for explicit note-centric workflows), [Qdrant MCP](https://github.com/qdrant/mcp-server-qdrant) (semantic store/retrieve building block, requires our own governance and lifecycle), [Mem0](https://github.com/mem0ai/mem0) (general memory SDK/platform; hosted MCP is not our preferred default for private client data). Do not deploy several overlapping memory systems without a measured need.

## Boundaries

- Shared skills, approved project documentation, Git history and official vendor sources remain authoritative. Memory is a retrieval aid with provenance, date, scope, commit/source paths and correction status; stale or conflicting records never override verified code or approved rules.
- Only retain reviewed architectural decisions, RCA summaries and regression evidence, known constraints, and handoff state. No passwords, tokens, `.env` contents, customer/employee data, production rows, raw transcripts or unrelated client material. Never promote project-specific facts to global scope automatically.
- Pilot on a synthetic repository first. Use local embeddings where practical, no external consolidation provider by default, and localhost-only authenticated access. Before enabling hooks or remote service, review actual release docs and capture exclusions, permissions, retention/deletion, backup, egress, and tenant/workspace isolation. Verify with harmless synthetic canaries; redaction alone is not a security boundary. Never expose memory MCP publicly or use privileged access as a workaround.
- Both Orca and Context Mode use integrations/hooks. No compatibility claim until tested together with actual OpenCode V2. Confirm MCP list, plugin list, session start/end, bounded recall, capture exclusions, cross-project isolation and Context Mode doctor. Measure end-to-end token use, retrieval quality, context leakage and overhead against a comparable baseline. Maintain rollback steps; no automatic activation in install/update.

Upstream references (consult version-specific release docs before installation): [architecture and overview](https://github.com/akitaonrails/ai-memory), [cookbook](https://github.com/akitaonrails/ai-memory/blob/main/docs/cookbook.md), [release notes](https://github.com/akitaonrails/ai-memory/releases), [data handling](https://github.com/akitaonrails/ai-memory/blob/main/DATA_HANDLING.md). Review the actual approved release artifacts and checksums; don't run an unreviewed latest installer.
