# Incremental development and Tidy First?

Inspired by Kent Beck. Separate structural changes from changes in observable behavior when practical; optimize the cost and risk of the next change, not cleanliness in isolation.

## Decide when to tidy
- Tidy first when a small structural change makes the requested change safer or easier to verify. Example: name a complex condition before fixing one branch.
- Tidy after when the correct behavior must become clear first. Avoid broad speculative cleanup before understanding the domain.
- Tidy later or never when the expected benefit is small, risk is high, or the task is time critical. Record consequential deferred work instead of expanding the scope silently.
- During an incident prioritize safe mitigation and recovery. Follow up on the root cause and regression coverage without bundling cosmetic churn into a hotfix.

## Work in verified slices
1. Establish baseline behavior and the smallest observable acceptance criterion.
2. Identify one coherent, reversible change; keep unrelated changes out of the diff.
3. Perform necessary structural edits with focused verification; then implement behavior separately where feasible.
4. Repeat checks at meaningful boundaries. If a step fails, inspect and correct the step rather than piling on more changes.
5. Review the accumulated diff. Preserve user edits and existing history; do not commit, stash or reset without permission.

Choose slice size according to risk. A database migration may require expand, deploy compatible code, backfill, verify, and contract across releases rather than a single patch. See `relational-databases.md`.

Source: Kent Beck, *Tidy First?* (2023), https://kentbeck.com/.
