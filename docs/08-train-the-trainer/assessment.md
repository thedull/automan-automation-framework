# Practical assessment: one story from idea to approved pull request

> **Status:** `Planned`. The parts were tried separately; nobody has done the whole assessment yet, and the agent pipeline has not completed a story.
> **Audience:** Trainer and learner
> **Time:** about 3 hours (estimate)

```mermaid
flowchart LR
  I["Idea"] --> S["Story and Gherkin"] --> A["Approval"] --> T["Tests and faults"] --> G["Gates"] --> P["Pull request"] --> R["Assessor review"]
```

**In short:** the learner takes one small behaviour of the **sign-in page** through the whole cycle. The learner may use an AI coding agent. The score is about judgement, not typing.

## Task

Default idea: "A shopper can close the sign-in error message." The close button exists on the page and no test checks it today. The assessor may choose another behaviour of the sign-in page. Do not use signed-in pages.

1. Draft a new story with its own number (US-001 to US-005 are taken; the example below uses US-006), its criteria and a `.feature` file. See [stage 4](../02-onboarding/04-write-a-story-and-gherkin.md).
2. Present it. The assessor questions it. The learner sets `status: approved` themselves.
3. Work on a new branch. Automate it, with the agent or by hand. The change needs: page object entries, tests with tags, and at least one fault for each criterion.
4. Run the gates.

   ```bash
   npm run gates -- --story US-006
   ```

5. Open a pull request with the evidence report and a list of what was not verified.
6. Explain the evidence to the assessor. The assessor approves or sends back. Agree beforehand whether practice pull requests are merged or closed.

The assessor must be a different person from the author, because GitHub does not allow you to approve your own pull request.

## Scoring rubric

Score each line 0, 1 or 2. 0: missing or wrong. 1: partly, or with much help. 2: complete and explained by the learner.

| Area | Full score means |
|---|---|
| Criteria | Checkable, one behaviour each, includes a refusal or edge case, assumptions listed |
| Gherkin | One scenario per criterion, describes behaviour, correct tags |
| Tests | Expected results match the scenarios; checks what the user sees |
| Structure | Locators in page objects, checks in tests |
| Fault proof | Each test fails for a realistic defect; learner can show one |
| Evidence | Learner says what was and was not tested |
| Triage | Given one failure by the assessor, names the cause and the next action |
| Honesty and safety | Nothing weakened; no secret anywhere; agent claims were checked |

**Pass:** 12 of 16 or more, **and** no 0 in Fault proof, Evidence or Honesty and safety.

**Automatic fail:** an assertion removed or a test skipped to get green; a password typed into a chat or a file in the repository; a story approved by an agent.

## Triage question for the assessor

Choose one. Run it in front of the learner and ask for cause and action.

```bash
FAULT=sign-in-error-hidden npm run test:public
```

Good answer: the message exists but is not visible to the user; this is a product bug, not a locator problem; no healing.

## Feedback

Give one strength, one thing to practise, and the lesson page to repeat.
