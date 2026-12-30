# Write the first story and its tests

> **Status:** `Working` for the trace and fault commands, tried with the story templates and short temporary tests. The drafting skill was not run while writing.
> **Audience:** QE and Agent
> **Time:** about 2 hours (estimate, not measured)

```mermaid
flowchart LR
  S["Story and Gherkin"] --> H["A person approves"] --> T["Tests tagged per criterion"] --> F["Faults"] --> G["npm run gates"]
```

**In short:** pick the most critical flow. Write its acceptance criteria, have a person approve them, then automate and prove that the tests can fail.

## Purpose

One finished story shows whether the shell works for this application.

## Prerequisites

- The map is written ([Explore and map](04-explore-and-map.md)).

## Steps

1. Draft the story with the [`draft-story` skill](../../.claude/skills/draft-story/SKILL.md), or copy `tools/templates/story.md` and `story.feature` to `stories/scratch-shop/US-001-short-name.md` and `.feature`.
2. Ask a person to set `status: approved`. An agent never does this.
3. Write the tests in `tests/scratch-shop/`. Import `test` and `expect` from the app's fixtures. Put locators in page objects. Tag each test `@US-001-ACn`. The [`automate` skill](../../.claude/skills/automate/SKILL.md) is written to do this work, but it has not been run on a story yet.
4. Add at least one fault in `src/apps/scratch-shop/faults.ts` for each criterion.
5. Check that every criterion has a scenario and a test.

   ```bash
   npm run trace
   ```

   **Expected** when complete: a table with every row `covered` and `0 gap(s).` With the unchanged templates and one tagged test per criterion, it printed:

   ```text
   1 story(ies), 2 criteria, 0 pending, 1 gap(s).
     gap: @US-001-AC2 has no Gherkin scenario
   ```

6. Prove that the tests can fail.

   ```bash
   npm run test:faults
   ```

   **Expected** when complete: `Fault check passed.` (With real faults this was not run while writing.)

## Check

```bash
npm run gates -- --story US-001
```

**Expected:** `All gates passed. Evidence report: .automan/evidence.md`. (Not run while writing.)

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| `gap: @US-001-AC1 has no test` | No test carries the tag | Add the test |
| `gap: @US-001-AC2 has no Gherkin scenario` | The feature file lacks the scenario | Add it |
| `Fault check FAILED: 0 survivor(s), 2 unproven test(s).` | No fault breaks these tests | Add faults that list their tags in `kills` |
| Lint: `No locators in tests. Add the element to a page object and use it from there.` (not triggered while writing) | A test uses `getByRole` or `locator` | Move the locator to a page object |

## Done when

- A person approved the story.
- Trace, fault check and gates pass, or the report says honestly what fails.
