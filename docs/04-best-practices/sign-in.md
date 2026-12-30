# Sign-in: once per user, then reuse the session

> **Status:** `Working` code; not run with credentials while writing. No signed-in test uses the session yet.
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

1. Sign in only in `auth.setup.ts`, except in tests about sign-in itself.
2. Read credentials with `credentialsFor(profile, userKey)`. Never write values in code or logs.
3. Keep `trace: 'off'` and `screenshot: 'off'` for the `setup` project (`playwright.config.ts`). A trace records typed text and network data.
4. Session files are as sensitive as passwords. `playwright/.auth/` is ignored by git; keep it that way.
5. Test names ending in `.public.spec.ts` run without sign-in, in the `public` project.
6. The `chromium` project loads the session of `defaultUser` (`standard`).

Sessions are saved for `standard`, `problem`, `error`, `visual` and `performanceGlitch`. `lockedOut` has `canSignIn: false` and is not saved. The list is written in `auth.setup.ts`, so a new user type must be added there too.

## Known risk: the password can reach the report

Turning tracing off is **not enough**. Checked with Playwright 1.66.1 and a dummy value:

- The HTML report's step list shows typed text, for example `Fill "..."`. This happens even when the test passes.
- The `error-context.md` file of a failed test contains a page snapshot, including the value of a password field.

CI uploads `playwright-report` as an artifact. This confirms the open risk noted in [decision 0007](../decisions/0007-sign-in-by-setup-project.md). Until it is fixed (`Planned`):

- Use only practice credentials, such as the public demo ones.
- Do not share reports or `test-results/` from signed-in runs.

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
