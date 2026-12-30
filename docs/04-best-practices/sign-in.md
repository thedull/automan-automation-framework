# Sign-in: once per user, then reuse the session

> **Status:** `Working`. Run with the practice credentials; the signed-in tests of the practice app start from the saved session.
> **Audience:** Developer, Agent, QE
> **Time:** about 7 minutes

```mermaid
sequenceDiagram
  participant S as setup project (auth.setup.ts)
  participant E as env file or CI secrets
  participant A as Application
  participant F as playwright/.auth
  participant T as chromium project
  S->>E: read credentials
  S->>A: sign in (trace and screenshots off)
  S->>F: save storage state per user
  T->>F: load the default user's session
  T->>A: start already signed in
```

**In short:** a setup project signs in once for each user type and saves the session. Other projects start signed in, so tests are faster and the password is typed in one place only.

## Rules

1. Sign in only in `auth.setup.ts`, except in tests about sign-in itself (see "Tests that must type credentials").
2. Read credentials with `credentialsFor(profile, userKey)`. Never write values in code or logs.
3. Keep `trace: 'off'` and `screenshot: 'off'` for the `setup` project (`playwright.config.ts`). A trace records typed text and network data.
4. Session files are as sensitive as passwords. `playwright/.auth/` is ignored by git; keep it that way.
5. Test names ending in `.public.spec.ts` run without sign-in, in the `public` project.
6. The `chromium` project loads the session of `defaultUser` (`standard`).

Sessions are saved for `standard`, `problem`, `error`, `visual` and `performanceGlitch`. `lockedOut` has `canSignIn: false` and is not saved. `auth.setup.ts` takes this list from the profile, so a new user type needs no change there.

## Tests that must type credentials

Two criteria are about signing in itself (a valid account, a locked-out account). Those tests are in [`login.spec.ts`](../../tests/saucedemo/login.spec.ts). They run in the signed-in project but start signed out, with tracing and screenshots off:

```ts
// No trace or screenshot while a password is on the page, as in auth.setup.ts.
test.use({ storageState: { cookies: [], origins: [] }, trace: 'off', screenshot: 'off' });
```

Use the same line in any new test that types a password. The file name has no `.public`, so these tests need the credentials file.

## Sessions expire

The practice app's session cookie lasts 10 minutes. The profile says `sessionMaxAgeMinutes: 8`. A test run signs in first through the setup project. Tools that reuse the saved file (explorer, drift check, healer) sign in again when the file is older than that. See [expired session](../05-runbooks/expired-or-missing-session.md).

## Known risk: the password can reach the report

With `locator.fill`, the typed value appears in the report step list (`Fill "..."`), even when the test passes. The repository reduces this risk in three ways:

1. Type every secret with `fillSecret` from `src/core/pages/secret-input.ts`. The report shows the step as `Evaluate`, without the value. `LoginPage.signIn` does this.
2. `LoginPage.signIn` empties the password field after the click. When a test fails, Playwright saves a snapshot of the page, field values included. If the click itself fails, the field is not emptied.
3. Scan reports, traces and results for password values. CI does this before it uploads the report. On a hit, the folders are deleted and the run fails.

   ```bash
   npm run scan:artifacts
   ```

   **Expected** without password variables: `Artifact scan: no password variables are set, so nothing can have leaked.`

The risk is not gone. User names are typed with `fill`, and the scan does not search for them ([known issues](../lessons/known-issues.md)). Traces still record the values passed to a step, and a snapshot of a failed page can include a field value. The practice app also prints its shared password on the sign-in page, so a failed test on that page puts it in the error file and the scan deletes the report folders ([known issues](../lessons/known-issues.md)). Scan before you share files from a signed-in run, and use only practice credentials. Background: [decision 0007](../decisions/0007-sign-in-by-setup-project.md).

## Good

```ts
import { credentialsFor } from '../../src/core/config/env.ts';
import { expect, test as setup } from '../../src/apps/saucedemo/fixtures/index.ts';

setup('sign in as standard', async ({ loginPage, page, profile }) => {
  const { username, password } = credentialsFor(profile, 'standard');
  await loginPage.goto();
  await loginPage.signIn(username, password);
  await expect(page).toHaveURL(new RegExp(`${profile.signedInPath}$`));
});
```

The real file also saves the session with `storageState`.

## Bad

```ts
test('shows the catalogue', async ({ loginPage }) => {
  await loginPage.goto();
  await loginPage.signIn('some-user', 'a-password-in-code'); // secret in git, and slow
});
```

**Related:** [setup: credentials](../01-setup/03-credentials.md), [porting: sign-in](../07-porting/03-sign-in.md), [runbook: session](../05-runbooks/expired-or-missing-session.md), [runbook: secret found](../05-runbooks/secret-found-in-artifacts.md).
