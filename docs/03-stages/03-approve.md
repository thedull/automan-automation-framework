# Approve a story: decide what will be automated

> **Status:** `Working` (approval is a line a person edits; `npm run automate` refuses a story without it). No story is approved yet. US-005 (sign-out) is waiting: it is held for the first run of the `automate` pipeline after a person approves it.
> **Audience:** QE
> **Time:** not measured yet

```mermaid
stateDiagram-v2
  [*] --> provisional
  provisional --> approved : a person edits the status line
  approved --> provisional : criteria change and need a new look
```

**In short:** only a person sets `status: approved`. An agent never does. This is the one decision before the pull request.

## Purpose

Approval means: "these criteria are what I want tested". Automating an unapproved story wastes work and hides who decided.

## Prerequisites

- A drafted story, see [draft a story](02-draft-story.md).

## Steps

1. Read each criterion. Ask: could I check this by hand? Is the failure case included? Does anything say "assumed"?
2. Open the story file, for example [US-001](../../stories/saucedemo/US-001-sign-in.md), and change `status: provisional` to `status: approved`.
3. Commit the change yourself, so the history shows that a person made it.

## Check

```bash
npm run automate -- US-001 --dry-run
```

**Expected** for an approved story: the `claude -p ...` command that would run. A dry run starts nothing. Today US-001 is provisional, so the real output is:

```text
US-001 is "provisional", not "approved". A person approves a story by setting status: approved in stories/saucedemo/US-001-sign-in.md.
```

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| The message above | Status is still `provisional` | Step 2 |
| `No story US-NNN in stories/<app>/.` | Wrong id, or wrong app | Check the file name and the `APP` variable |

The `automate` skill, used inside an agent session, may continue with a provisional story only if the person says so in that conversation. It must then say so in the pull request.

## Done when

- The story file says `status: approved`, set by a person.

**Related:** [lesson: write a story](../02-onboarding/04-write-a-story-and-gherkin.md), [writing stories and Gherkin](../04-best-practices/writing-stories-and-gherkin.md).
