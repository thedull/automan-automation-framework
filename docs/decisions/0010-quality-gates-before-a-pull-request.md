# 0010: Quality gates before a pull request

**Status:** Accepted. Partly built (static checks only).

## Context

Generated tests can look right and check nothing. A **gate** is an automatic check that stops the work if it fails. A **pull request** (PR) is a proposed change waiting for review.

## Options considered

| Option | Good | Bad |
|---|---|---|
| Several gates before the PR | The reviewer sees only work that passed. | Takes longer to build and run. |
| Human review only | No tooling. | Reviewer must find every weakness by hand. |
| Pass once in CI | Cheap. | Does not show that a test can fail or is stable. |

## Decision

| Gate | Rule | State |
|---|---|---|
| Static | Types, lint, schema checks, shell border | Built except schema checks |
| Stability | 10 passes in a row, with no retries | Planned |
| Fault check | Each test fails when its behaviour is broken | Planned (faults are listed in the profile) |
| Protected assertions | A changed assertion or a skipped test stops the run | Planned (lint already rejects skipped tests) |
| Traceability | Every criterion maps to a test and back | Planned |
| Blind review | A fresh AI reviewer sees only the story and the change | Planned |

## Consequences

- A gate is never lowered to get a pass.
- Runs cost more time before a PR appears.

## How we will know it was wrong

- Weak or flaky tests (tests that pass and fail without a code change) still reach the main branch.
- Gates often fail on good work.
