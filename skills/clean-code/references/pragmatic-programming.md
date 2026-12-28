# Pragmatic programming

Inspired by Andrew Hunt and David Thomas, *The Pragmatic Programmer*. Apply professional judgment to the specific repository, team and operational constraints.

- Maintain one authoritative source of business knowledge. Duplication across independently evolving modules may be preferable to a false shared abstraction.
- Prefer orthogonal changes: one subsystem should not require unrelated edits simply to change an implementation detail. Make dependency boundaries explicit when they reduce real coupling.
- Validate inputs at trust boundaries, fail clearly, and preserve diagnostic context without leaking sensitive information. Use contracts, types and database invariants where they fit.
- Keep feedback loops short: reproduce, isolate, test, inspect the diff, and learn from evidence. Debug the actual failure rather than blaming a library without proof.
- Automate repeatable work when its benefit is clear, using existing tooling and reproducible commands. Avoid introducing a framework for a one-off script.
- Prefer reversible decisions when uncertainty is material; use a time-boxed disposable experiment if needed. Do not confuse a prototype with production-ready code.
- Communicate constraints and trade-offs plainly. Do not claim a feature works, a migration is safe, or a deployment succeeded without corresponding evidence.

Decision prompt: what is the simplest correct change, how can it be verified, what may break, and how expensive is reversal? When assumptions are consequential, state them.

Source: Andrew Hunt and David Thomas, *The Pragmatic Programmer*, 20th anniversary edition (2019).
