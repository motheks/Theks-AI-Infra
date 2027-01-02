# Upstream monitor

The weekly GitHub Actions workflow (Monday 09:43 UTC) and manual dispatch on `main` inspect public GitHub metadata only. No upstream code is downloaded or run. The job creates or updates one review issue per project when a configured reference changes or its initial review is pending. It never changes pins, baselines or releases.

## Scope

| Official repository | Signal |
| --- | --- |
| [Ponytail](https://github.com/DietrichGebert/ponytail) | Default-branch commit and latest stable release; inspiration only, not installed |
| [Context Mode](https://github.com/mksglu/context-mode) | Default-branch commit |
| [AI Memory](https://github.com/akitaonrails/ai-memory) | Default-branch commit |
| [OpenAgentsControl](https://github.com/darrenhinde/OpenAgentsControl) | Default-branch commit |
| [Vercel skills CLI](https://github.com/vercel-labs/skills) | Default-branch commit |

Commit drift is a triage signal. It may be unrelated to our integration and requires human assessment. The separate [dependency governance](../dependencies/README.md) already proposes stable version pins for four integrations. This monitor does not duplicate those release proposals. It does not establish compatibility or audit a commit.

## Review and baseline

`baselines.json` records the official repository, channel, reference, observation date and review date. The initial references were observed on 2027-01-02 using GitHub HEAD metadata and the Ponytail latest-release page. They are snapshots awaiting review (`reviewedAt: null`), not audited versions. The first run therefore opens review issues even if the references are unchanged.

1. Sol reviews the official change range, behavior, security, compatibility and relevant documentation. Record evidence and scope in the issue.
2. Luna implements only the approved changes on a branch, runs relevant tests and submits a PR for Sol's review. No dependency update is implied.
3. After the review, explicitly update the relevant `ref` to the exact reviewed reference and set `reviewedAt` to the review date in a reviewed PR. Update `observedAt` if recording a new observation. Merge manually. Close the issue when the baseline change is merged. If a still-unresolved issue is closed, the next run reopens it.

Run locally without writes with `node scripts/upstream-monitor.mjs`. Public API rate limits apply. Run tests with `node --test tests/upstream-monitor.test.mjs`. Issue mode is reserved for the scheduled/manual workflow using the existing repository token. It only runs on `main`, with contents read and issues write permissions. Public upstream requests omit the token; only repository issue requests use it. No additional secrets are required. The workflow serializes runs; duplicate bot-managed issues and incomplete pagination fail for manual inspection. Third-party markers are ignored.

## Channels and failures

A project may configure `commit` (full SHA), `stable` (GitHub latest non-draft, non-prerelease release tag), `tag` (first GitHub tags API result), or `prerelease` (first non-draft prerelease in the first 20 releases). Each channel has its own explicit baseline. Prereleases are opt-in and never promoted to stable. Tag channels compare names and do not detect moved tags; use commit tracking for branch movement. A missing configured release, invalid metadata, timeout, rate limit or API failure fails the job. All upstream reads finish before issue writes begin. Issue writes can partially succeed on API failure and the next run reconciles them. No upstream release text or URLs are copied into issues.
