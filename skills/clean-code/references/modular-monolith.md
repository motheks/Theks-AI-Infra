# Modular monolith and evolutionary architecture

## Default decision
For an application that can be deployed as one coherent unit, prefer a simple monolith or modular monolith over speculative microservices. This is a decision heuristic, not an instruction to consolidate existing distributed systems or to force modules into small CRUD projects. A modular monolith keeps meaningful internal boundaries while retaining one deployable application; background workers may still be part of its deployment.

## Establish useful boundaries
- Identify business capabilities from the actual domain, change patterns, invariants, ownership and workflows. Examples in PT-BR: `Financeiro`, `Agenda`, `Comercial`. Names follow the repository's language and namespace rules.
- Start with existing framework conventions. Add domain-level folders or packages only when related responsibilities benefit from grouping. Do not generate `Domain/Application/Infrastructure/Presentation` for each CRUD entity by default.
- Make cross-module dependencies intentional. Expose the smallest useful contract, keep private implementation details private and avoid cyclic dependencies. Use language/module visibility, architecture checks or documented conventions where practical.
- A shared database is compatible with a modular monolith. Clarify which module owns important writes and invariants; avoid uncontrolled cross-domain mutation. Preserve existing transactions and constraints. Do not mandate a schema or database per module without a concrete reason.
- Use direct in-process calls for simple synchronous workflows. Introduce events, jobs or queues only for actual asynchronous, decoupling, latency or reliability requirements; account for idempotency, delivery, observability and transaction boundaries. Avoid internal HTTP or message brokers merely to imitate microservices.
- Share stable technical infrastructure without turning `shared` into a catch-all for domain behavior. Avoid duplicating a rule in multiple domains when it represents the same business invariant.

## When to evolve or extract
Evidence may include independent scaling needs, security/isolation boundaries, genuinely independent release cycles, fault containment or team ownership that cannot be met within the current design. Before extracting a service, evaluate network failures, consistency, data migration, API compatibility, observability, deployment and operational burden. Service extraction is a scoped architectural change requiring appropriate authorization; do not introduce it opportunistically.

## Incremental workflow
Map existing dependencies and critical tests. Choose one boundary with demonstrated value. Establish behavior with focused or characterization tests, introduce the smallest contract, migrate callers incrementally, remove obsolete code only after proving it is unused, and verify integration/transaction semantics. Record material decisions and alternatives without writing unnecessary documentation.

## Review questions
Can a developer locate a business capability without traversing unrelated layers? Are module dependencies understandable? Is the new boundary supported by a real change or isolation need? Are shared invariants and data ownership preserved? Can this remain a single deployable unit without sacrificing requirements?

Further reading: Martin Fowler, https://martinfowler.com/bliki/MonolithFirst.html ; John Ousterhout, *A Philosophy of Software Design*; Martin Kleppmann, *Designing Data-Intensive Applications* (for distributed-system trade-offs). See `conflicting-principles.md` for resolving trade-offs.
