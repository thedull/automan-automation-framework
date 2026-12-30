# Assertions and waiting: let the assertion wait

> **Status:** `Working`
> **Audience:** Developer, Agent, QE
> **Time:** about 6 minutes

```mermaid
sequenceDiagram
  participant T as Test
  participant P as Page
  T->>P: expect(locator).toBeVisible()
  loop until true or timeout (5 seconds)
    P-->>T: not yet
  end
  P-->>T: visible, test continues
```

**In short:** web-first assertions wait by themselves. You almost never need to wait by hand. The timeout for `expect` is 5 seconds and for a test 30 seconds (`playwright.config.ts`).

## Rules

1. Assert with `await expect(locator)...` or `await expect(page)...`. Lint: `playwright/prefer-web-first-assertions`.
2. No fixed waits. Lint: `playwright/no-wait-for-timeout`.
3. Do not wait for "network idle". Lint: `playwright/no-networkidle`.
4. Never forget `await`. Lint: `@typescript-eslint/no-floating-promises`.
5. Every test asserts something. Lint: `playwright/expect-expect`.
6. Do not use `if` to decide what to check. Lint warns: `playwright/no-conditional-in-test`.
7. Assert the result the user sees, not only that a click happened. (review only)

## Good

```ts
import { expect, test } from '../../src/apps/saucedemo/fixtures/index.ts';

test('refuses an empty sign-in form', async ({ loginPage, page }) => {
  await loginPage.goto();
  await loginPage.submit();
  await expect(loginPage.error).toContainText('Username is required');
  await expect(page).toHaveURL(/\/$/);
});
```

## Bad

```ts
await loginPage.submit();
await page.waitForTimeout(3000); // too slow on a fast day, too short on a slow day
expect(await loginPage.error.isVisible()).toBe(true); // checks once, does not wait
```

```ts
// Passes when the message is missing: the check is silently skipped.
if (await loginPage.error.isVisible()) {
  await expect(loginPage.error).toContainText('Username is required');
}
```

If a test needs longer, give that one assertion a longer timeout and write why.

**Related:** [stage: page objects and tests](../03-stages/05-page-objects-and-tests.md), [lesson: read a test](../02-onboarding/02-read-a-test.md), [runbook: flaky test](../05-runbooks/flaky-test.md).
