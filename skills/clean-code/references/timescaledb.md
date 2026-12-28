# TimescaleDB — time-series workloads

Read `relational-databases.md` and `postgresql.md` first. Check installed extension version, edition, supported PostgreSQL version, and current features and terminology. Do not assume older compression API names match current columnstore/Hypercore APIs.

- Evaluate hypertables for genuine time-series access patterns. Confirm time dimension, chunk sizing, ingestion rate, query windows, index sizes, and unique constraint requirements for partitioning dimensions. Do not convert a normal relational table solely because TimescaleDB is installed.
- Design queries to filter by relevant time bounds, inspect chunk exclusion and representative query plans. Use consistent time zones and timestamp semantics; handle late-arriving data explicitly.
- Choose continuous aggregates when refresh windows, freshness, real-time behavior, invalidation and late data match requirements. Avoid unbounded refreshes. Verify policy and aggregate semantics for the installed extension version.
- Treat columnstore/compression as a workload and storage decision: examine segment/order choices, mutation patterns, disk, CPU and query plans. Do not enable policies indiscriminately or assume storage savings.
- Retention policies delete historical data; treat them as destructive changes. Verify legal/business retention, archive requirements, backups, dependencies and explicit approval before enabling or modifying them. Verify interaction between raw-data retention and aggregate refresh windows.
- Inspect background jobs, failed policies, chunk sizes and storage usage using supported views for the actual version. Do not hardcode catalog assumptions across releases.
- Plan extension upgrades, logical/physical backup compatibility, restore prerequisites and validation. Never directly modify internal catalogs or chunk files to solve space issues.

Primary source: [Tiger Data (formerly Timescale) documentation](https://www.tigerdata.com/docs). Consult version-specific hypertable, continuous aggregate, columnstore, retention, upgrade and backup documentation before changes.
