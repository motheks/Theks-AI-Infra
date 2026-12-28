# Engineering at scale — review, CI and long-term maintenance

Inspired by Kent Beck, David Farley, Michael Feathers and Software Engineering at Google.

## Evidence and fast feedback
- Identify the smallest observable behavior that establishes acceptance. Prefer a failing regression test before a bug fix when feasible, and distinguish a test that fails for the expected reason from infrastructure failure.
- Use focused unit tests for domain logic, integration tests against actual boundaries (including the real database dialect where SQL semantics matter), and end-to-end tests for critical journeys.
- Tests should be independent, deterministic, meaningful and maintainable. Control clocks, random seeds and external dependencies where needed; do not mock the system's critical behavior away.
- Test negative paths: unauthorized access, missing/invalid data, retry behavior, transactions, cancellation, concurrent requests and partial failures where relevant. Avoid broad mocking or snapshots that accept broken behavior.
- Use the established CI checks. For riskier changes verify migrations, builds and compatibility in a disposable or staging environment. Keep test fixtures free of live secrets and production personal data.
- Report actual commands, environment, pass/fail status and skipped checks. A successful build or lint run is not proof of functional correctness. Do not hide failing checks.

## Delivery and long-term maintenance
- Keep changes reviewable and independently understandable. Separate unrelated formatting or dependency upgrades. Prefer small compatible releases over risky big-bang rewrites.
- Establish deployment prerequisites, mixed-version behavior, health signals, rollback limits, ownership and recovery. A code rollback does not necessarily undo a migration or external side effect.
- Use observability to test hypotheses and measure outcomes. Define latency/error/availability targets where material; do not optimize solely for a synthetic metric.

## Scale and long-term ownership
- Optimize for maintainability across time and contributors. Document public contracts, ownership, unusual decisions and deprecation plans; avoid imposing process overhead meant for much larger teams.
- Review for correctness, security, compatibility, reliability, performance and usability first, not personal style. Keep actionable findings separate from optional suggestions; cite file/location, triggering condition, impact and evidence.
- Treat dependencies as long-term liabilities as well as capabilities. Check license, maintenance status, security, compatibility and transitive impact before adding one; verify manifests, lockfiles and installed versions.
- Plan API changes for existing callers, additive rollout and removal only after confirmed migration. Use tooling for large mechanical changes only when scope and verification justify it.
- Keep CI signals reliable: isolate flaky tests, identify baseline failures, and report exact verification rather than hiding red checks. Do not optimize a metric in isolation.

Sources: [Software Engineering at Google](https://abseil.io/resources/swe-book) (particularly code review, testing, dependency management and large-scale changes); Kent Beck, *Test-Driven Development: By Example* and *Tidy First?*; Michael Feathers, *Working Effectively with Legacy Code*; David Farley, *Modern Software Engineering*. See `bibliography.md`.
