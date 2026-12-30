---
name: draft-story
description: Turn an idea or a manual test case into a user story with numbered acceptance criteria and Gherkin scenarios for the active app. Use when someone wants to write, refine or review a story or test case before automation.
---

# Draft a story

The QE owns the test cases. You help write them well; you do not approve them.

## Inputs

- The idea, in the user's words (or an existing manual test case).
- The active app: `automan.config.json`, or the `APP` environment variable.

## Steps

1. Read `knowledge/<app>/ontology.yaml` and `knowledge/<app>/app-tree.yaml`. Use their names for things.
2. Pick the next free id by listing `stories/<app>/`.
3. Copy `tools/templates/story.md` and `tools/templates/story.feature` to `stories/<app>/US-NNN-short-name.md` and `.feature`, then fill them in.
4. Write acceptance criteria that are:
   - observable by a user, one behavior each;
   - complete: positive, negative and edge cases;
   - consistent with the business rules in the ontology. Name the rule ids in `rules`.
5. Write one Gherkin scenario per criterion, tagged `@US-NNN-ACn`. Describe behavior, not clicks. See `docs/04-best-practices/writing-stories-and-gherkin.md`.
6. Flag problems instead of hiding them:
   - a criterion that contradicts the ontology or the app tree;
   - a criterion that cannot be checked from the user interface;
   - behavior that has not been explored yet. List it under Notes as assumed.
7. Leave `status: provisional`. Run `npm run trace` and report the result. Gaps saying "has no test" are expected at this point.

## Rules

- Never set `status: approved`. Only a person does that.
- Never invent application behavior. If you have not seen it in `knowledge/<app>/evidence/`, say it is assumed.
- Do not write test code in this skill.

## Done when

The story and feature files exist, every criterion has a scenario, open questions are listed, and the person has been asked to review and approve.
