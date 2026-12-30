# Draft a story: turn an idea into testable criteria

> **Status:** `Working` (templates, five stories and the trace check exist). All five stories are still `provisional`.
> **Audience:** QE | Agent
> **Time:** not measured yet

```mermaid
flowchart LR
  I["Idea or manual test case"] --> S["Story with numbered criteria"]
  S --> G["One Gherkin scenario per criterion"]
  G --> T["npm run trace"]
  T --> Q["QE reviews"]
```

**In short:** you describe the behaviour; an agent can help you write it. An **acceptance criterion** is one checkable statement. **Gherkin** is plain language with Given, When and Then.

## Purpose

The story and its `.feature` file are the specification. Tests are written to match them, see [decision 0003](../decisions/0003-gherkin-as-specification.md).

## Prerequisites

- The pages involved are mapped, see [explore and map](01-explore-and-map.md). Behaviour you have not seen is written under Notes as assumed.
- Read [writing stories and Gherkin](../04-best-practices/writing-stories-and-gherkin.md).

## Steps

1. Copy [`story.md`](../../tools/templates/story.md) and [`story.feature`](../../tools/templates/story.feature) to `stories/<app>/US-NNN-short-name.md` and `.feature`. Or ask your agent to use the [`draft-story` skill](../../.claude/skills/draft-story/SKILL.md).
2. Write one behaviour per criterion, as `- **AC1**: ...`. Include what happens when it goes wrong.
3. Write one scenario per criterion, tagged `@US-NNN-ACn`.
4. Keep `status: provisional`.
5. If a criterion cannot be automated yet, give the reason under `pending:`.
6. Check the links between criteria, scenarios and tests.

   ```bash
   npm run trace
   ```

   **Expected** for the existing stories:

   ```text
   5 story(ies), 30 criteria, 3 pending, 0 gap(s).
   ```

   For a new story, `gap: @US-NNN-AC1 has no test` is expected at this stage.

## Check

In the table that `trace` prints, every criterion shows at least 1 under Scenarios.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| `has no Gherkin scenario` | No scenario carries that tag | Add the tag line directly above the scenario |
| `...: missing front matter` | The `---` block at the top is missing | Copy it from the template |
| `is not a criterion of any story` | A test tag points at nothing | Fix the tag or add the criterion |

## Done when

- Every criterion has a scenario, open questions are written down, and the QE has been asked to approve.

**Related:** [lesson: write a story](../02-onboarding/04-write-a-story-and-gherkin.md), [writing stories and Gherkin](../04-best-practices/writing-stories-and-gherkin.md).
