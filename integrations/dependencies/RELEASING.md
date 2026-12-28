# Releases

Release Please proposes version and changelog changes on main using Conventional Commits. Merge release PRs manually after required checks. The action then publishes a GitHub release and tag; no npm publication occurs.

Bootstrap: the first release is explicitly set to 0.4.0. After that release is published, remove `release-as` from release-please-config.json in a reviewed PR before subsequent releases. The manifest records the previous release baseline. Use fix:, feat:, and BREAKING CHANGE: for patch, minor and major changes respectively. GitHub-token-created PRs may require manual CI triggering or approval; never bypass required checks.

Install a stable release with `npx --yes --package=git+https://github.com/motheks/Theks-AI-Infra.git#v0.4.0 -- theks-ai-infra install` after the tag exists.
