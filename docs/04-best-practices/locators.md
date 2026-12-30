# Locators: find elements the way a user does

> **Status:** `Working`
> **Audience:** Developer, Agent, QE
> **Time:** about 5 minutes

```mermaid
flowchart TD
  Q{"Does the user see a role or name?"} -->|"yes"| R["getByRole, getByLabel, getByText, getByPlaceholder"]
  Q -->|"no"| T{"Is there a test id?"}
  T -->|"yes"| I["getByTestId"]
  T -->|"no"| D["Ask developers to add one. CSS only as a last resort, with a comment"]
```

**In short:** user-facing locators first, then the test id. This app's test id attribute is `data-test`, set in `app.profile.ts`.

## Rules

1. Prefer `getByRole` with a name, then `getByLabel`, `getByPlaceholder`, `getByText`. (review only)
2. Use `getByTestId` when there is no good user-facing name, such as a message area. (review only)
3. Avoid CSS and XPath. They describe how the page is built, so a redesign breaks them although the user sees no change. They also say nothing about what the element is. (review only)
4. Put locators in page objects, never in tests. Lint rule: `no-restricted-syntax` ("No locators in tests").
5. Do not force a click on a hidden or blocked element. Lint rule: `playwright/no-force-option`.

## Good

```ts
import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../../../core/pages/base.page.ts';

export class CheckoutPage extends BasePage {
  readonly path = '/checkout';
  readonly firstName: Locator;
  readonly continueButton: Locator;
  readonly error: Locator;

  constructor(page: Page) {
    super(page);
    this.firstName = page.getByRole('textbox', { name: 'First name' });
    this.continueButton = page.getByRole('button', { name: 'Continue' });
    this.error = page.getByTestId('error');
  }
}
```

## Bad

```ts
// Breaks when a class name or the order of elements changes.
this.firstName = page.locator('.checkout_info > div:nth-child(1) input');
this.continueButton = page.locator('//form/div[2]/input');
```

```ts
// In a test file: lint error "No locators in tests".
await page.getByRole('button', { name: 'Continue' }).click();
```

If a locator matches two elements, Playwright fails with a "strict mode violation". Make the locator more exact instead of adding `.first()`.

**Related:** [stage: page objects and tests](../03-stages/05-page-objects-and-tests.md), [lesson: read a page object](../02-onboarding/03-read-a-page-object.md), [runbook: broken locator](../05-runbooks/locator-broken-healing.md).
