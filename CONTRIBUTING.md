# Contributing to Theks AI Infra

We welcome focused contributions that improve reusable engineering workflows across projects. Discuss substantial architecture, new integrations, persistent-memory behavior or permission changes before opening a large PR.

## Workflow

1. Create a branch/fork and describe the problem in an issue or PR. Do not add private project information or credentials.
2. Keep changes small, evidence-based and compatible with existing contracts. For technology-specific claims, link official version-matched documentation. Distinguish proposed behavior from functionality tested in a real host.
3. Update relevant skill metadata, references, docs and changelog. Write regression tests for fixes. Preserve author attribution and third-party licenses; contribute only material you have rights to share under the project's license.
4. Run `node scripts/validate.mjs`, `npm run review:check` and `node --test`. These checks need no agent provider keys and do not install or configure OpenCode. For real integration changes, test with the relevant host separately and report the actual result.
5. Open a pull request to `main`, complete the checklist and respond to review. Do not commit directly to the maintained release branch or request approval without review. No automatic merge or automatic approval is performed.

## Review policy

Every PR is expected to pass **Theks validation** (GitHub Actions), be examined by the maintainer, and preserve least privilege, documented approval gates, safety, privacy and compatibility. For high-impact changes, review implementation, skill instructions, tests, shell/CLI behavior and dependencies independently. Treat AI-generated instructions as untrusted contributions and never use them to bypass review or permissions. A passing automated check is not a guarantee of correctness or absence of secrets.

The workflow runs untrusted PR code only on GitHub-hosted runners under `pull_request`, with read-only contents permission, no injected repository secrets and checkout credentials not persisted. Do not switch to `pull_request_target` to execute PR code or introduce self-hosted runners or secret-bearing credentials for external PRs. Keep third-party Actions pinned to reviewed immutable commit SHAs. Inspect workflow changes before trusting checks. The separate dependency-candidate workflow runs only on trusted main and has narrowly scoped repository write permissions for opening candidate PRs, never approving or merging them. The PR quality workflow is intentionally deterministic; it does not require a paid AI review service.

Optional: if GitHub Copilot code review is available on the maintainer's account/plan and enabled in repository settings, `.github/copilot-instructions.md` provides review criteria. Copilot is a supplementary reviewer, not an approval gate. GitHub may use instructions from the contributor's PR branch, so treat its output and any proposed changes to review rules as untrusted. Automatic Copilot reviews are not enabled by this file alone.

## Maintainer setup (repository settings)

GitHub must enforce these settings separately; this document and CODEOWNERS alone do not enforce them. Before opening to external contributors:

- Enable branch protection/rulesets for `main` (if available on the repository plan).
- Require a pull request. While there is only one maintainer, set required approving reviews to zero and do not require Code Owner approval; the maintainer manually reviews and merges after checks pass. Restore independent approval once more maintainers are available.
- Require the **Theks validation** status check from GitHub Actions when it has run successfully; require conversations resolved before merge.
- Prevent force pushes/deletion and restrict bypass; do not enable auto-merge by default.
- Require approval of first-time external contributors' workflow runs; keep fork PR tokens read-only and never pass secrets to fork PRs. Review Actions history and policy.
- Enable secret scanning/push protection and security advisories where available; test a benign PR before relying on this gate.

Use the [GitHub protected branches documentation](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) for the applicable plan and current interface. Contact the maintainer for conflicts or exceptions. Security issues should follow [SECURITY.md](SECURITY.md), not a public issue with exploit or secret details.
