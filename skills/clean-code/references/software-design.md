# Software design and complexity

Apply pragmatic interpretations of Robert C. Martin, John Ousterhout, Andrew Hunt and David Thomas. This is original operational guidance, not a substitute for the books.

## Design around change and complexity
- Identify the domain concepts, invariants and boundaries before selecting a pattern. Prefer explicit, familiar representations and minimize the knowledge required to change one feature.
- Optimize total complexity, not file count, function length, or number of interfaces. A cohesive module can be substantial if it hides implementation detail behind a stable, understandable contract.
- Extract a function when its name captures meaningful intent or improves isolation, not just to shorten the caller. Inline when the abstraction adds indirection without information.
- Keep interfaces smaller and more stable than their implementations where practical. Do not expose internals through a dozen trivial getters or introduce forwarding layers with no independent responsibility.
- Use SOLID as diagnostic questions: does this unit have coherent responsibilities? Can callers rely on substitutability? Do clients depend on operations they do not need? Are dependencies explicit and replaceable where useful?
- Prefer one authoritative representation of business rules. Similar code in independent contexts may evolve separately; do not merge it merely to satisfy DRY.
- Make defaults safe and errors explicit. Consider the cost of learning a module, reading its call sites, and finding affected behavior.
- Document why, constraints, invariants, ownership and trade-offs that types and names cannot express. Keep public contracts discoverable.

## Design decision checklist
1. What change or risk is this abstraction solving now?
2. Is there already a compatible project convention or framework feature?
3. Will it reduce the total effort required to understand, test and modify behavior?
4. Does it preserve public contracts, isolation, failure semantics and operational behavior?
5. Can it be implemented incrementally and verified without unnecessary churn?

## Examples
- A Laravel controller that invokes an existing policy and performs a simple Eloquent query does not automatically need a repository, interface, DTO and service. Extract complex domain rules or repeated policy only when they form meaningful boundaries.
- A React component may contain related rendering and interaction logic; split on responsibility and reuse, not on a universal line count.
- A shared helper that hides network timeouts, retries and error translation may be valuable; a wrapper around one obvious native method may not be.

Sources: Clean Code; A Philosophy of Software Design; The Pragmatic Programmer; [Martin/Ousterhout discussion](https://github.com/johnousterhout/aposd-vs-clean-code). See bibliography.
