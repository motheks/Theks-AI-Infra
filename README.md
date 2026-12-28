# Theks AI Infra

Shared engineering infrastructure for Orca ADE, OpenCode, OpenAgentsControl (OAC) and compatible coding agents. Release: **0.3.0**. Theks CLI orchestrates the existing Vercel `skills` CLI, a pinned Context Mode integration and managed project workflow commands. The package is installed directly from private Git; it is not published on npm.

## Automated OpenCode setup (v0.3.0)

Run as the coding-agent user. Requires Git SSH access to our private repository and Node 20+ to start the CLI. The unified workflow requires Node >=24.15.0 (Context Mode 2.2.25). OpenCode V2 must already be installed for full setup.

```bash
npx --yes --package=git+ssh://git@github.com/motheks/Theks-AI-Infra.git#main -- theks-ai-infra install
npx --yes --package=git+ssh://git@github.com/motheks/Theks-AI-Infra.git#main -- theks-ai-infra install --setup-node
npx --yes --package=git+ssh://git@github.com/motheks/Theks-AI-Infra.git#main -- theks-ai-infra update
npx --yes --package=git+ssh://git@github.com/motheks/Theks-AI-Infra.git#main -- theks-ai-infra doctor
```

If the host uses a dedicated deploy key, prefix each invocation with `GIT_SSH_COMMAND="ssh -i $HOME/.ssh/theks_ai_infra -o IdentitiesOnly=yes -o BatchMode=yes"`. The CLI inherits this environment. Use `--dry-run` to preview actions and `--skills-only` to omit Context Mode. `#main` follows the Git main branch; to avoid npm's cached Git refs and for reproducibility, prefer the approved new release commit SHA.

`--setup-node` is explicit consent to install pinned NVM (if absent), install Node 24, set it as the NVM default, and migrate the earlier known `$HOME/.npm-global` prefix with backup if necessary. It never uses sudo or modifies `/usr/bin/node`. Other prefixes are rejected, not overwritten. The new runtime is used for the current bootstrap and future shells that load NVM; Orca/headless processes may need a PATH check and safe restart. The CLI does not restart services, repair OAC configuration, or modify application source. Existing permissions and approval gates remain governed by the host.

The setup detects the installed Context Mode version, refuses to replace a different pre-existing version automatically, installs it if absent, invokes the official noninteractive setup, and runs doctor. The validated target is 2.2.25. Doctor does not accept repair prompts. Review third-party plugin permissions and local index retention before exposing private repository data. Do not configure tools to bypass existing security gates. If an error occurs the command stops and reports it; prior successful steps may remain installed, and rerunning after correction is supported.

## Project-specific specialists

The full `install` and `update` install two managed global OpenCode commands in `$XDG_CONFIG_HOME/opencode/commands` (or `~/.config/opencode/commands`). Existing commands modified by a user are not silently overwritten. Check project-level command shadowing and restart OpenCode/Orca as needed. `doctor` verifies the global command files; it does not prove the running host has discovered them.

- `/theks-onboard` in the desired project's active OpenCode session: inspect the stack and versions, verify official version-specific documentation, propose missing specialists and routing, then apply reviewed configuration only after explicit approval.
- `/theks-sync`: inspect Git/context drift and refresh affected agents and official references after approval.

The CLI also offers `theks-ai-infra onboard` / `sync` (show workflow), or `onboard --run` / `sync --run` (submit a plan-only prompt to OpenCode in the current project). The latter never enables `--auto` or changes host permissions; it relies on the existing host permissions and model for read-only behavior and should be used with a read-only agent profile. Prefer the interactive slash commands for approval and applying the plan. No agent is automatically created just because its language was detected. The generated project files and actual tool access must be reviewed and tested in that project.

For persistent memory, see `integrations/memory/README.md` (evaluation only, no automatic capture or server installation).

## Quick start

For skill-only manual installation: Git, Node.js >=22.20 with npx, and authorized access to the private GitHub repository. Run on the machine/account that runs the coding agent (Windows, WSL or remote Linux separately). Use an authenticated SSH or Git credential setup; never put tokens in a URL or command. Review the list before installing.

```bash
npx skills add git@github.com:motheks/theks-ai-infra.git --list
npx skills add git@github.com:motheks/theks-ai-infra.git --global --agent opencode codex --skill '*'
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
npx skills update --global --source git@github.com:motheks/theks-ai-infra.git
```

Confirm the source reported by the installed CLI (some releases normalize Git URLs). Use the exact recorded source on update, or the seven named skills. To discover newly published skills, use the unified CLI above or re-run `skills add ... --list` and install selected new skills. Do not blindly update unrelated sources. For critical/reproducible projects use project-scope installs, versioned Git refs and tracked `skills-lock.json` when supported by your CLI. Review updates, validate locally, and promote releases deliberately; global updates are per-machine, not a push to every host. No automatic background update is installed.

## Contents

| Skill | Role |
| --- | --- |
| `clean-code` | Preserved v3.2.0 and 26 focused references (original attribution retained) |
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
node --test tests/*.test.mjs
```

`scripts/context-drift.mjs` is a portable, read-only helper for projects with a reviewed baseline and path mapping:

```bash
node /path/to/theks-ai-infra/scripts/context-drift.mjs /path/to/project .opencode/context/project/context-manifest.json
```

See the manifest example under `integrations/openagentscontrol/`. A nonempty report flags review candidates; it never writes docs, commits or advances the baseline.

## Releases and maintenance

Use a branch/PR for changes, run checks, review diffs, update CHANGELOG and version metadata for changed skills, and tag approved releases. Keep the Clean Code origin metadata and bibliography. Verify the source license and notices before any public redistribution; this initial package is intended for private internal use. Do not copy customer code, credentials or project business rules into the shared repository.

