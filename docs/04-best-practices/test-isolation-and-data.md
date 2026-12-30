# Test isolation and data: every test works alone

> **Status:** `Working` (state fixtures and a test data file exist; data reset on a server is `Planned`)
> **Audience:** Developer, Agent, QE
> **Time:** about 5 minutes

```mermaid
flowchart LR
  A["Fresh browser context"] --> B["Arrange: own data and start page"] --> C["Act"] --> D["Assert"]
```

**In short:** tests run in parallel (`fullyParallel: true`) and in any order. No test may depend on another.

## Rules

1. Each test creates or selects its own starting state, for example with a [state fixture](fixtures.md) such as `cartWithOneProduct`. Put made-up data in one file, such as `src/apps/saucedemo/data/buyer.ts`. (review only)
2. Never rely on the order of tests. (review only)
3. No shared variables that one test writes and another reads. (review only)
4. No `test.only` or `test.skip` left in. Lint: `playwright/no-focused-test`, `playwright/no-skipped-test`. CI also refuses `test.only` (`forbidOnly`).
5. The saved session is shared by tests of one user. Do not sign out, or change account data, in a test that others depend on. (review only)
6. No secrets or real personal data in test data. (review only)
7. Do not depend on other web sites. The host guard blocks them and attaches the list as `blocked-hosts` to the report.

Playwright gives each test a new browser context, so cookies and local storage do not leak between tests. Data stored on a server does: on a real business app, plan how tests create and clean up their data.

## Good

```ts
import { expect, test } from '../../src/apps/saucedemo/fixtures/index.ts';

test('a signed-out visitor cannot open the catalogue', { tag: '@US-001-AC5' }, async ({ loginPage, page, profile }) => {
  await page.goto(profile.signedInPath);
  await expect(loginPage.error).toContainText('when you are logged in');
});
```

## Bad

```ts
let orderNumber = '';

test('creates an order', async () => {
  orderNumber = await createOrder(); // illustration
});

test('shows the order', async () => {
  await openOrder(orderNumber); // fails alone, in parallel, or after a retry
});
```

**Related:** [stage: page objects and tests](../03-stages/05-page-objects-and-tests.md), [runbook: flaky test](../05-runbooks/flaky-test.md).
