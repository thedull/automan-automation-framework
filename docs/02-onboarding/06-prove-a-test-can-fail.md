# Stage 6: prove that a test can fail

> **Status:** `Working`
> **Audience:** QE
> **Time:** about 40 minutes (estimate)
> **Needs the credentials file:** No

```mermaid
flowchart LR
  F["Switch on one fault"] --> R["Run the tests tagged with its criteria"]
  R --> Q{"Did each test fail?"}
  Q -- "yes" --> K["Proven: it protects that behaviour"]
  Q -- "no" --> S["Survivor: it protects nothing"]
```

**In short:** the **fault check** breaks the application on purpose, one defect at a time. Every related test must fail. A test that still passes is a **survivor**.

## Goal

Run the fault check, read its table, and recognise a weak test.

## Why this matters to a tester

"Why did my test pass when the application was broken?" Because it did not check the broken part. You already do this thinking when you design a test case. The fault check measures it.

## Steps

1. Run the check.

   ```bash
   npm run test:faults
   ```

   **Expected:**

   ```text
   # Fault check: saucedemo

   Tests proven able to fail: 5 of 5. Not checked: 22 signed-in test(s), no saved session.

   | Fault | Tests targeted | Tests that failed | Result |
   |---|---|---|---|
   | sign-in-error-hidden | 4 | 4 | all failed, as they must |
   | sign-in-error-wrong-text | 4 | 4 | all failed, as they must |
   | shop-open-to-signed-out-visitors | 1 | 1 | all failed, as they must |
   | sign-in-button-missing | 1 | 1 | all failed, as they must |
   ...

   Fault check passed.
   ```

   The `...` stands for the faults of signed-in pages. Without a saved session they show `no runnable test carries ...` or `skipped`. With the credentials file, all 27 tests of the app are checked and it takes about three minutes.

2. Read the faults in [`faults.ts`](../../src/apps/saucedemo/faults.ts). Each has a `description` in plain words and a `kills` list: the criteria whose tests must fail.

There are two kinds of red result. **Survivor:** a test passed although its fault was on. **Unproven:** no fault made this test fail. Both mean "we do not know that this test protects anything".

The fault check is only as good as its faults. It shows that the test notices these defects, not every possible defect.

Each fault runs only the tests tagged with the criteria it names. So a fault can list 1 targeted test although, run by hand on all tests, it would break more. Tests tagged `@seed` are templates and are left out.

`npm run test:faults` does not replace the HTML report. **Warning:** a manual fault run (`FAULT=<id> npm run test:public`, or `FAULT=<id> npx playwright test ...`) replaces the HTML report with tests that fail on purpose. Do not share that report as a result. A normal test run (`npm run test:public`) or `npm run gates` restores it.

## Exercises

1. Weaken an assertion. In [`login.public.spec.ts`](../../tests/saucedemo/login.public.spec.ts), test "a username is required", delete the line `await expect(loginPage.error).toContainText('Username is required');`. Run the public tests, then the fault check. Then undo.

<details><summary>Solution</summary>

```bash
npm run test:public
```

**Expected:** `6 passed`. Nothing looks wrong.

```bash
npm run test:faults
```

**Expected:**

```text
| sign-in-error-wrong-text | 4 | 3 | SURVIVED: login.public.spec.ts:22 "US-001 Sign in to the shop, signed out > a username is required" (passed) |

Fault check FAILED: 1 survivor(s), 0 unproven test(s).
```

The test now checks that *a* message is visible, not *which* message. Undo:

```bash
git restore tests/saucedemo/login.public.spec.ts
```
</details>

2. In the test "the sign-in form is offered", delete the line with `toBeEnabled()`. Predict the result, then run the fault check. Undo.

<details><summary>Solution</summary>

```bash
npm run test:faults
```

**Expected:** `sign-in-button-missing` shows `1 | 0 | SURVIVED`, and the test is also listed as unproven, because this was the only fault aimed at it. The result is `Fault check FAILED: 1 survivor(s), 1 unproven test(s).`

```bash
git restore tests/saucedemo/login.public.spec.ts
```
</details>

3. Design a fault (on paper) for criterion AC3 that the current faults do not cover.

<details><summary>Solution</summary>

One idea: a submit with no password is accepted and opens the next page. The test should fail because the message is missing and the address changes. Any realistic defect of this kind is a valid answer.
</details>

## Quiz

1. What is a survivor?
2. All tests pass. Is the fault check still needed?
3. What should you do when an agent makes a red test green by removing an assertion?

<details><summary>Answers</summary>

1. A test that passed while the behaviour it checks was broken.
2. Yes. Passing tests may check nothing.
3. Send the change back. The rules forbid weakening a test.
</details>

## Ask your agent

```text
Run npm run test:faults and explain the table in plain words. Do not change any file.
```

```text
For US-001, propose three more realistic defects that our tests should catch. Do not edit faults.ts yet; describe them as a manual tester would.
```

More: [fault-check survivor runbook](../05-runbooks/fault-check-survivor.md). Next: [When something breaks](07-when-something-breaks.md).

**Related:** [stage: faults](../03-stages/06-faults.md), [runbook: fault-check survivor](../05-runbooks/fault-check-survivor.md).
