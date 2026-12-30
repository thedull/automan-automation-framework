# Stage 5: traceability and the evidence report

> **Status:** `Working`
> **Audience:** QE
> **Time:** about 30 minutes (estimate)
> **Needs the credentials file:** No. Without it, only tests of public pages are covered, and the report says so.

```mermaid
flowchart LR
  S["Criteria in stories"] --> T["npm run trace"]
  G["Eight gates"] --> E[".automan/evidence.md"]
  T --> E
  E --> Q["QE decides"]
```

**In short:** **traceability** links every criterion to a scenario and a test. A **gate** is an automatic check that must pass. The evidence report puts the gate results on one page that you can judge without reading code.

## Goal

Read the report and say what is proven, what is not, and whether you would accept it.

## Why this matters to a tester

This is your coverage report and your sign-off record. It is where you find what nobody tested.

## Steps

1. Check the links.

   ```bash
   npm run trace
   ```

   **Expected:** a table with one row per criterion, then:

   ```text
   5 story(ies), 30 criteria, 3 pending, 0 gap(s).
   ```

   `covered` means a test carries the tag. `pending` means no test yet, with the reason. A **gap** is a problem. `covered` does not say the test is strong; [stage 6](06-prove-a-test-can-fail.md) does.

2. Run all gates. Without a saved session it takes under a minute. With one, it runs the whole suite and takes several minutes.

   ```bash
   npm run gates -- --story US-001
   ```

   **Expected** (times differ):

   ```text
   Gates for app "saucedemo", story US-001 (public tests only: no saved session)
   - Static checks ... passed (2s)
   - Tests ... passed (1s)
   - Stability ... passed (7s)
   - Traceability ... passed (1s)
   - Fault check ... passed (25s)
   - Protected assertions ... passed
   - Locators ... passed (1s)
   - No secrets in artifacts ... passed (0s)

   All gates passed. Evidence report: .automan/evidence.md
   ```

3. Open `.automan/evidence.md` in your editor. The `.automan` folder is hidden in Finder.

After `npm run gates`, the HTML report in `playwright-report/` shows the normal "Tests" run.

**Warning:** a manual fault run (`FAULT=<id> npm run test:public`, or `FAULT=<id> npx playwright test ...`) replaces the HTML report with tests that fail on purpose. Do not share that report as a result. A normal test run (`npm run test:public`) or `npm run gates` restores it.

## The eight gates

| Gate | What it means |
|---|---|
| Static checks | Types, lint rules, the shell boundary and the knowledge files are clean. |
| Tests | One normal run of every test passes (public tests only when there is no saved session). |
| Stability | The same tests pass 10 times in a row with no retry, so they are not flaky. |
| Traceability | Every criterion that is not pending has a scenario and a test, and every test has a valid criterion tag. |
| Fault check | Every checked test fails when its behaviour is deliberately broken. |
| Protected assertions | No existing check was removed or switched off to get a pass. |
| Locators | Every page element with a recorded locator fingerprint is still found. |
| No secrets in artifacts | Reports and traces contain no password value. |

Tests tagged `@seed` are templates for new tests. They run, but Traceability and Fault check leave them out.

**Why a fault can list only 1 targeted test.** Each fault names some criteria, and the fault check runs only the tests tagged with those criteria. For example, `sign-in-button-missing` names only AC1, so it lists 1 targeted test. If you run the same fault by hand on all public tests, more tests fail, because they also need the button.

## How to judge the report, in this order

| Look at | Ask | Send back when |
|---|---|---|
| Verdict line | Did all gates pass? | It says `NOT READY` |
| Warning under the verdict | Were signed-in tests run? | The change is about signed-in pages and they were not |
| Commit | Is this the change I am reviewing? | The report is from older code |
| Gate table | Any `FAILED`? Any detail that says nothing was checked? | Yes |
| Traceability | Does each of my criteria have a test? Are the pending reasons acceptable? | A criterion you need is pending |
| Fault check | Is every test proven able to fail? | A survivor or an unproven test |

Two traps. "All gates passed" still leaves **pending** criteria untested. And "No secrets in artifacts" passes when no password variable is set, because there was nothing to look for.

The eight gates are explained in [run the gates](../03-stages/07-gates.md).

## Exercises

1. In today's report, which criteria are not tested?

<details><summary>Solution</summary>

The three criteria of US-005 (sign-out) are pending: they are held for the first pipeline run. Also, without the credentials file, the signed-in tests of US-001 to US-004 do not run. The traceability table still calls them `covered`; the warning under the verdict tells you they did not run.
</details>

2. Add a criterion with no scenario. In the story file, add the line `- **AC8**: The error message can be closed.` under AC7. Run the trace check. Undo.

<details><summary>Solution</summary>

```bash
npm run trace
```

**Expected:** a row ending `NO SCENARIO`, then `5 story(ies), 31 criteria, 3 pending, 1 gap(s).` and `gap: @US-001-AC8 has no Gherkin scenario`. Undo:

```bash
git restore stories/saucedemo/US-001-sign-in.md
```
</details>

3. Remove a link. In `login.public.spec.ts`, delete `{ tag: '@US-001-AC2' }, ` from the second test. Run the trace check. Undo.

<details><summary>Solution</summary>

```bash
npm run trace
```

**Expected:** two gaps: `@US-001-AC2 has no test`, and the test `is not linked to any acceptance criterion`. Undo:

```bash
git restore tests/saucedemo/login.public.spec.ts
```
</details>

## Quiz

1. What does `covered` prove?
2. Does a pending criterion fail the gate?
3. What does the Fault check gate prove?

<details><summary>Answers</summary>

1. Only that a test carries the criterion's tag.
2. No. You must read the pending rows yourself.
3. That each test fails when its behaviour is deliberately broken.
</details>

## Ask your agent

```text
Run npm run gates -- --story US-001 and summarise .automan/evidence.md for a release decision. Say clearly what was not tested.
```

```text
For each pending criterion in npm run trace, tell me what is needed to automate it. Do not change any file.
```

Next: [Prove a test can fail](06-prove-a-test-can-fail.md).

**Related:** [stage: gates](../03-stages/07-gates.md), [reviewing a pull request](../04-best-practices/reviewing-a-pull-request.md).
