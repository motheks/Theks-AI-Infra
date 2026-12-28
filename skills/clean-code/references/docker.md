# Docker — builds, runtime and supply chain

Use Docker's official documentation as the primary authority for commands and feature support. Detect the actual Engine, Compose plugin, BuildKit, image architecture, deployment target and environment. Do not assume a development configuration is production-safe.

## Build and supply chain
- Use trusted, supported base images appropriate to the application and architecture. Prefer explicit version tags and, where reproducibility requires it, digests with a deliberate refresh process; do not blindly use `latest` or pin forever without updates.
- Use multi-stage builds when they remove build tools and development dependencies from the runtime image. Keep the runtime complete: verify native libraries, CA roots, permissions and timezone/locale requirements. Smallest image is not always safest or most operable.
- Use lockfiles and reproducible package installation. Order stable dependency steps before frequently changed source when beneficial. Use `.dockerignore` to minimize build context and exclude secrets, Git metadata and local artifacts as appropriate.
- Never pass secrets via Dockerfile ARG/ENV or COPY them into layers. Use supported BuildKit secret/SSH mounts; avoid leaking secrets into build logs, cache or artifacts.
- Scan relevant images and dependencies using existing tooling; verify actual affected version and reachability. Do not disable scanning or patch by unsupported package substitutions. Record image identity, SBOM/provenance where supported and useful, and a rebuild/update policy.

## Runtime and security
- Prefer a non-root user compatible with required file ownership and ports. Avoid privileged mode, unnecessary capabilities, Docker socket mounts, broad host mounts, host networking and public port bindings unless justified and explicitly authorized when expanding access.
- Consider read-only filesystems, temporary writable paths, resource limits, capability drops, no-new-privileges and rootless operation where compatible. Verify actual behavior and avoid blanket settings that break the workload.
- Use exec-form process startup or a proper signal-forwarding wrapper. Ensure graceful shutdown, child reaping where needed, exit codes and service-specific stop timeouts.
- Use existing secret mechanisms or Compose secrets when supported. Local file-backed secrets still require host access controls; do not assume encryption at rest or that `_FILE` variables work for every image. Do not print interpolated configuration containing credentials.
- Prefer stdout/stderr or the established log strategy; configure rotation/retention and monitor host disk. Avoid logging tokens or PII.

## Runtime verification
Inspect Dockerfile, build context, runtime user, health and shutdown semantics. Build only in an authorized environment; inspect image metadata and use smoke tests on disposable containers. Check architecture and native runtime dependencies. Do not start or recreate production services for validation. For Compose, read `docker-compose.md`.

Official sources: [build best practices](https://docs.docker.com/build/building/best-practices/), [multi-stage builds](https://docs.docker.com/build/building/multi-stage/), [build secrets](https://docs.docker.com/build/building/secrets/), [Docker security](https://docs.docker.com/engine/security/).
