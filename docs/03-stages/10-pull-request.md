# Open the pull request: hand the QE the evidence

> **Status:** `Planned` as a pipeline step: no story has gone through it, and the bot account does not exist. A person or agent can open a pull request by hand today.
> **Audience:** Agent | QE
> **Time:** not measured yet

```mermaid
flowchart LR
  E["evidence.md"] --> PR["Pull request"]
  PR --> CI["CI: three jobs"]
  CI --> Q["QE judges the evidence"]
  Q -- "accept" --> M["A person merges"]
  Q -- "doubt" --> B["Send back"]
```

**In short:** the pull request body is the evidence report plus a list of what could not be done. An agent never merges.

## Purpose

See [decision 0011](../decisions/0011-qe-approves-a-bot-authors.md) and [reviewing a pull request](../04-best-practices/reviewing-a-pull-request.md).

## Prerequisites

- Gates and [blind review](09-blind-review.md) done.
- A branch named `automate/US-NNN`, pushed to GitHub.

## Steps

1. Add to `.automan/evidence.md` a list of anything you could not do or verify.
2. Open the pull request with that file as the body.

   ```bash
   gh pr create --title "US-NNN: tests" --body-file .automan/evidence.md
   ```

   **Expected:** the address of the new pull request (not run while writing).

3. The QE checks: verdict, warnings, pending criteria, the fault table, and that all CI jobs are green.

In the pipeline, the `automate` skill records the end time, repair rounds and review findings in `.automan/runs/US-NNN.steps.json`; `npm run automate` adds cost and duration in `.automan/runs/US-NNN.run.json`. Neither has happened yet.

## Check

The pull request shows the evidence and the CI results. Nobody has merged it without reading them.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| CI is red | See the failing job | [Red build](../05-runbooks/red-build.md) |
| GitHub says "action required" | The workflow was held back | [Blocked workflow](../05-runbooks/workflow-blocked-by-github.md) |

## Done when

- A person has merged it or sent it back.

**Related:** [lesson: review a pull request](../02-onboarding/09-review-and-approve-a-pull-request.md), [reviewing a pull request](../04-best-practices/reviewing-a-pull-request.md), [runbook: blocked workflow](../05-runbooks/workflow-blocked-by-github.md).
