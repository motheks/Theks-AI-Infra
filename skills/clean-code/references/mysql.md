# MySQL — engine-specific practices

Read `relational-databases.md` first. Identify Oracle MySQL (or specific fork/service), exact version, storage engine, configuration, SQL modes, replication topology and availability requirements. Use documentation for that version, not MariaDB equivalents.

- Prefer appropriate InnoDB schema design for transactional applications; verify clustered primary key size/stability, secondary index costs, foreign keys and isolation. Account for gap/next-key locking where relevant, deadlocks and long transactions retaining undo history.
- Verify charset/collation, SQL modes, strictness, timestamp semantics, JSON operations, generated columns and constraints. Features differ across versions and MariaDB. Preserve client and ORM compatibility, authentication plugin and TLS settings.
- Start with `EXPLAIN`; `EXPLAIN ANALYZE` executes supported statements and has version-specific syntax/limitations. Use authorized representative reads or staging. Examine actual versus estimated rows, join access, temporary tables/sorts and index use. Do not force indexes without evidence.
- Use Performance Schema, sys schema, slow query data and InnoDB metrics as available and appropriate. Do not expose sensitive query literals or enable costly instrumentation blindly.
- Assess `ALTER TABLE` support for INSTANT, INPLACE or COPY and lock requirements for the exact operation, release and engine. Online DDL still can take metadata locks and consume disk, redo and replication capacity. DDL may implicitly commit; atomic DDL is not a user-transaction rollback guarantee.
- Tune buffer pool and connection/resource budgets against actual concurrency, I/O and memory limits. Do not set unsafe flush/binlog durability parameters or globally inflate buffers to improve benchmarks without an approved durability trade-off.
- Use supported logical or physical backup tooling and binary log recovery as required. Verify storage engines, consistent snapshot semantics, DDL restrictions, privileges, GTID/replication and restore procedures. Test recovery; a replica is not a backup.
- Check supported upgrade path, server/client compatibility, replication/GTID and rollback limits. Never point a new major version or MariaDB image at existing data blindly. Plan replica lag, failover and schema compatibility.

Primary sources: [MySQL manuals](https://dev.mysql.com/doc/), [8.4 optimization](https://dev.mysql.com/doc/refman/8.4/en/optimization.html), [8.4 online DDL](https://dev.mysql.com/doc/refman/8.4/en/innodb-online-ddl.html), [8.4 backup policy](https://dev.mysql.com/doc/refman/8.4/en/backup-policy.html). Use the actual installed version's manual before applying commands.
