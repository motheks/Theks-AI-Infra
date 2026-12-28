# Resolving conflicting engineering principles

Order decisions by higher-priority instructions and safety, required correctness and compatibility, repository conventions, simplicity, maintainability, then measured optimization. A repository convention does not justify an unsafe practice; disclose conflicts and propose a scoped correction.

| Tension | Decision rule |
| --- | --- |
| Small functions vs deep modules | Choose cohesion and a meaningful interface; no fixed size limit. |
| DRY vs independent evolution | Share knowledge with the same reason to change, not incidental similarity. |
| Self-documenting code vs comments | Use clear code for what; document why and non-obvious contracts. |
| TDD vs immediate incident mitigation | Prefer regression evidence; a time-critical safe fix may precede tests, with limitations recorded. |
| Abstraction vs KISS/YAGNI | Add a boundary only if it pays for itself in current requirements or verified risk. |
| Performance vs readability | Measure the bottleneck; preserve correctness and document justified complexity. |
| Strict types vs boundary flexibility | Validate external inputs, preserve domain invariants and represent uncertainty explicitly. |
| Exceptions vs result values | Respect language, contract and recoverability. Neither is universal. |
| Latest dependency vs stability | Choose a supported compatible version; plan security updates and verify changes. |
| Online DDL vs operational safety | Verify exact engine/version/table operation and load; online does not mean lock-free. |

When a choice is consequential, record evidence, alternatives, reason, trade-off, validation and remaining risk. Do not apply a principle to justify unrelated changes. The [Ousterhout/Martin exchange](https://github.com/johnousterhout/aposd-vs-clean-code) illustrates why good engineering requires judgment rather than universal recipes.
