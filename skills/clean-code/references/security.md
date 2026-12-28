# Secure software engineering

Security is part of correctness. Use threat modeling proportional to risk and the repository's existing controls. Consult version-specific framework guidance and applicable requirements; do not disable protections to make a task pass.

## Application and trust boundaries
- Authenticate and authorize separately. Enforce object/tenant-level permissions on the server, deny by default and test cross-tenant access. Do not trust client-supplied roles, identifiers or hidden UI controls.
- Validate input shape, type, size and allowed values. Parameterize SQL; avoid shell interpolation and unsafe deserialization. Encode output for the destination context; use framework CSRF, session and XSS protections as appropriate.
- For outbound requests, consider SSRF and destination restrictions, redirect handling, timeouts and network boundaries. Validate uploads by content and size; isolate storage and avoid serving untrusted content as executable.
- Use supported crypto and TLS; never invent encryption schemes or disable certificate verification to bypass an error. Treat secret values as sensitive in logs, test fixtures, build output and diagnostics.
- Avoid exposing credentials, tokens, personal data, full database dumps or production configuration. Use approved secret stores, rotation and least-privilege identities; report suspected leaks without reproducing secret values.

## Supply chain and operations
- Inspect existing versions, lockfiles and trusted package sources. Assess vulnerability applicability and compatibility before upgrades; do not blindly replace packages or ignore verified findings.
- Minimize runtime privilege, exposed ports, filesystem permissions and service-account grants. Keep necessary audit trails without sensitive payloads.
- Distinguish safe local verification from production scanning, penetration testing, configuration changes or credential rotation; obtain explicit authorization for disruptive or out-of-scope operations.
- For incidents, preserve evidence, contain through authorized actions, and plan recovery. Do not destroy logs or data while diagnosing.

## Verification
Test authorization failures, invalid inputs and relevant abuse cases, including tenant isolation and secret redaction. Use existing SAST/dependency/image tooling when available. Report actual results and unresolved risks; no tool proves complete security.

Primary references: [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/), [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/), [NIST SSDF](https://csrc.nist.gov/projects/ssdf).
