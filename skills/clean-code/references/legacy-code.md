# Working effectively with legacy code

Inspired by Michael Feathers. The practical concern is code whose behavior is difficult to change with confidence, not simply old code.

## Safe-change workflow
- Locate entry points, callers, jobs, data ownership and observable contracts before editing. Inspect logs and reproduce the issue in a safe environment when possible.
- Add characterization tests to document existing behavior. Include error behavior, side effects, persistence and externally visible ordering where relevant. Do not silently bless an existing bug: mark the behavior intentionally being corrected.
- Identify a seam where dependencies can be controlled for tests: existing injection points, adapters, pure extracted logic or test doubles. Prefer a narrow seam over replacing the whole subsystem.
- Break dependencies only to the extent needed to establish verification. Keep compatibility adapters explicit and avoid forcing a new architecture through legacy boundaries.
- Preserve the user’s unrelated work and established integrations. Replace in slices rather than a big-bang rewrite; consider mixed-version compatibility, data reconciliation and a recovery path.
- For risky code without reproducible tests, narrow the patch, collect stronger evidence, use staging and document validation gaps. Escalate when required access or safe verification is missing.

Example: isolate a legacy payment calculation from a network call using an existing dependency boundary, establish the current output for representative cases, then change the requested tax rule. Do not replace the payment workflow merely to make one test possible.

Source: Michael Feathers, *Working Effectively with Legacy Code* (2004).
