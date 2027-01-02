# Release automation

Release Please runs on pushes to `main`. Without an App configuration it uses `GITHUB_TOKEN`, so GitHub may require a maintainer to approve the release PR's workflow. No automatic merge occurs in this fallback.

## One-time setup

1. Create a GitHub App owned by the repository owner. Install it only on `motheks/Theks-AI-Infra`. Grant repository **Contents** and **Pull requests** read/write, **Issues** read/write, and **Checks** read-only. No organization or administration permissions are needed.
2. In repository Settings → Secrets and variables → Actions, create variable `RELEASE_APP_ID` with the App ID and secret `RELEASE_APP_PRIVATE_KEY` with the App's PEM private key. Keep the key in GitHub Secrets. Never share it in chat or commit it.
3. Keep the active default-branch ruleset requiring `Theks validation` from GitHub Actions (integration ID 15368), with no bypass for the App. The workflow verifies this rule before merging. Keep strict status checks enabled. Repository auto-merge may remain disabled.

The App token is short-lived, limited to this repository and requested permissions, and revoked by the token action at job completion. The release job uses the App to create or update release PRs so their normal CI starts. If either configuration value is missing, it falls back to `GITHUB_TOKEN`; if token creation fails with configuration present, the job fails visibly.

After a successful PR quality gate, a trusted default-branch workflow checks the exact App author, same-repository release branch and main base, expected three modified files, matching version-only changes and preserved changelog history. It checks the required validation result for the exact head and merges using the GitHub API with the expected head SHA. GitHub still enforces all branch rules. No PR code is checked out or executed with the App token. Other PRs and the old `github-actions[bot]` release PRs are ineligible. Changes to the release format fail closed and require manual review.

For an existing `GITHUB_TOKEN`-created PR waiting for approval, a maintainer can select **Approve workflows to run**, wait for **Theks validation**, then review and merge normally. Configuring the App does not retroactively change the author of an existing PR.

The dependency monitor also uses these App credentials for its proposal branch push and PR creation. It never merges proposals. Without the App it falls back to `GITHUB_TOKEN`, and workflow approval may be required.
