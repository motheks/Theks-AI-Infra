# Clean code and readability

Primary inspiration: Robert C. Martin, *Clean Code*. Interpret its advice as heuristics; see `conflicting-principles.md` for tensions with other approaches.

## Practical rules
- Use names that reveal domain intent, units, effects and ownership. Match local naming conventions; do not rename public interfaces casually. Avoid vague distinctions and misleading container or type names.
- Keep functions cohesive and at a useful level of abstraction. Extract a named operation when it hides meaningful detail, not just to meet a line count. Prefer explicit inputs over hidden global dependencies.
- Make normal control flow easy to follow. Use guard clauses where clearer, avoid clever expressions, and preserve short-circuit and evaluation order. Boolean parameters are a design signal, not an automatic defect.
- Distinguish absence, expected rejection and unexpected failure. Follow language idioms and existing error contracts; neither exceptions nor result values are mandatory everywhere. Model nullable values explicitly when appropriate.
- Keep related code together. Format using repository tools; avoid unrelated churn. Preserve useful comments about why, invariants, security, interoperability and unusual constraints. Remove redundant comments only within scope.
- Apply SOLID to real coupling and change costs. Do not invent service/repository/interface layers for their own sake. Share knowledge, not incidental textual similarity.
- Remove dead code only after checking indirect consumers, jobs, reflection, routes and configuration. Do not mistake a public or dynamically called function for unused code.

## Review checklist
1. Can a maintainer discover the domain rule and failure contract quickly?
2. Are side effects and dependencies apparent at the call site?
3. Are abstractions useful and names accurate, including units and boundary semantics?
4. Is the change minimal, compatible and covered by meaningful verification?

Example: prefer an explicit `calculateInvoiceTotal` with clear decimal money semantics to an ambiguous `processData`. A short wrapper around an obvious framework call may add no information; a wrapper enforcing a real invariant can be valuable.

Source: Robert C. Martin, *Clean Code* (2008); see `bibliography.md`.
