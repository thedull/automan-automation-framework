# Secret found in artifacts: contain it and fix the source

> **Status:** `Working` ([`scan-artifacts.ts`](../../tools/scan-artifacts.ts))
> **Audience:** Everyone
> **Time:** not measured yet

```mermaid
flowchart TD
  F["Artifact scan FAILED"] --> D["Report folders are deleted automatically"]
  D --> Q{"Was anything already shared or uploaded?"}
  Q -- "yes" --> R["Remove it and change the password"]
  Q -- "no" --> S["Find the step that typed or printed the value"]
  R --> S
  S --> V["Fix, run tests, scan again"]
```

**In short:** an **artifact** is a file a run produces, such as a report. The scan looks for the value of every password variable and never prints it.

## Purpose

Reports and traces can be read by others.

## Prerequisites

- The list of files the scan printed.

## Steps

1. Read the message. Do not copy any file content into a chat or issue.

   ```text
   Artifact scan FAILED: a secret value was found in N file(s):
   The artifact folders were deleted so they cannot be uploaded. Use fillSecret() for secret fields.
   ```

2. If a report was shared or uploaded earlier, delete it there and have the owner change the password.
3. Find the source. Usual causes: `locator.fill` with a secret (the value appears in the step title `Fill "..."`), a value printed to the log, or a page that shows it (a failed test saves a page snapshot). **Traces** also record the arguments of calls, including those of `fillSecret`, so keep tracing off where secrets are typed.
   For the practice app there is one more cause: the sign-in page itself prints the shared password, so any failed test on that page triggers the scan. That is correct behaviour, and the failure files are deleted with it ([known issues](../lessons/known-issues.md)).
4. Use [`fillSecret`](../../src/core/pages/secret-input.ts) for secret fields.
5. Run the tests, then scan again. The scan needs the reports to exist.

   ```bash
   npm test
   ```

   ```bash
   npm run scan:artifacts
   ```

   **Expected:** `Artifact scan passed: N file(s) checked, no secret values found.`

## Check

The scan passes and says how many files it checked.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| `no password variables are set, so nothing can have leaked` | Nothing was checked | Run it where the credentials are loaded |
| The hit is in a `.zip` file | A trace | Check that the typing happens with tracing off, or do not keep that trace |

The scan checks passwords only, as plain text or Base64, in `playwright-report/`, `test-results/` and `blob-report/`. It does not look at user names, session files or CI logs. When no password variable is set, it reports passed ([known issues](../lessons/known-issues.md)).

## Done when

- The scan passes, and any exposed password has been changed.

**Related:** [stage: gates](../03-stages/07-gates.md), [sign-in](../04-best-practices/sign-in.md).
