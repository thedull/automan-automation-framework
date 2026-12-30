# Plan the tests: one section per criterion

> **Status:** `Planned` (the planner agent and the skill step exist; no plan has been written for any story)
> **Audience:** Agent | QE
> **Time:** not measured yet

```mermaid
flowchart LR
  S["Approved story"] --> P["Planner agent"]
  M["Application tree"] --> P
  Seed["Seed test"] --> P
  P --> F["specs/app/US-NNN.md"]
```

**In short:** before writing code, the agent writes how each criterion will be tested. A **seed test** is a small example test that shows the agent where to start and what style to follow.

## Purpose

A written plan lets a person see gaps before any code exists.

## Prerequisites

- An [approved story](03-approve.md).
- The pages are [mapped](01-explore-and-map.md).

## Steps

1. Ask your agent to use the [`playwright-test-planner` agent](../../.claude/agents/playwright-test-planner.md) with the matching seed test: [`seed.public.spec.ts`](../../tests/saucedemo/seed.public.spec.ts) for signed-out pages, [`seed.spec.ts`](../../tests/saucedemo/seed.spec.ts) for signed-in pages.
2. Have it write `specs/<app>/US-NNN.md`, one section per criterion.

## Check

Each criterion in the story has a section with steps and an expected result.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| The plan describes screens that are not in the map | The agent guessed | Explore first, then plan again |
| A signed-in criterion cannot be planned | Signed-in pages are not explored | Add [credentials](../01-setup/03-credentials.md), then [explore](01-explore-and-map.md) |

## Done when

- Every criterion has a plan section, and nothing in it is invented.

**Related:** [lesson: automate with the agent](../02-onboarding/08-automate-a-story-with-the-agent.md).
