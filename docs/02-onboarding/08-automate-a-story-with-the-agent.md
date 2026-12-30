# Stage 8: automate a story with the agent

> **Status:** `Planned`. The [`automate` skill](../../.claude/skills/automate/SKILL.md) and `npm run automate` exist, but no story has been completed with them.
> **Audience:** QE
> **Time:** about 30 minutes to study (estimate)
> **Needs the credentials file:** No for stories about the sign-in page. Yes for signed-in pages.

```mermaid
sequenceDiagram
  participant Q as QE
  participant A as Agent
  participant G as Gates
  Q->>A: approved story
  A->>A: explore, plan, page objects, tests, faults
  A->>G: npm run gates
  G-->>A: evidence report
  A->>A: repair, at most three rounds
  A->>A: blind review by a fresh agent
  A-->>Q: pull request with the evidence
  Q->>Q: accept or send back
```

**In short:** a **skill** is a written procedure that an agent follows. This one is meant to take an approved story to a pull request. You decide what is tested and whether to accept it. This page describes the design, not an observed run.

## Goal

Know what the agent should do and what you must check yourself.

## Why this matters to a tester

The agent can produce tests quickly. Quickly produced tests can look right and check the wrong thing. You are the person who notices.

## What the skill says it will do

1. Stop if the story is not `approved`.
2. Explore the pages the story needs and record them.
3. Write a plan, page objects, tests and faults.
4. Run the gates and repair at most three times.
5. Ask a fresh agent to review the change without seeing the first agent's reasoning.
6. Open a pull request with the evidence. It never merges.

The skill writes its run record to `.automan/runs/US-NNN.steps.json`. `npm run automate` writes cost and duration to `.automan/runs/US-NNN.run.json`. Neither file exists yet, because no story has been run.

Story [US-005](../../stories/saucedemo/US-005-sign-out.md) (sign-out) is kept without tests so that the first pipeline run has a real story. It starts when a person approves it.

## What you can run today

This checks the conditions and starts nothing.

```bash
npm run automate -- US-001 --dry-run
```

**Expected:**

```text
US-001 is "provisional", not "approved". A person approves a story by setting status: approved in stories/saucedemo/US-001-sign-in.md.
```

For an approved story, the tool without `--dry-run` starts an agent that edits files and costs money (the default limit is 5 US dollars). Do not run it for practice. Do not approve a story just to try it.

## What you check

| Check | How |
|---|---|
| Every criterion has a test that fails when broken | Traceability and fault check in the evidence report |
| The expected results are yours | Compare step names and checks with your scenarios |
| Nothing was weakened | "Protected assertions" row |
| What the agent could not do | The list at the end of the pull request |
| Where the agent guessed | Ask it which behaviour was assumed |

## Exercises

1. Read the skill. Find the rules that are "never broken". Which protects you from a forced green result?

<details><summary>Solution</summary>

"Do not weaken a test to make it pass": no removed assertion, no skip, no added retry or longer timeout. Also: stop after three repair rounds and report honestly.
</details>

2. The application does something different from the story. What should the agent do?

<details><summary>Solution</summary>

Stop and report a suspected product bug with evidence. It must not change the expected result.
</details>

## Quiz

1. Who approves the story, and who merges the pull request?
2. What happens if a gate still fails after three rounds?

<details><summary>Answers</summary>

1. A person does both.
2. A draft pull request that says what failed and why.
</details>

## Ask your agent

```text
Read .claude/skills/automate/SKILL.md. Explain it to me as a checklist, and mark which steps have never been run in this repository. Do not run it.
```

See also [stages](../03-stages/README.md). Next: [Review a pull request](09-review-and-approve-a-pull-request.md).

**Related:** [stage: plan](../03-stages/04-plan.md), [stage: blind review](../03-stages/09-blind-review.md), [stage: pull request](../03-stages/10-pull-request.md).
