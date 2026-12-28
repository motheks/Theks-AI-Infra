# Relational database engineering — common baseline

Always read the engine-specific reference. Determine vendor/version, schema, storage engine/extensions, workload, table sizes, write rate, replica topology, connection pool, available disk, and environment using authorized evidence. Do not assume production access or permission to modify data.

## Correctness and data modeling
- Prefer database constraints (primary keys, unique, foreign keys, check constraints where supported) for invariants that must survive concurrent writes. Use appropriate types, precision and explicit time-zone semantics; use exact numeric representations for money.
- Parameterize values; allowlist dynamic identifiers and ordering because placeholders generally cannot bind SQL identifiers. Grant minimum required privileges; separate application roles from administrative/migration roles where feasible.
- Design transactions around the invariant. Keep them short; avoid unrelated network I/O inside. Choose isolation deliberately, check lock behavior, and retry only complete safe transactions on recognized transient conflicts. Handle ambiguous commit outcomes.
- Preserve charset/collation, null semantics, ordering, identity/sequence behavior, unique keys and tenant isolation. Verify ORM behavior and raw SQL against the actual engine.

## Performance diagnostics
- Establish a baseline with query latency, throughput, locks, waits, connections, disk/I/O, memory and replication lag where available. Avoid blanket tuning rules or changing global configuration from a generic sizing formula.
- Start with query text/shape, schema, existing indexes, row estimates, workload and an estimated execution plan when safe. Execution-based analysis runs the statement and can be expensive or modify data. Do not run write analysis on production as a diagnostic.
- Index for actual predicates, joins, ordering, selectivity and workload. Consider leading columns, covering strategies where supported, storage/write cost, maintenance and redundant indexes. A scan may be the correct choice.
- Avoid N+1 access, unbounded results, oversized transactions and repeated full-table work. Consider stable keyset pagination or bounded batching for large datasets, preserving deterministic ordering and correctness.

## Schema and data migrations
1. Identify current and target schema, affected versions and callers, table size, lock/rewrite/copy requirements, disk/WAL/binlog, replication impact and downtime tolerance.
2. Prefer additive expand/contract changes for mixed-version deployment: add compatible structure, deploy compatible code, backfill safely in bounded batches, validate data and consumers, then retire obsolete structure in a separately authorized step.
3. Test on representative non-production data. Use explicit lock/statement budgets where supported, bounded resumable backfills, and observable progress. Check partial completion and failure behavior.
4. Confirm recovery method, backup freshness, restore test or recovery evidence appropriate to risk. A transaction or down migration cannot be presumed to undo data loss, DDL or external effects.
5. Validate constraints, row counts, sampled or reconciled values, query plans, application behavior and replica health. Do not delete, truncate, drop, rewrite tables, switch engines, change retention or run production migrations without authorization.

## Backup and recovery
- Define RPO/RTO and choose logical/physical backups and point-in-time recovery according to the specific engine and supported versions. Include required roles/grants, configuration, extensions, logs and keys as applicable.
- Protect backups from credential exposure and unauthorized access; encrypt and test restoration in an isolated environment. Verify scope, integrity, restore duration and application-level consistency. Replication and container volumes alone are not backups.
- Never restore over a live database without explicit approval, verified target and recovery plan. Do not promise recovery based solely on a successful backup command.
