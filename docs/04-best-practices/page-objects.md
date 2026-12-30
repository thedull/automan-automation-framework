# Page objects: locators and actions, nothing else

> **Status:** `Working`
> **Audience:** Developer, Agent
> **Time:** about 7 minutes

```mermaid
flowchart LR
  B["BasePage (shell): goto, url"] --> L["LoginPage (app pack)"]
  C["BaseComponent (shell): root locator"] --> H["a reusable part, for example a header"]
  T["Test"] -->|"calls actions, checks locators"| L
```

**In short:** a page object describes one page. It offers locators to check and actions to perform. The test decides what is correct.

## Rules

1. Extend `BasePage` from `src/core/pages/base.page.ts` and give it a `path`.
2. Declare locators as `readonly` fields, built in the constructor.
3. Name actions for what the user does (`signIn`), not how (`clickButtonAndWait`).
4. No assertions. Lint rule: `no-restricted-syntax` ("Assertions belong in tests, not page objects").
5. No fixed waits. Lint rule: `no-restricted-syntax` ("No fixed waits").
6. For a part that appears on several pages, extend `BaseComponent` and search inside `this.root`.
7. Add an abstraction only at its second use. (review only)

The only real page object today is `LoginPage` (`src/apps/saucedemo/pages/login.page.ts`). Register each new page object in `pages/index.ts`, so the healer checks its locators. Type passwords with `fillSecret` from `src/core/pages/secret-input.ts`, never with `fill`. A `components/` folder does not exist yet; create it under the app pack when needed, so lint covers it.

## Good

A component (illustration):

```ts
import type { Locator } from '@playwright/test';
import { BaseComponent } from '../../../core/pages/base.page.ts';

export class ProductCard extends BaseComponent {
  readonly name: Locator;
  readonly addButton: Locator;

  constructor(root: Locator) {
    super(root);
    this.name = root.getByRole('heading');
    this.addButton = root.getByRole('button', { name: 'Add to cart' });
  }

  async addToCart(): Promise<void> {
    await this.addButton.click();
  }
}
```

## Bad

```ts
export class CartPage {
  constructor(private readonly page: Page) {}

  async checkout(): Promise<void> {
    await this.page.waitForTimeout(1000); // lint: No fixed waits
    await this.page.getByRole('button', { name: 'Checkout' }).click();
    await expect(this.page).toHaveURL('/checkout'); // lint: Assertions belong in tests
  }
}
```

Why bad: a test that wants to check a refused checkout cannot reuse an action that always expects success.

**Related:** [stage: page objects and tests](../03-stages/05-page-objects-and-tests.md), [lesson: read a page object](../02-onboarding/03-read-a-page-object.md), [lesson: change a page object](../02-onboarding/10-change-a-page-object-yourself.md).
