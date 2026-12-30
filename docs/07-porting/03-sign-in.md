# Get sign-in working and save the session

> **Status:** `Working` skeleton (it type-checks and lints). A successful sign-in was not run while writing.
> **Audience:** QE and Developer
> **Time:** about 30 minutes (estimate, not measured)

```mermaid
sequenceDiagram
  participant S as "setup project (auth.setup.ts)"
  participant F as "signInPage fixture"
  participant A as Application
  participant D as "playwright/.auth"
  participant T as "chromium project"
  S->>F: signIn(username, password)
  F->>A: fill the form (fillSecret for the password)
  S->>A: assert that the user is signed in
  S->>D: save storageState
  T->>D: load the session
```

**In short:** the locators and the sign-in action live in one page object, `SignInPage`, given to tests by a fixture. `auth.setup.ts` uses it once per user and saves the session ([why](../04-best-practices/sign-in.md)).

## Purpose

Tests start signed in. The password is typed in one place only, and that step is reusable.

## Prerequisites

- The app pack exists ([Create the app pack](02-create-the-app-pack.md)).
- A person has put the values in `~/.config/automan/.env` ([Credentials](../01-setup/03-credentials.md)).

## Steps

Steps 1 to 3 are edits. They were not run while writing.

1. In `src/apps/scratch-shop/pages/sign-in.page.ts`, replace the guessed path and locators (`Username`, `Password`, `Sign in`) with what the application shows. Keep `fillSecret` for the password.
2. In `app.profile.ts`, set `signedInPath`. Ask or measure how long a session lasts. If it can expire within a working day, set `sessionMaxAgeMinutes` a little below that (the practice app: 10 minutes, set to 8).
3. In `tests/scratch-shop/auth.setup.ts`, replace the check marked `TODO` with something only a signed-in user sees. Then add `SignInPage` to `pages/index.ts`, with the states where its elements exist, so the locator checks cover it.
4. Check the types.

   ```bash
   npm run typecheck
   ```

   **Expected:** no error lines.

5. Sign in and save the session.

   ```bash
   npx playwright test --project=setup --reporter=line
   ```

   **Expected:** one `passed` test per user, and a file `playwright/.auth/scratch-shop-standard.json`. (Not run while writing.)

## Check

```bash
npm run doctor
```

**Expected:** `Saved session` is `[ok  ]`. (Not run with a session while writing.)

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| `Missing environment variable(s) SCRATCH_SHOP_USERNAME, SCRATCH_SHOP_PASSWORD for user "standard". Create ~/.config/automan/.env from .env.example (see docs/01-setup).` (observed) | No credentials | A person adds them |
| The test times out while filling a field | The locators are still the guesses | Fix `sign-in.page.ts` |
| Sign-in passes, later tests are signed out | The application keeps its session in `sessionStorage`, which `storageState` does not save | Record it as a blocker in the [readiness report](06-readiness-report.md) |
| Explorer or healer lands on the sign-in page later in the day | The session expired | Set `sessionMaxAgeMinutes` |
| Sign-in goes to another company's host | Third-party sign-in, blocked by the host guard | Do not add it without approval. Record it as a blocker |
| A code or CAPTCHA is asked | A second factor or bot check | Ask for a test account without it. Never bypass it |

Do not share reports from signed-in runs: see [this risk](../04-best-practices/sign-in.md#known-risk-the-password-can-reach-the-report).

## Done when

- The setup project passes and the session file exists.
- The check after sign-in fails when the user is not signed in.
