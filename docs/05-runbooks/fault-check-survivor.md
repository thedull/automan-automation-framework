# Fault-check survivor: strengthen the test or the fault

> **Status:** `Working`
> **Audience:** Agent | QE
> **Time:** not measured yet

```mermaid
flowchart TD
  R["Fault check is red"] --> Q{"Which message?"}
  Q -- "SURVIVED" --> S{"Did the fault really break the behavior?"}
  S -- "yes" --> A["Make the assertion stronger"]
  S -- "no" --> F["Fix the fault"]
  Q -- "Unproven tests" --> U["Add a fault that targets this criterion"]
```

**In short:** a **survivor** is a test that passed while its fault was on. An **unproven** test is one that no fault made fail. Both mean: we do not know this test protects anything.

## Purpose

Fix the weakness, not the gate.

The check looks only at the tests of the criteria that a fault names. The same fault can break other tests, and those are not reported ([known issues](../lessons/known-issues.md)).

## A real example

A test asserted only the error's text (`toContainText`). The fault `sign-in-error-hidden` made the error invisible to the user, and the test still passed, because a text check does not require the element to be visible. The fix was a second assertion:

```ts
await expect(loginPage.error).toBeVisible();
await expect(loginPage.error).toContainText('Username is required');
```

## Prerequisites

- Know which criterion the test proves.

## Steps

1. Run the check and read the Result column.

   ```bash
   npm run test:faults
   ```

   **Expected** when healthy: `Fault check passed.` When not: a row with `SURVIVED:` and the test name, then `Fault check FAILED: N survivor(s), M unproven test(s).`

2. Watch the fault yourself. Use a fault id from the table.

   ```bash
   FAULT=sign-in-error-hidden npm run test:public -- --headed
   ```

   **Expected:** the four tests that use the error fail; you can see the error is missing from the screen (not run in headed mode while writing).

3. If the user would be harmed and the test passed, strengthen the assertion. If the page was not really broken, fix `apply` in [`faults.ts`](../../src/apps/saucedemo/faults.ts).
4. For an unproven test, add a fault whose `kills` list has the test's tag.

## Check

`npm run test:faults` says every test is proven.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| `no runnable test carries @...` | Wrong tag, or the test needs a session | Fix the tag, or sign in |
| `Unknown fault "..." for app "..."` | Typo in `FAULT` | Copy the id from `faults.ts` |
| Outcome `did not run` or `skipped` | The test was not executed | Check the project and tags |

## Done when

- No survivor and no unproven test.

**Related:** [stage: faults](../03-stages/06-faults.md), [lesson: prove a test can fail](../02-onboarding/06-prove-a-test-can-fail.md), [assertions and waiting](../04-best-practices/assertions-and-waiting.md).
