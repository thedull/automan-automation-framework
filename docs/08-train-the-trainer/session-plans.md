# Session plans: five sessions of about 90 minutes

> **Status:** `Planned` (not delivered to a group yet)
> **Audience:** Trainer
> **Time:** 90 minutes per session

```mermaid
flowchart LR
  R["Recap"] --> D["Demo"] --> E["Exercises in pairs"] --> Q["Quiz and questions"]
```

**In short:** each session has the same shape. The lesson pages hold the exact steps and solutions, so you do not copy them.

## Session 1: run tests and read results

**Objectives:** run the public tests; open the report; turn a failure into a bug report.

| Minutes | Activity |
|---|---|
| 10 | Introductions, what automation can and cannot do |
| 10 | Words: test, assertion, report, fault |
| 15 | Demo |
| 40 | [Stage 1](../02-onboarding/01-run-and-read-results.md) exercises |
| 15 | Quiz and questions |

**Demo script:** run `npm run doctor`. Run `npm run test:public`. Say "green is a claim; we will test the claim". Run `FAULT=sign-in-error-wrong-text npm run test:public`. Read one failure aloud: where, expected, received. Run `npm run report`.

**Exercises:** stage 1, exercises 1 to 3.

**Expected difficulties:**

| Difficulty | Answer |
|---|---|
| "The terminal scares me." | You only need a few commands. They are on the [cheat sheet](../00-start-here/cheat-sheet.md). |
| `command not found` | Wrong folder or setup not finished. Run `npm run doctor`. |
| A test takes 30 seconds to fail | It waits for a button that is not there, up to the test time limit. |
| "Did we break the web site?" | No. The fault exists only inside the test browser. |

## Session 2: read a test and a page object

**Objectives:** explain a test as a test case; say where locators and checks live.

| Minutes | Activity |
|---|---|
| 10 | Recap: read one failure together |
| 20 | Demo |
| 25 | [Stage 2](../02-onboarding/02-read-a-test.md) |
| 25 | [Stage 3](../02-onboarding/03-read-a-page-object.md) |
| 10 | Quiz |

**Demo script:** open the `.feature` file and the spec file side by side. Match each Given, When, Then to a step name. Open the page object and match each name to an element on the live sign-in page.

**Exercises:** stage 2 exercise 3; stage 3 exercise 2.

**Expected difficulties:**

| Difficulty | Answer |
|---|---|
| Brackets and `async` | Read them as punctuation. Read step names and `expect` lines first. |
| "What is `await`?" | "Finish this before the next line." |
| A change does not seem to apply | The file was not saved. |
| Afraid of damaging the code | `git restore <file>` puts it back. Check `git status --short` first. |

## Session 3: stories, traceability and evidence

**Objectives:** write checkable criteria; judge an evidence report.

| Minutes | Activity |
|---|---|
| 10 | Recap |
| 10 | Demo |
| 30 | [Stage 4](../02-onboarding/04-write-a-story-and-gherkin.md): pairs write criteria on paper, then swap and review |
| 30 | [Stage 5](../02-onboarding/05-traceability-and-evidence.md) |
| 10 | Quiz |

**Demo script:** show US-001. Run `npm run trace` and point at the three pending rows (US-005). Run `npm run gates -- --story US-001` and open `.automan/evidence.md`. Ask: "Is everything tested?" Wait for the answer "no".

**Exercises:** stage 4 exercises 1 and 2; stage 5 exercises 2 and 3.

**Expected difficulties:**

| Difficulty | Answer |
|---|---|
| Scenarios full of clicks | Ask "what does the user want?" |
| "All gates passed, so we are done." | Read the pending rows. |
| Cannot find the report | `.automan` is a hidden folder; open it from the editor. |

## Session 4: trust and triage

**Objectives:** recognise a weak test; sort a failure into five causes.

| Minutes | Activity |
|---|---|
| 5 | Recap |
| 15 | Demo |
| 30 | [Stage 6](../02-onboarding/06-prove-a-test-can-fail.md) |
| 30 | [Stage 7](../02-onboarding/07-when-something-breaks.md) |
| 10 | Triage game: read three failure messages, vote on the cause |

**Demo script:** delete the text check in the username test. Run the tests: green. Ask who is satisfied. Run `npm run test:faults`: a survivor. Restore with `git restore tests/saucedemo/login.public.spec.ts`. This is the most important moment of the programme.

**Exercises:** stage 6 exercises 1 and 2; stage 7 exercises 1 to 3.

**Expected difficulties:**

| Difficulty | Answer |
|---|---|
| "Healing means tests fix themselves." | No. It proposes a locator change that a person reviews. |
| "The healer says the app is unchanged." | Then the locator itself was wrong. |
| A heal report remains after restore | It is an old file in `.automan/`. Run `npm run heal` again. |

## Session 5: review and change

**Objectives:** accept or reject a change with reasons; make one safe code change.

| Minutes | Activity |
|---|---|
| 5 | Recap |
| 15 | [Stage 8](../02-onboarding/08-automate-a-story-with-the-agent.md): discuss the planned pipeline |
| 25 | [Stage 9](../02-onboarding/09-review-and-approve-a-pull-request.md): vote on each example |
| 35 | [Stage 10](../02-onboarding/10-change-a-page-object-yourself.md) |
| 10 | Explain the [assessment](assessment.md) |

**Demo script:** run `npm run automate -- US-001 --dry-run` and read the refusal. Say clearly that the full pipeline has not completed a story.

**Exercises:** stage 9 exercises 1 to 4; stage 10 steps and exercises.

**Expected difficulties:**

| Difficulty | Answer |
|---|---|
| Spaces and brackets break the code | Run `npm run check` and read the line number. |
| "Can the agent not do this?" | Yes, but you must be able to check what it did. |
| Exercises left in the code | Finish with `git status --short`. |
