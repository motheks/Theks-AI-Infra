---
name: official-documentation
description: Verify technology-specific decisions against authoritative version-matched language, framework, database, API and infrastructure documentation. Use during onboarding, specialist creation, upgrades, implementation and technical review.
metadata:
  version: "1.0.0"
---

# Official documentation and version evidence

1. Identify the actual technologies and versions from manifests, lockfiles, tracked runtime/configuration files, existing schema/migrations and safe version commands. Declared ranges, resolved dependencies and deployed versions are different evidence. Do not infer the database engine solely from an ORM or SQL syntax. No live database connection, secret reads, or production access during discovery.
2. For each relevant technology, locate its official version-specific manual, API reference, release notes, migration guide or vendor-maintained upstream source at the matching tag. `references/source-catalog.md` is a starting index, not a guarantee that a version/page exists. Unknown technologies need independently verified upstream ownership.
3. Use the existing Context7/ExternalScout documentation path if available and permitted; specify the library and detected version, request only the concept needed, and verify the returned original source and version. Context7 is a retrieval aid, not itself the authority. If it is unavailable, use a permitted official website or checked-out upstream docs. Do not install a new MCP, bypass a gate, or send private code, credentials, schema or customer data to external documentation services.
4. Record concise evidence for material decisions: technology, local version evidence path, official documentation URL, documented version or tag, relevant behavior, verification date and status (verified / nearest version / unavailable / conflict). Never mark a link as verified without opening the actual source; never invent a URL, quote, or API. If exact version is unavailable, disclose the gap and do not assume a newer API is compatible.
5. Distinguish vendor-defined behavior from project-specific rules and observed implementation. Official documentation defines the technology contract; product/domain requirements come from approved project sources. If they conflict, report with evidence before editing. Do not turn an existing bug into a business rule.
6. For specialist definitions, link short references to the canonical project context and the relevant official sources. Do not dump whole manuals into prompts or duplicate global skills. Re-check only affected references when dependencies or contracts change. Critical behavior with unresolved version or documentation mismatch is a review blocker, not a reason to fabricate certainty.

For bugs use `root-cause-analysis`; for architecture discovery use `project-discovery`; for context drift use `context-management`; for critical review use `engineering-review-gate`. Keep token use bounded with `context-efficiency`.
