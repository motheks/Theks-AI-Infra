# Dependency governance

`lock.json` controls the exact release selection, not a full transitive npm lock. Version pins do not alone guarantee upstream availability or safety. Theks skills keep the existing Git-based install/update workflow. OpenAgentsControl is watch-only: its baseline is the upstream release, not a claim about a particular project's installed version.

The daily GitHub Actions job (08:17 UTC) and manual dispatch on main fetch only public release metadata and propose changes to `candidates.json` and `lock.json` on a separate branch. AI Memory pins change in the proposal only when GitHub exposes SHA-256 digests for both expected release assets; otherwise the PR lists the candidate for manual review. One outstanding candidate PR at a time; no upstream execution, changes to active main pins, automatic approval or merge. Candidate release links are derived only from validated stable numeric versions and known package/repository names. If an upstream is unavailable or gives an invalid version, the job stops.

Before enabling: in repository Settings > Actions > General, enable the permission for Actions to create pull requests if needed; the workflow itself never approves one. GitHub may require the maintainer to select Approve workflows to run for a PR created by its repository token. No PAT or third-party review subscription is needed. The smoke workflow revalidates changed AI Memory assets on a disposable hosted runner; approve workflow execution if GitHub requests it. Review this trusted-main workflow before enabling it; the separate PR quality workflow remains read-only.

## Promoting versions

1. Inspect upstream changelog, version-specific documentation, release artifacts, security and compatibility. The candidate file and proposed lock are not approval.
2. Review the proposed `lock.json` diff, or open a separate pin-change PR if automatic digest metadata was unavailable. For AI Memory compare each platform asset checksum with the publisher's release notes. Never reuse a checksum or run an unreviewed latest installer.
3. Run the offline checks and isolated live tests; test actual OpenCode V2 + Context Mode + Orca on synthetic project data. Check permissions, network, recall quality and token usage.
4. For any memory DB migration, stop the isolated service, take an access-restricted backup of data/config using the upstream documented procedure, verify restore on a disposable copy, and keep the prior binary. Do not store backups in Git. No migration or rollback tool is automated until validated.
5. Maintainer manually merges. Existing memory stages are kept side-by-side; regular install/update does not activate or upgrade memory. If a version fails validation, keep the previous active version and revert the lock PR if appropriate.

Sources: [AI Memory releases](https://github.com/akitaonrails/ai-memory/releases), [Skills npm package](https://www.npmjs.com/package/skills), [Context Mode](https://github.com/mksglu/context-mode), [OpenAgentsControl releases](https://github.com/darrenhinde/OpenAgentsControl/releases), [GitHub token event behavior](https://docs.github.com/en/actions/concepts/security/github_token).
