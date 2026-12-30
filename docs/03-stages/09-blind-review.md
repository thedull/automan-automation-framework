# Blind review: a fresh reader judges the tests

> **Status:** `Planned` (it is a step in the `automate` skill; no tool runs it and it has not been run on a story)
> **Audience:** Agent | QE
> **Time:** not measured yet

```mermaid
sequenceDiagram
  participant A as Working agent
  participant R as Fresh reviewer agent
  A->>R: story, feature file, diff only
  R-->>A: findings
  A->>A: fix real findings, run the gates again
```

**In short:** the reviewer does not see how the code was made. It sees only what was asked and what changed. A **diff** is the list of changed lines.

## Purpose

The author of a test tends to believe it. A fresh reader does not.

## Prerequisites

- All [gates](07-gates.md) pass.

## Steps

1. Start a new agent with no earlier context, on a mid-size model.
2. Give it only the story, the `.feature` file and the diff.
3. Ask: "Does each test truly prove its criterion? Is any rule in `docs/04-best-practices/` broken?"
4. Fix real findings and run the gates again.

## Check

Each finding is fixed or answered in writing.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| The review only praises | The reviewer got the author's explanations | Start again with the three inputs only |

## Done when

- No finding is open. The findings are listed in the pull request.

**Related:** [lesson: automate with the agent](../02-onboarding/08-automate-a-story-with-the-agent.md), [reviewing a pull request](../04-best-practices/reviewing-a-pull-request.md).
