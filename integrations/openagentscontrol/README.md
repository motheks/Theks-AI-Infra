# OpenAgentsControl integration

Install shared skills once in each runtime using the root README. Keep OAC's installed agents and approval behavior. OAC currently has version-dependent configuration and older versions target OpenCode V1. Inspect the actual installed versions and paths before editing; do not copy V2 permissions to V1.

## Onboard a project

With v0.3.0, use `/theks-onboard` and `/theks-sync` in the active OpenCode/Orca session. The global CLI installs the commands, not live project agents. Ensure `official-documentation` and `context-efficiency` are permitted by applicable agents. The onboarding plan must include official sources matched to the project's actual versions, with uncertainty clearly labeled. Reference the installed OpenCode/OAC schema before editing.

1. Use `/build-context-system` if present in the installed OAC profile; otherwise use its existing orchestrator. Prompt: “Load the project-discovery skill, inspect this repository read-only, reuse existing documentation and roles, propose needed domain/technical specialists using the specialist and orchestrator templates, and await approval. Configure all applicable roles to load our shared skills. Verify actual discovery, routing, permissions and delegation without altering application files.”
2. Prefer the current canonical context (`docs/brain`, `.opencode/context`, etc.) and its navigation. Configure ContextScout to find it without duplicating rules. Make both OpenAgent and OpenCoder use the same reviewed routing where present.
3. Explicitly connect the named skills in agent workflows, verify that the host permits and actually loads them, and test a read-only sample task per critical role. Do not assume that global installation forces invocation.
4. Use existing CodeReviewer and TestEngineer for independent review; only create missing roles. Maintain least privilege and approval before edits. Project-specific roles are generated in the project, not installed from global skill folders.
5. For context drift: adapt the example manifest to real project paths; set baseline to a reviewed full commit SHA. Invoke the root project's read-only drift helper as part of the project workflow, if authorized. Review and update canonical docs before advancing baseline through normal project review.

This distribution includes guides and design templates, not live OAC modifications. There is no auto-generated agent config or scheduled drift check until the project-side integration is approved and tested.

For v0.2.0, route `context-efficiency` to the orchestrator and applicable implementation/review agents; use bounded Context Mode tools only when actually available and permitted. Do not mandate a new MCP for every task or weaken approval gates. Keep the existing local context and skill routing, preserve useful cache, and compare equivalent tasks before/after. The global CLI does not edit local agent definitions.

## Verify permission precedence

On the installed host and version, consult its permission documentation and verify how catch-all rules interact with specific exceptions. Test one benign allowed action and one denied action in the actual runtime before relying on the profile. Upstream changed rule ordering in [OpenAgentsControl #369](https://github.com/darrenhinde/OpenAgentsControl/pull/369); precedence can vary by host/version. Keep existing profiles unchanged until verified.
