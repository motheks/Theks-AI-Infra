# Safe refactoring

Inspired by Martin Fowler, Kent Beck and Michael Feathers.

## Workflow
1. Define observable behavior to preserve: outputs, errors, authorization, transactions, side effects, event ordering, public API and stored data.
2. Inspect call sites and dependencies; reproduce the bug or establish characterization tests for risky behavior. Existing behavior may be wrong: distinguish intentional preservation from the requested fix.
3. Separate structural edits from behavior changes when practical. Make small coherent steps; run focused checks after each meaningful step. Do not commit, reset or stash user changes without authorization.
4. Prefer a seam around difficult external dependencies to enable tests, rather than replacing the whole subsystem. Keep temporary adapters explicit and remove them when appropriate and in scope.
5. Compare diff and tests against the baseline. If a safe refactoring cannot be verified, narrow scope and report limitations.

## Technique selection
| Symptom | Candidate | Guardrail |
| --- | --- | --- |
| Tangled coherent subtask | Extract Function | Preserve evaluation order, I/O and exceptions |
| Unhelpful forwarding wrapper | Inline Function | Preserve public callers and contract |
| Mixed responsibilities | Extract Class / Move Function | Ensure dependencies and ownership improve |
| Branching hides business rules | Decompose Conditional / guard clauses | Preserve branch precedence, side effects and short-circuiting |
| Repeated representation or mutation | Encapsulate Variable | Check serialization and external callers |
| Multiple distinct processing stages | Split Phase | Preserve types, ordering and failure semantics |
| Unused implementation | Remove Dead Code | Check dynamic usage, reflection, jobs, routes, configuration and consumers |
| Complex parameter group | Introduce Parameter Object | Use a genuine domain concept; preserve API compatibility |

## Tidy first, or later?
Do a small preparatory cleanup if it clearly reduces risk or implementation cost. If unrelated cleanup is large, defer it and explain why. Do not bundle cosmetic churn with incident fixes. Refactoring is behavior-preserving by definition; a feature or bug fix is a separate behavioral change.

Primary source: [Fowler's book](https://martinfowler.com/books/refactoring.html), [catalog](https://refactoring.com/catalog/); Kent Beck, Tidy First?; Michael Feathers, Working Effectively with Legacy Code.
