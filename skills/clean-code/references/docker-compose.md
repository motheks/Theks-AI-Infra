# Docker Compose — deployment and service operations

Identify the actual Compose plugin, project, environment and deployment conventions. Read `docker.md` for image, security and runtime guidance.

## Compose and operations
- Preserve project name, service names, image tags, external networks, volumes, published ports and reverse-proxy contracts unless intentionally changed. Verify resolved configuration, interpolation, profiles and deployment-specific override files.
- Service startup is not service readiness. Use a meaningful health check and supported `depends_on` conditions where appropriate; applications must also handle dependency restarts and transient disconnects. Health checks do not automatically restart unhealthy containers in plain Docker.
- Persist database/application data in explicit volumes or managed storage; do not store important data only in a writable container layer. Verify image-specific data paths and ownership before upgrades. Avoid exposing database ports publicly by default.
- Avoid `docker compose down -v`, volume removal, pruning, broad permission changes and production restarts without explicit authorization. Do not recreate a service just to inspect it. Never assume a volume snapshot is database-consistent.
- Plan deployment with known image identifiers, configuration validation, backup/recovery, migration ordering, readiness and rollback criteria. Do not claim Compose provides rolling zero-downtime deployment or HA by itself. Test the actual reverse proxy, TLS and networking behavior when in scope.

## Validation ladder
1. Inspect Dockerfile, Compose files, env-variable names (not secret values), existing CI and deployment runbooks. Identify production versus disposable context.
2. Validate using installed `docker compose config --quiet` when supported, with the exact files/project settings. A rendered config may expose secrets; do not paste it into reports.
3. Build and test only in an authorized environment; assess build scripts/network access first. Use existing CI, smoke tests, container logs, health and image inspection as appropriate.
4. For production changes, show exact target services, persistent resources, expected interruption, prerequisites, rollback limits and monitoring. Obtain authorization before executing operational changes.

## Change and recovery checklist
- Identify exact compose files, profiles, project name and working directory; compare current and desired image identities, volumes, networks, ports and health checks. Preserve existing naming and external resources.
- Validate without printing secret-bearing configuration. In authorized staging, test dependency readiness, restart behavior, connectivity, persistent data and reverse proxy integration.
- Confirm backup/restore evidence and migration compatibility for stateful upgrades. Never assume rollback to an old image will read a newer database format.
- For authorized deploys, scope operations to the required services and define success, monitoring, interruption and recovery. Do not use broad prune or volume deletion as troubleshooting shortcuts.

Official sources: [Compose production](https://docs.docker.com/compose/how-tos/production/), [startup order](https://docs.docker.com/compose/how-tos/startup-order/), [Compose secrets](https://docs.docker.com/compose/how-tos/use-secrets/), [Compose documentation](https://docs.docker.com/compose/).
