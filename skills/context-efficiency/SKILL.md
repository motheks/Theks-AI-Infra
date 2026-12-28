---
name: context-efficiency
description: Reduce unnecessary model context and tool output, preserve useful prompt caches, and minimize redundant agent work without losing evidence. Use for repository discovery, long debugging sessions, logs, test output, and multi-agent orchestration.
metadata:
  version: "1.0.0"
---

# Context-efficient engineering

- Load only applicable skills and focused references. Use project navigation and ContextScout first; consult real code when evidence is required. Reuse prior verified facts and do not reread unchanged files without a reason.
- Locate symbols, paths and relevant line ranges before reading full files. Use targeted Git queries, test selection, filters and bounded output. Keep full logs available locally where authorized and report actionable excerpts, not every line.
- If Context Mode is installed and its tools are actually available, prefer its bounded processing/search facilities for large approved outputs. Treat its execution tools like ordinary shell actions subject to existing approval and security rules; a local processing facility is not authorization to read sensitive files, execute destructive commands or bypass permissions. Do not ingest credentials, customer records or unrelated production logs into retained indexes.
- Do not needlessly compact or reorder stable context when cache reuse is effective. Preserve exact causal evidence, constraints, approval gates, file/symbol references, unresolved failures and test outcomes during any summary. Never claim information was inspected if it was pruned or unavailable.
- Delegate only when specialization, independence or safe parallelism provides real value. Give subagents concise scope and expected evidence; request compact structured results. Avoid competing edits to the same files, recursive delegation and repeated full context dumps. Required independent review for critical changes still applies.
- Prefer existing tools over additional MCP installations; keep optional tools disabled unless justified. Use native stats to evaluate input, cache read/write, output, reasoning, steps and task success. Compare equivalent tasks/model and all child sessions; do not claim percentage savings from a single cache-hit number or estimate.
- Preserve OAC context routing and approval gates. If an optimization tool fails, use a safe native fallback and disclose the limitation. Never allow token saving to override accuracy, regression reproduction, security or required tests.
