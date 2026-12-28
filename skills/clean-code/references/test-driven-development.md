# Test-driven development and verification

Primary inspiration: Kent Beck, *Test-Driven Development: By Example*. Use test-first development when it improves feedback; do not make it a ritual for every edit.

## Red, green, refactor
1. Describe an observable outcome. Write the smallest relevant test and confirm it fails for the expected reason (not an unrelated environment failure).
2. Implement the smallest correct behavior, including required validation and authorization. Verify the test passes.
3. Improve structure with behavior-preserving changes and rerun tests. Repeat for meaningful additional behavior.

## Choose useful tests
- Unit: isolated deterministic domain rules. Integration: real boundaries, serialization, auth, transactions and actual SQL dialect where relevant. End-to-end: critical workflows and deployment-sensitive behavior.
- Cover boundary values, failure paths, permissions, retry/duplicate behavior and concurrency when material. Regression tests should reproduce the bug and fail if the fix is reverted.
- Keep fixtures small, independent and free of secrets/production personal data. Control time, randomness and external dependencies; avoid flaky sleeps and broad mocks that bypass the behavior under test.
- Assert observable contracts rather than private implementation details. Do not chase coverage percentages at the expense of meaningful assertions.
- Never weaken tests or hide failures to obtain a green result. Distinguish observed baseline failures from introduced failures and unresolved issues.

## Verification ladder
Discover commands from CI, manifests and repository docs. Run focused tests, then relevant lint/type/build and broader integration checks as risk requires. Do not install new tooling just to satisfy a checklist. Never run destructive tests against production. Report the real commands and outcome, including checks not run. For unavailable dependencies, record the missing evidence rather than asserting success.

Sources: Kent Beck, *Test-Driven Development: By Example* (2002); [Software Engineering at Google](https://abseil.io/resources/swe-book).
