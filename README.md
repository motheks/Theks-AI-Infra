# Theks AI Infra

Shared engineering infrastructure for Orca ADE, OpenCode, OpenAgentsControl (OAC) and compatible coding agents. First release: **0.1.0**. Skills are distributed using the existing Vercel `skills` CLI; no proprietary installer or extra runtime is required for skills.

## Quick start

Requirements: Git, Node.js >=22.20 with npx, and authorized access to the private GitHub repository. Run on the machine/account that runs the coding agent (Windows, WSL or remote Linux separately). Use an authenticated SSH or Git credential setup; never put tokens in a URL or command. Review the list before installing. The GitHub URL below is the intended repository, not a claim that it has been published.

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

Confirm the source reported by the installed CLI (some releases normalize Git URLs). Use the exact recorded source on update, or the five named skills. To discover newly published skills, re-run `skills add ... --list` and install selected new skills. Do not blindly update unrelated sources. For critical/reproducible projects use project-scope installs, versioned Git refs and tracked `skills-lock.json` when supported by your CLI. Review updates, validate locally, and promote releases deliberately; global updates are per-machine, not a push to every host. No automatic background update is installed.

## Contents

| Skill | Role |
| --- | --- |
| `clean-code` | Preserved v3.2.0 and 26 focused references (original attribution retained) |
| `root-cause-analysis` | Git-backed RCA and regression prevention |
| `project-discovery` | Read-only architecture/domain discovery and specialist design |
| `context-management` | Incremental, evidence-based project knowledge |
| `engineering-review-gate` | Independent review and safe verification |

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
