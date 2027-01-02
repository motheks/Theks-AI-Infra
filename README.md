# Theks AI Infra

[Português (Brasil)](README.pt-BR.md) · [Contribute](CONTRIBUTING.md) · [Security](SECURITY.md) · [Apache 2.0](LICENSE)

**A shared engineering infrastructure for AI-assisted software development.**

Theks AI Infra helps coding agents understand a project before changing it, investigate why bugs happened, consult authoritative documentation, and follow consistent engineering standards across sessions, repositories and development tools. It is designed for Orca ADE, OpenCode, OpenAgentsControl (OAC) and compatible coding agents. It complements those tools; it does not replace them or their security controls.

## Our mission

AI agents should behave like responsible software engineers, not just code generators. Engineers should not need to repeat the same instructions every time a new session, model or agent starts.

We aim to:

- Make project discovery and specialist routing reproducible across languages, frameworks and databases.
- Explain regressions from Git evidence, not just their symptoms, and encourage tests that prevent recurrence.
- Ground technical decisions in the official documentation for the actual versions in use.
- Keep engineering standards shared while keeping client-specific knowledge local and separate.
- Use focused context, measured delegation and bounded retrieval to reduce unnecessary token consumption without sacrificing quality or safety.
- Make installation, updates and diagnostics repeatable across development environments.

## How it fits together

```mermaid
flowchart TD
    A[Orca ADE / OpenCode] --> B[Existing OpenAgentsControl workflow]
    B --> C[Theks skills and project workflows]
    C --> D[Project discovery and specialist proposals]
    C --> E[Official documentation and Git RCA]
    C --> F[Clean Code and engineering review]
    C --> G[Context efficiency and Context Mode]
    D --> H[Approved project-local agents and context]
    H -. planned .-> I[Scoped persistent memory]
```

## Project status

| Capability | Status |
| --- | --- |
| Shared skills, setup CLI and Context Mode integration | Implemented; setup validated on Linux with OpenCode V2 |
| Official documentation policy and project onboarding/sync commands | Implemented; local tests passed, project-host validation required |
| Generation of project-specific specialists | Approval-based agent workflow; not a fully autonomous generator |
| Persistent/vector memory | Optional Linux/WSL pilot; verified binary staging, no automatic activation |
| Public contributions | Review guidelines, automated quality checks and owner review routing |

Release: **0.4.0**. The CLI orchestrates the Vercel `skills` CLI, a pinned Context Mode integration and managed project workflow commands. It is distributed directly from Git and is not published on npm. The repository is public: read-only installation over HTTPS does not require a GitHub account or deploy key. The npm package remains unpublished.

## Automated OpenCode setup (v0.4.0)

Run as the coding-agent user. Requires Git and Node 20+ to start the CLI. No SSH key or GitHub login is required for public installation. The unified workflow requires Node >=24.15.0 (Context Mode 2.2.25). OpenCode V2 must already be installed for full setup.

```bash
npx --yes --package=git+https://github.com/motheks/Theks-AI-Infra.git#main -- theks-ai-infra install
npx --yes --package=git+https://github.com/motheks/Theks-AI-Infra.git#main -- theks-ai-infra install --setup-node
npx --yes --package=git+https://github.com/motheks/Theks-AI-Infra.git#main -- theks-ai-infra update
npx --yes --package=git+https://github.com/motheks/Theks-AI-Infra.git#main -- theks-ai-infra doctor
```

If you installed a previous private/SSH release, run `install` once with the HTTPS command above to re-register the shared skills from the public origin; check `npx skills list --global` and back up any local edits before replacing them. Historical SSH source locks may still try SSH until migrated. The package is not published to the npm registry; the explicit Git URL is required. Use `--dry-run` to preview actions and `--skills-only` to omit Context Mode. `#main` follows the Git main branch; to avoid npm's cached Git refs and for reproducibility, prefer the approved new release commit SHA.

`--setup-node` is explicit consent to install pinned NVM (if absent), install Node 24, set it as the NVM default, and migrate the earlier known `$HOME/.npm-global` prefix with backup if necessary. It never uses sudo or modifies `/usr/bin/node`. Other prefixes are rejected, not overwritten. The new runtime is used for the current bootstrap and future shells that load NVM; Orca/headless processes may need a PATH check and safe restart. The CLI does not restart services, repair OAC configuration, or modify application source. Existing permissions and approval gates remain governed by the host.

The setup detects the installed Context Mode version, refuses to replace a different pre-existing version automatically, installs it if absent, invokes the official noninteractive setup, and runs doctor. The validated target is 2.2.25. Doctor does not accept repair prompts. Review third-party plugin permissions and local index retention before exposing private repository data. Do not configure tools to bypass existing security gates. If an error occurs the command stops and reports it; prior successful steps may remain installed, and rerunning after correction is supported.

## Project-specific specialists

The full `install` and `update` install two managed global OpenCode commands in `$XDG_CONFIG_HOME/opencode/commands` (or `~/.config/opencode/commands`). Existing commands modified by a user are not silently overwritten. Check project-level command shadowing and restart OpenCode/Orca as needed. `doctor` verifies the global command files; it does not prove the running host has discovered them.

- `/theks-onboard` in the desired project's active OpenCode session: inspect the stack and versions, verify official version-specific documentation, propose missing specialists and routing, then apply reviewed configuration only after explicit approval.
- `/theks-sync`: inspect Git/context drift and refresh affected agents and official references after approval.

The CLI also offers `theks-ai-infra onboard` / `sync` (show workflow), or `onboard --run` / `sync --run` (submit a plan-only prompt to OpenCode in the current project). The latter never enables `--auto` or changes host permissions; it relies on the existing host permissions and model for read-only behavior and should be used with a read-only agent profile. Prefer the interactive slash commands for approval and applying the plan. No agent is automatically created just because its language was detected. The generated project files and actual tool access must be reviewed and tested in that project.

For the opt-in AI Memory pilot, see [integrations/memory/README.md](integrations/memory/README.md). The CLI stages and verifies a pinned release binary without enabling hooks, registering an MCP server, changing PATH or starting a service. Normal install/update does not touch memory.

```bash
npx --yes --package=git+https://github.com/motheks/Theks-AI-Infra.git#main -- theks-ai-infra memory plan
npx --yes --package=git+https://github.com/motheks/Theks-AI-Infra.git#main -- theks-ai-infra memory install
npx --yes --package=git+https://github.com/motheks/Theks-AI-Infra.git#main -- theks-ai-infra memory doctor
```

See [dependency governance](integrations/dependencies/README.md) for exact version pins and daily release-metadata update PRs with proposed version pins. No changes to active pins before manual merge.

## Quick start

For skill-only manual installation: Git and Node.js >=22.20 with npx. The repository is public. Run on the machine/account that runs the coding agent (Windows, WSL or remote Linux separately). No authentication is necessary for the public HTTPS source; never put tokens in a URL or command. Review the list before installing.

```bash
npx skills add https://github.com/motheks/Theks-AI-Infra.git --list
npx skills add https://github.com/motheks/Theks-AI-Infra.git --global --agent opencode codex --skill '*'
npx skills list --global
```

From a local clone or extracted distribution, test first without relying on a remote:

```bash
npx skills add . --list
npx skills add . --global --agent opencode codex --skill '*'
```

Select only the agents installed on your machine. The local-path installation is for evaluation, not Git-backed automatic updates. Reinstall from the remote when available. Do not override independently installed skills or unreviewed local changes. In Orca's terminal, use the same commands; Orca's bundled skill installer is not required for custom third-party skills. Start a new agent session and verify the skills are discoverable. Local project skills may shadow global versions; resolve duplicate names explicitly. If `clean-code` already exists, compare and back it up outside skill-discovery directories before migrating to this source.

## Update workflow

After the reviewed first Git-backed installation (using the same source URL), run:

```bash
npx skills check --global
npx skills update --global --source motheks/Theks-AI-Infra
```

Confirm the source reported by the installed CLI (some releases normalize Git URLs). The update selector is scoped to the Theks repository; if legacy SSH locks still fail, reinstall from HTTPS as described above. To discover newly published skills, use the unified CLI above or re-run `skills add ... --list` and install selected new skills. Do not blindly update unrelated sources. For critical/reproducible projects use project-scope installs, versioned Git refs and tracked `skills-lock.json` when supported by your CLI. Review updates, validate locally, and promote releases deliberately; global updates are per-machine, not a push to every host. No automatic background update is installed.

## Contents

| Skill | Role |
| --- | --- |
| `clean-code` | Matheus's Clean Code v3.2.0 and 26 focused engineering references |
| `root-cause-analysis` | Git-backed RCA and regression prevention |
| `project-discovery` | Read-only architecture/domain discovery and specialist design |
| `context-management` | Incremental, evidence-based project knowledge |
| `engineering-review-gate` | Independent review and safe verification |
| `context-efficiency` | Preserve cache, bound tool output and limit redundant agent work |
| `official-documentation` | Verify technology decisions against version-matched upstream documentation |

See `integrations/openagentscontrol/README.md` for onboarding instructions and `agents/templates/` for role design. The skills distribution does not install OAC or apply agents/configuration automatically. Existing OAC approval and permission controls take precedence. Keep domain facts and secrets out of this shared repository.

## Repository checks

```bash
node scripts/validate.mjs
npm run review:check
node --test tests/*.test.mjs
```

The GitHub Actions quality gate performs these checks on pull requests and pushes to `main`. It uses GitHub-hosted runners, no repository secrets, and read-only token permissions. It does not install external agent tools on the runner, execute deployment, approve or merge a PR. Automated checks are not a substitute for human review. See [CONTRIBUTING.md](CONTRIBUTING.md) for the review policy and essential repository settings.

`scripts/context-drift.mjs` is a portable, read-only helper for projects with a reviewed baseline and path mapping:

```bash
node /path/to/theks-ai-infra/scripts/context-drift.mjs /path/to/project .opencode/context/project/context-manifest.json
```

See the manifest example under `integrations/openagentscontrol/`. A nonempty report flags review candidates; it never writes docs, commits or advances the baseline.

## Releases and maintenance

Use a branch/PR for changes, run checks, review diffs, update CHANGELOG and version metadata for changed skills, and tag approved releases. Preserve references and third-party notices. Do not copy customer code, credentials, private memories or project business rules into the shared repository. Public release requires a review of the complete history, permissions and upstream material.

## License and credits

Original Theks AI Infra content, including the original Clean Code skill authored by Matheus (@motheks), is licensed under [Apache License 2.0](LICENSE). Third-party systems and referenced materials retain their respective licenses. See [NOTICE](NOTICE). Theks AI Infra is an independent project and is not affiliated with the maintainers of the integrated tools.


## Operational security (discovery preview)
After installation, use the same npx package invocation with `theks-ai-infra configure` to declare dev/staging/prod/mixed/unknown and production access. `security scan` inventories local marker presence and selected variable names only; `security status` reports the declaration. No secrets, network probes, service changes or technical enforcement. Routine DEV work is autonomous; sensitive operations require verified targets. The user-owned profile is not a security boundary.

Managed runners (preview): `run discover`, `run init --adapter=laravel --plan`, `run init --adapter=laravel`, `run migrate --plan`. Manifest is reusable and never overwritten. Execution is blocked pending verified target adapters; no migration is executed. Every migration must be announced before and reported after execution.

## Architecture Guard

The read-only guard reports objective signals for tracked source files. It does not infer responsibilities or replace code review. Use it when a change may increase coupling or existing debt.

```bash
npx --package=git+https://github.com/motheks/Theks-AI-Infra.git#main -- theks-ai-infra architecture scan
node bin/theks-ai-infra.mjs architecture check --base=HEAD --changed --strict
node bin/theks-ai-infra.mjs architecture scan --path=bin/example.mjs
node bin/theks-ai-infra.mjs architecture report --json > architecture-baseline.json
node bin/theks-ai-infra.mjs architecture check --baseline=architecture-baseline.json
```

`scan`, `check` and `report` are read-only. The shell redirection above explicitly creates a snapshot. Use a reviewed commit as `--base=REF` for PR comparisons. A snapshot includes tracked source metrics and can be committed as a baseline. Use `--changed --base=REF` to restrict reading to changed tracked source, or repeat `--path=PATH` for specific tracked files. Scoped reports cannot be used as baselines. New files must be tracked to be included. Git history frequency covers the most recent 100 commits by default and is unavailable in some shallow repositories. Generated, vendor, lock, sensitive-name, symlink, binary and oversized files are skipped. No file contents are printed. Metrics are line counts, net diff growth and commit frequency. Function complexity and semantic coupling are not measured.

Findings are advisory by default. `check --strict` requires a base or baseline and fails only for growth meeting the configured threshold. Existing size and frequency alone never fail a check. Use `--config=FILE` for a repository-local JSON object with positive integer settings such as `{"maxLines":500,"growthLines":80,"historyCommits":100,"frequentChanges":10,"limit":30,"maxFiles":10000}`. JSON reports contain file metrics for baselines; findings and text output are limited by `limit`. Review affected callers and responsibilities before proposing incremental extraction. Follow the Clean Code contextual assessment and preserve security and tests. Ponytail by DietrichGebert inspired the reuse-first guidance; it is not installed or bundled.
