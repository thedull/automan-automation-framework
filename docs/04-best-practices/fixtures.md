# Fixtures: ask for what you need by name

> **Status:** `Working`
> **Audience:** Developer, Agent
> **Time:** about 8 minutes

```mermaid
flowchart LR
  PW["Playwright test: page, context"] --> Core["src/core/fixtures/base.ts: profile, hostGuard"]
  Core --> AppF["src/apps/saucedemo/fixtures: loginPage"]
  AppF --> Spec["test file"]
  Cfg["playwright.config.ts"] -->|"sets profile"| Core
```

**In short:** a fixture prepares something for a test and cleans it up. The shell defines general fixtures, the app extends them, and tests import from the app.

## Why fixtures instead of repeating `beforeEach`

| | `beforeEach` | Fixture |
|---|---|---|
| Reuse | Copied into each file | Written once |
| Cost | Runs for every test in the group | Built only for tests that ask (except auto fixtures) |
| Cleanup | A separate `afterEach` | Same function, after `use` |
| Reading | Hidden shared variables | The test's arguments show what it needs |

A short `beforeEach` that only opens the start page is fine, as in `login.public.spec.ts`.

## How they compose here

- `src/core/fixtures/base.ts` extends Playwright's `test` with:
  - `profile`, an **option fixture**. `playwright.config.ts` gives it the active app's profile in `use`.
  - `hostGuard`, an **auto fixture** (`auto: true`). It runs for every test without being asked, and blocks hosts not in `allowedHosts`.
  - `faultInjection`, an auto fixture. When `FAULT` names a defect from the app's `faults.ts`, it switches that defect on.
  - `signedInAs`, a fixture that opens a page already signed in as another user type, from the saved session: `const page = await signedInAs('problem')`. Built, not verified: it needs credentials.
- `src/apps/saucedemo/fixtures/index.ts` extends that `test` with `loginPage`.
- Specs import `test` and `expect` from the app's fixtures only. Lint: `no-restricted-imports`.
- The shell never imports app packs. Lint: `no-restricted-imports` for `src/core`.

Combining several fixture files with `mergeTests` is `Planned`; today each layer uses `extend`.

## Good: adding a page object fixture (illustration)

```ts
import { test as base } from '../../../core/fixtures/base.ts';
import { LoginPage } from '../pages/login.page.ts';

interface AppFixtures {
  loginPage: LoginPage;
  onLoginPage: LoginPage;
}

export const test = base.extend<AppFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  onLoginPage: async ({ loginPage }, use) => {
    await loginPage.goto();
    await use(loginPage);
  },
});

export { expect } from '../../../core/fixtures/base.ts';
```

## Bad

```ts
import { test } from '@playwright/test'; // lint: import from the app's fixtures
import { LoginPage } from '../../src/apps/saucedemo/pages/login.page.ts';

let loginPage: LoginPage;

test.beforeEach(async ({ page }) => {
  loginPage = new LoginPage(page); // repeated in every file, and no host guard
});
```

Why bad: importing Playwright's `test` directly skips the shell's fixtures, so nothing blocks other hosts.

**Related:** [stage: page objects and tests](../03-stages/05-page-objects-and-tests.md), [lesson: read a test](../02-onboarding/02-read-a-test.md).
