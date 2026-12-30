# Stage 4: write a story and Gherkin

> **Status:** `Working` for the templates, the existing story and `npm run trace`. The `draft-story` skill was not run while writing this page.
> **Audience:** QE
> **Time:** about 45 minutes (estimate)
> **Needs the credentials file:** No. Signed-in criteria need it to run; you can still read and write criteria.

```mermaid
stateDiagram-v2
  [*] --> provisional : "you draft it, the agent may help"
  provisional --> approved : "a person changes the status line"
  approved --> provisional : "criteria change"
```

**In short:** a **story** says who wants what and why. **Acceptance criteria** are numbered, checkable statements. **Gherkin** describes each one as Given, When, Then. These are your test cases, and you own them.

## Goal

Write criteria and scenarios that an agent can automate without guessing.

## Why this matters to a tester

The agent writes tests from your words. A vague criterion gives a weak test. A missing negative case is never tested.

## Read the real example

Open [US-001](../../stories/saucedemo/US-001-sign-in.md) and its [scenarios](../../stories/saucedemo/US-001-sign-in.feature). Notice:

- `status: provisional` means no person has approved it yet.
- `rules:` names business rules from the [ontology](../generated/saucedemo/ontology.md), the written list of facts about the shop.
- A story can have `pending:`, the reason why a criterion has no test. US-001 has none. See [US-005](../../stories/saucedemo/US-005-sign-out.md), where all three criteria are pending.
- Each scenario has a tag such as `@US-001-AC2`.

## Quality criteria

A criterion is good when all answers are "yes".

| Question | Weak | Strong |
|---|---|---|
| Can a person check it by looking? | "Sign-in works well" | "A locked-out account is refused with a message saying the user is locked out" |
| One behaviour only? | "Login and logout work" | Two criteria |
| Is the refusal case there? | Only a successful sign-in | Missing username, missing password, unknown account |
| Behaviour, not clicks? | "Click the green button" | "Submit the form" |
| Seen, or assumed? | Exact message never seen | Listed under Notes as assumed |

More: [writing stories and Gherkin](../04-best-practices/writing-stories-and-gherkin.md).

## What approval means

Changing `status: provisional` to `status: approved` means: "these criteria are what I want tested". Only a person does this. An agent never does. `npm run automate` refuses a story that is not approved. See [approve](../03-stages/03-approve.md).

## Writing a new story

Copy [the story template](../../tools/templates/story.md) and [the scenario template](../../tools/templates/story.feature), or ask your agent to use the [`draft-story` skill](../../.claude/skills/draft-story/SKILL.md). The files go in `stories/saucedemo/`. Do the exercises below on paper, so the repository does not change.

## Exercises

1. Rewrite this criterion: "AC: The error handling is good."

<details><summary>Solution</summary>

Several criteria, for example: "Submitting without a username is refused with the message 'Username is required'." Say which input, what the user sees, and where the user stays.
</details>

2. The sign-in error has a close button named "Dismiss error". Write one criterion and one Gherkin scenario for closing the message.

<details><summary>Solution</summary>

One possible answer. "The sign-in error message can be closed, and then it is no longer shown."

```gherkin
@US-001-AC8
Scenario: The error message can be closed
  Given I submitted the form without a username
  When I close the error message
  Then the error message is no longer shown
```

The button was seen in the recorded evidence. That the message disappears is assumed until someone observes it, so write it under Notes.
</details>

3. Read [US-005](../../stories/saucedemo/US-005-sign-out.md). Why is nothing tested, and how does the story tell you?

<details><summary>Solution</summary>

All three criteria are reserved for the first run of the agent pipeline, after a person approves the story. The story says so under `pending:`.
</details>

## Quiz

1. Who may approve a story?
2. What is the difference between a criterion and a scenario?
3. What do you do with behaviour you have not seen yet?

<details><summary>Answers</summary>

1. A person only.
2. A criterion states what must be true. A scenario is a concrete Given, When, Then example of it.
3. Write it as assumed, under Notes.
</details>

## Ask your agent

```text
Review stories/saucedemo/US-001-sign-in.md as a strict test lead. List missing negative and edge cases. Do not edit any file and do not change the status.
```

```text
Use the draft-story skill for this idea: <your idea about the sign-in page>. Keep status provisional and tell me what is assumed.
```

The second prompt creates files. A new story with no test makes `npm run trace` report a gap; that is expected.

Next: [Traceability and evidence](05-traceability-and-evidence.md).

**Related:** [stage: draft a story](../03-stages/02-draft-story.md), [stage: approve](../03-stages/03-approve.md).
