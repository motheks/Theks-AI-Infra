# Data-intensive systems and integrations

Inspired by Martin Kleppmann and Martin Fowler. Apply only the concepts required by the system; do not introduce distributed infrastructure for a local problem.

## Core practices
- Identify the source of truth, write owners, consistency expectations, failure domains, and invariants. Specify what happens when reads are stale or a request is repeated.
- Prefer a local transaction when one database owns the operation. Avoid pretending that an HTTP call, queue publish and SQL commit form a single atomic operation. Consider a transactional outbox, reconciliation or compensation only when required.
- A retry is safe only when semantics permit it. Use bounded backoff, timeout budgets and idempotency keys or uniqueness constraints where duplicate effects matter. Distinguish a known failure from an ambiguous commit or response timeout.
- Treat delivery guarantees, ordering and replay as explicit contracts. Consumers must tolerate duplicates if the transport can redeliver. Never promise end-to-end exactly-once without demonstrating the full protocol.
- Design read models and caches for a stated freshness requirement; define invalidation, TTL, ownership and behavior on cache failure. Do not cache authorization or sensitive data without a security design.
- For batch jobs and imports, use bounded chunks, checkpoints, stable ordering and idempotency. Account for late data, time zones, schema evolution and reconciliation. Avoid unbounded memory and transactions.
- Replication is not backup. Account for lag, split-brain risks, failover, restore testing, RPO/RTO and operational capacity. Do not perform a failover or topology change without authorization.
- Preserve API contracts and use additive schema evolution where feasible. Plan compatibility for rolling or mixed-version deployments.

## Decision workflow
- Define the durable record, ownership and invariants before introducing a stream or another datastore. Model schema evolution, deletion and retention across replicas and derived views.
- Document the required consistency per operation, including read-your-writes, ordering scope and acceptable staleness. Test conflict handling and recovery after partial failure.
- For queues and event processing, bound retries and backlog, define poison-message handling and replay semantics; monitor lag and age. Reconcile business state rather than assuming a successful transport acknowledgment proves the transaction committed.
- Choose partitioning and replication from actual workload and failure requirements; validate hot keys, rebalancing cost, recovery and operational ownership.

Source: Martin Kleppmann, *Designing Data-Intensive Applications* (and later editions with their credited coauthors); see `bibliography.md`.
