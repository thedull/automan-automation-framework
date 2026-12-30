# Expired or missing session: sign in again

> **Status:** `Working` code; a sign-in with real credentials was not run while writing.
> **Audience:** QE | Agent
> **Time:** not measured yet

```mermaid
flowchart LR
  A["Signed-in part skipped or back on the sign-in page"] --> B{"Credentials file present?"}
  B -- "no" --> C["A person creates it"]
  B -- "yes" --> D["Run the setup project"]
  C --> D --> E["Session saved in playwright/.auth"]
```

**In short:** a **saved session** is a file with the browser's sign-in state. Treat it like a password. An agent never types credentials; a person creates the credentials file.

## Purpose

Restore signed-in testing.

## Prerequisites

- Permission to use the test accounts.

## Steps

1. Check what is missing.

   ```bash
   npm run doctor
   ```

   **Expected** with nothing set up:

   ```text
   [todo] Credentials file: <home>/.config/automan/.env not found
   [todo] Saved session: playwright/.auth/saucedemo-standard.json
   Ready for public tests. 8 item(s) still needed for signed-in tests.
   ```

2. If the file is missing, a person creates it, see [credentials](../01-setup/03-credentials.md). Do not paste values into a chat.
3. Sign in again. This replaces old session files.

   ```bash
   npx playwright test --project=setup
   ```

   **Expected:** one passing sign-in test per user type that can sign in (not run while writing).

## Check

`npm run doctor` shows `[ok  ] Saved session`. It checks that the file exists, not that it is still valid.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| `Missing environment variable(s) ... Create ~/.config/automan/.env from .env.example` | No credentials | Step 2 |
| Gates say `public tests only: no saved session` | No session file | Step 3 |
| `no saved session for user "..." (run the tests once to sign in)` | Explorer or healer needs it | Step 3 |
| Drift or locator failures only on signed-in states | The session expired: the explorer and healer do not sign in by themselves | Step 3, then run them again |
| `expect(page).toHaveURL` fails in `auth.setup.ts` | Sign-in was refused | A person checks the values, by name and length only |

## Done when

- Signed-in tools run without the messages above.

In CI, the `Quality gates` job signs in when the `TEST_ENV` secret is complete. Without it the job has no session and covers public tests only. See [CI today](../06-pipelines/ci-today.md).

**Related:** [sign-in](../04-best-practices/sign-in.md), [setup: credentials](../01-setup/03-credentials.md), [porting: sign-in](../07-porting/03-sign-in.md).
