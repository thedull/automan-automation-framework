# Page objects: locators and actions, nothing else

> **Status:** `Working`
> **Audience:** Developer, Agent
> **Time:** about 7 minutes

```mermaid
flowchart LR
  B["BasePage (shell): goto, url"] --> L["LoginPage (app pack)"]
  B --> PL["ProductListPage (app pack)"] --> P["InventoryPage, CartPage, CheckoutOverviewPage"]
  C["BaseComponent (shell): root locator"] --> H["HeaderComponent, ProductRow"]
  P -->|"contain"| H
  T["Test"] -->|"calls actions, checks locators"| L
  T --> P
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

Register each new page object in `pages/index.ts`, so the healer checks its locators. Type passwords with `fillSecret` from `src/core/pages/secret-input.ts`, never with `fill`.

## What the practice app has

| File (under `src/apps/saucedemo/`) | What it is |
|---|---|
| `pages/` | Seven pages: login, inventory (the catalogue), item detail, cart, checkout information, checkout overview, checkout complete |
| `pages/product-list.page.ts` | Shared base for the three pages that show product rows |
| `components/header.component.ts` | The menu button, Logout, the cart link and count on every signed-in page |
| `components/product-row.component.ts` | One product in a list |
| `data/buyer.ts` | An invented buyer for checkout |

## Good

A component from the app. One file describes a product row, and the catalogue, the cart and the order overview all use it:

```ts
export class ProductRow extends BaseComponent {
  // ... name, price, quantity, removeButton are declared the same way
  constructor(root: Locator) {
    super(root);
    this.name = root.getByTestId('inventory-item-name');
    this.addButton = root.getByRole('button', { name: 'Add to cart' });
  }

  async addToCart(): Promise<void> {
    await this.addButton.click();
  }
}
```

(shortened; see [`product-row.component.ts`](../../src/apps/saucedemo/components/product-row.component.ts))

The page gives out a row by product name, so a test never counts rows or writes a locator:

```ts
/** The row of the product with exactly this name. */
item(name: string): ProductRow {
  return new ProductRow(this.items.filter({ has: this.page.getByTestId('inventory-item-name').getByText(name, { exact: true }) }));
}
```

**Healing limit.** The healer checks locators but rewrites only lines of the form `this.name = page...;` in the file listed in the registry. It does not rewrite locators scoped to a component root (`this.root...`, `root...`) or lines in a shared base class such as `ProductListPage`. Locators built by a method, such as `item(name)`, and locators that match several elements have no fingerprint, so they are not checked at all ([known issues](../lessons/known-issues.md)).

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
