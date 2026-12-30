# 0011: The QE approves on evidence, a bot authors pull requests

**Status:** Accepted. Planned.

## Context

The QE owns the test cases but does not yet read code well. GitHub does not let a person approve their own pull request. A **bot identity** is an account used only by automation.

## Options considered

| Option | Good | Bad |
|---|---|---|
| Bot authors, QE approves on evidence | Clear separation; works with GitHub rules. | Needs a bot account and its credential. |
| QE authors, a developer approves | No bot. | Adds a developer to the bottleneck. |
| Automatic merge when gates pass | Fastest. | No person takes responsibility. |

## Decision

A bot opens the PR. The QE alone approves it, judging the evidence: gate results and the review. Automated gates and the AI review must pass first.

## Consequences

- The PR must show evidence in words a tester can judge.
- A team member must approve creating the bot account.

## How we will know it was wrong

- Problems found after merge were visible in the code but not in the evidence.
- The QE approves without being able to say what the evidence shows.
