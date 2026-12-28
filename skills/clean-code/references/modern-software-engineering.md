# Modern software engineering and delivery

Inspired by David Farley, *Modern Software Engineering*. Treat engineering as a feedback-driven discipline: make small hypotheses, measure outcomes, and improve the system incrementally.

- Define acceptance and operational outcomes before implementing. Use repeatable tests and representative evidence rather than confidence based on appearance.
- Keep changes small, modular and deployable when practical; minimize the time between implementation and meaningful feedback. Avoid unrelated rewrites.
- Separate build, verification and release. Use reproducible artifacts and pinned/locked dependencies with a deliberate update policy. Promote the same verified artifact when the existing pipeline supports it.
- Treat configuration and schema changes as part of delivery. Plan backward compatibility, ordering, data backfill and recovery. A rollback of code is not necessarily a rollback of data.
- Use existing CI and staging, and monitor latency, error rate, saturation and business correctness where relevant. Define success and abort criteria for risky rollouts.
- Use feature flags only when they solve a real rollout risk; assign ownership, safe defaults, test both paths and remove obsolete flags.
- Do not deploy or restart production merely to verify local code. Identify operational permissions, blast radius, observability and recovery before changing a live system.

Report what was actually verified and where; distinguish local checks, CI, staging and production evidence. See `test-driven-development.md` and `engineering-at-scale.md` for complementary guidance.

Source: David Farley, *Modern Software Engineering* (2021).
