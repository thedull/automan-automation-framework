# 0010: Quality gates before a pull request

**Status:** Accepted. Built, except blind review.

## Context

Generated tests can look right and check nothing. A **gate** is an automatic check that stops the work if it fails. A **pull request** (PR) is a proposed change waiting for review.

## Options considered

| Option | Good | Bad |
|---|---|---|
| Several gates before the PR | The reviewer sees only work that passed. | Takes longer to build and run. |
| Human review only | No tooling. | Reviewer must find every weakness by hand. |
| Pass once in CI | Cheap. | Does not show that a test can fail or is stable. |

## Decision

| Gate | Rule | State | Runs in CI |
|---|---|---|---|
| Static checks | Types, lint, shell border, knowledge files | Built | Yes |
| Tests | Every test passes | Built | Yes |
| Stability | 10 passes in a row, with no retries | Built | Yes |
| Traceability | Every criterion maps to a test and back | Built | Yes |
| Fault check | Each test fails when its behaviour is broken ([0017](0017-fault-injection-as-a-gate.md)) | Built | Yes; signed-in tests only when `TEST_ENV` is complete |
| Protected assertions | A removed assertion or a switched-off test fails | Built | Yes; compares something only on pull requests |
| Locators | Every recorded locator finds its element | Built | Yes |
| No secrets in artifacts | Reports hold no password value | Built | Yes, in the end-to-end and quality gates jobs |
| Blind review | A fresh AI reviewer sees only the story and the change | Planned | No |

[`npm run gates`](../../tools/gates.ts) runs the built gates and writes the evidence report.

## Consequences

- A gate is never lowered to get a pass.
- Runs cost more time before a PR appears.

## How we will know it was wrong

- Weak or flaky tests (tests that pass and fail without a code change) still reach the main branch.
- Gates often fail on good work.
