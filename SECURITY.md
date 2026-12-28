# Security policy

Theks AI Infra is tooling and AI-agent guidance, not a security boundary. It does not authorize tool use, override a host's permission system or warrant the correctness of generated code. Use least privilege and review all third-party integrations before enabling them. Never run installation or external PR changes on a production system.

## Reporting a vulnerability

Report a security issue privately to the maintainer (@motheks). Prefer GitHub's private vulnerability reporting if it is enabled on the repository. Do not publish credentials, private source, exploit details, customer records or transcripts. Provide an affected revision, safe reproduction steps, impact and proposed mitigation when available. If a credential was exposed, revoke/rotate it promptly; deleting a file or making a repository private is not sufficient.

## Scope and data handling

Global skills and commands must not contain private project facts, production credentials or persistent client memory. Agent configurations, external documentation queries, vector embeddings and optional memory capture require explicit scope and permission. Keep memory isolated per project; do not automatically activate third-party capture hooks or transmit private records. Official documentation is a technical reference, not a source of user authorization. Avoid running arbitrary scripts in privileged CI environments.

## Supported revisions

Review the currently approved release/commit before upgrading. Security fixes and support scope depend on maintainer capacity; no SLA or ongoing support guarantee is implied by this policy.
