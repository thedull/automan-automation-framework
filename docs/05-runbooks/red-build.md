# Red build: find the cause and act

> **Status:** `Working`
> **Audience:** Everyone
> **Time:** not measured yet

```mermaid
flowchart LR
  A["Open the failed job"] --> B["Read the first error"] --> C["Repeat it on your machine"] --> D{"Product, test or environment?"}
  D -- "product" --> P["Report a bug"]
  D -- "test" --> T["Fix page object or new code"]
  D -- "environment" --> E["Fix setup or secrets"]
```

**In short:** read the first error, not the last line. Reproduce it before you change anything.

## Purpose

Turn a red result into a decision.

## Prerequisites

- Access to the run on GitHub, and a [working setup](../01-setup/04-first-green-test.md).

## Steps

1. Open the run and note the job: `Static checks`, `End-to-end tests` or `Quality gates`, and the step.
2. Repeat the static checks.

   ```bash
   npm run check
   ```

   **Expected:** last line `Knowledge check passed.`

3. Repeat the tests that need no sign-in.

   ```bash
   npm run test:public
   ```

   **Expected:** `6 passed`

4. Run all gates to see everything at once.

   ```bash
   npm run gates
   ```

   **Expected:** `All gates passed. Evidence report: .automan/evidence.md`

5. For a failed browser test, open the report.

   ```bash
   npm run report
   ```

   **Expected:** a local web page with the failed test, its steps and error.

6. Decide the cause. If the application behaves differently from the story, it is a suspected **product bug**: report it with the evidence and leave the test red.

## Check

The command that failed now passes, or a bug report exists.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| Green on your machine, red in CI | CI uses Linux, 2 workers, 1 retry and fails on flaky tests | Download the `playwright-report` artifact |
| Only signed-in tests fail | Credentials or session | [Session runbook](expired-or-missing-session.md) |
| `Shell check failed` | A shell file names an app | Move the fact into the app pack |

## Done when

- The build is green for a true reason, or the red result has an owner.

**Related:** [stage: gates](../03-stages/07-gates.md), [lesson: when something breaks](../02-onboarding/07-when-something-breaks.md).
