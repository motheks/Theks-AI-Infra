---
description: Review project context and specialist drift against Git and official documentation
---

Load `context-management`, `project-discovery`, `official-documentation` and `context-efficiency`. Use the existing canonical navigation and reviewed baseline. Inspect changed paths, dependency and database-version evidence, affected domains, existing specialists and their references. Review staged, unstaged, untracked and committed changes using the relevant Git baseline; flag missing baselines rather than inventing one. Refresh only affected official version-specific references; report unknown versions and inaccessible sources. Identify outdated or duplicate roles, conflicting rules and stale routing; do not create roles automatically merely because a dependency exists.

Present the proposed context/agent changes and evidence before any writes. After explicit approval update only reviewed project configuration and canonical context, preserving approval gates and local edits. Do not modify application code or autonomously commit/advance the baseline. Verify discovery, permissions, skills and routing. If running noninteractively, stop at the report.

## Operational security
Read the operational-security skill. Discover managed runner adapters with `theks-ai-infra run discover` in the project root. Review existing runner manifest drift and propose changes; never overwrite automatically. Current runners are plan-only; never bypass blocked execution. Report migrations explicitly, including indirect ones.
