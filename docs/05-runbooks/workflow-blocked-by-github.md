# Workflow blocked by GitHub: "action required"

> **Status:** `Working` (this happened once; the fix is in the workflow)
> **Audience:** Developer | Agent
> **Time:** not measured yet

```mermaid
flowchart LR
  A["Run shows action required"] --> B["Look for broad secret access in the workflow"]
  B --> C["Pass one named secret instead"]
  C --> D["Push and check that the jobs start"]
```

**In short:** GitHub held back a run because the workflow passed **all** repository secrets (`toJSON(secrets)`) to a step. The fix is one secret, `TEST_ENV`.

## Purpose

Recognise the problem and keep it fixed.

## What happened

The workflow must not name an application's variables, so an early design gave a step every secret. GitHub marked the run "action required" as possibly malicious. It was right to: a step needs only what it uses. Now one secret holds the same lines as the local credentials file, and [`ci-env.ts`](../../tools/ci-env.ts) reads it, masks the values in the log and writes a git-ignored `.env`. See [decision 0016](../decisions/0016-one-secret-for-ci-credentials.md).

```yaml
env:
  TEST_ENV: ${{ secrets.TEST_ENV }}
run: node tools/ci-env.ts
```

## Prerequisites

- Permission to edit the workflow and manage repository secrets.

## Steps

1. Search the workflow for the whole secrets context.

   ```bash
   grep -n "toJSON(secrets)" .github/workflows/ci.yml
   ```

   **Expected:** no output.

2. If there is output, replace it with the named secret as shown above.
3. A person stores the secret.

   ```bash
   gh secret set TEST_ENV < ~/.config/automan/.env
   ```

4. Push and check that the jobs start. Do not approve a held run without reading why it was held.

## Check

All three jobs start by themselves.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| Warning `Signed-in tests will not run` | `TEST_ENV` is missing a variable named in the warning | Update the secret |
| Still "action required" | Another reason, for example a run from a fork that needs approval | Read the message on the run page |

## Done when

- The workflow runs, and no step receives more secrets than it needs.

**Related:** [CI today](../06-pipelines/ci-today.md), [stage: pull request](../03-stages/10-pull-request.md), [setup: credentials](../01-setup/03-credentials.md).
