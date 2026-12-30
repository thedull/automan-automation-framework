# Add faults: prove each test can fail

> **Status:** `Working`
> **Audience:** Agent | QE
> **Time:** about three minutes for the 27 tests of the practice app

```mermaid
flowchart LR
  F["Fault: one deliberate defect"] --> R["Run the tests tagged with its criteria"]
  R --> Q{"Did each test fail?"}
  Q -- "yes" --> OK["Test is proven"]
  Q -- "no" --> S["Survivor: the test protects nothing"]
```

**In short:** a **fault** breaks the application on purpose, inside the test browser only. A test that still passes while its behaviour is broken is worthless.

## Purpose

See [decision 0017](../decisions/0017-fault-injection-as-a-gate.md).

## Prerequisites

- Passing tests with `@US-NNN-ACn` tags.

## Steps

1. For every criterion, add at least one entry to [`faults.ts`](../../src/apps/saucedemo/faults.ts): an `id`, a `description`, `kills` (the tags it must break) and `apply` (the change to the page), or `user` (a user type that the app ships broken).
2. Run the check.

   ```bash
   npm run test:faults
   ```

   **Expected** with a saved session (shortened):

   ```text
   Tests proven able to fail: 27 of 27.

   | Fault | Tests targeted | Tests that failed | Result |
   |---|---|---|---|
   | sign-in-error-hidden | 8 | 8 | all failed, as they must |
   | sort-choice-ignored | 3 | 3 | all failed, as they must |
   | total-does-not-add-up | 1 | 1 | all failed, as they must |
   | problem-user | 10 | 10 | all failed, as they must |
   | error-user | 6 | 6 | all failed, as they must |
   | visual-user | 5 | 5 | all failed, as they must |
   ...

   Fault check passed.
   ```

   The last three faults run the tests as one of the demo's deliberately broken users. Without a saved session the report says `Not checked: 22 signed-in test(s), no saved session.`

## Check

The same table is written to `.automan/faults.md`.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| `SURVIVED:` or `Unproven tests` | A weak assertion or a fault that misses | [Fault-check survivor](../05-runbooks/fault-check-survivor.md) |
| `skipped: no saved session for user "..."` | The fault needs a signed-in user | [Session runbook](../05-runbooks/expired-or-missing-session.md) |

## Done when

- Every test is proven able to fail, and no test is left unchecked without a stated reason.

**Related:** [lesson: prove a test can fail](../02-onboarding/06-prove-a-test-can-fail.md), [runbook: fault-check survivor](../05-runbooks/fault-check-survivor.md).
