// story: stories/saucedemo/US-002-browse-catalogue.md
import { expect, test } from '../../src/apps/saucedemo/fixtures/index.ts';
import type { InventoryPage } from '../../src/apps/saucedemo/pages/inventory.page.ts';

const byName = (a: string, b: string): number => a.localeCompare(b);
const byAmount = (a: number, b: number): number => a - b;

/** The names on the catalogue, once it has products. Enough of them for an order to mean something. */
async function shownNames(inventoryPage: InventoryPage): Promise<string[]> {
  await expect(inventoryPage.items).not.toHaveCount(0);
  const names = await inventoryPage.productNames();
  expect(names.length).toBeGreaterThan(1);
  return names;
}

async function shownPrices(inventoryPage: InventoryPage): Promise<number[]> {
  await expect(inventoryPage.items).not.toHaveCount(0);
  const prices = await inventoryPage.productPrices();
  expect(new Set(prices).size).toBeGreaterThan(1);
  return prices;
}

test.describe('US-002 Browse and sort the catalogue', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await test.step('Given I am signed in', async () => {
      await inventoryPage.goto();
    });

    await test.step('And I am on the catalogue', async () => {
      await expect(inventoryPage.title).toHaveText('Products');
    });
  });

  test('every product can be bought', { tag: '@US-002-AC1' }, async ({ inventoryPage }) => {
    await test.step('Then every product shows a name, a price and an Add to cart button', async () => {
      const names = await shownNames(inventoryPage);
      await expect(inventoryPage.items).toHaveCount(names.length);
      for (const name of names) {
        const product = inventoryPage.item(name);
        await expect(product.name).toBeVisible();
        await expect(product.name).not.toBeEmpty();
        await expect(product.price).toBeVisible();
        await expect(product.price).toHaveText(/^\$\d+\.\d{2}$/);
        await expect(product.addButton).toBeVisible();
        await expect(product.addButton).toBeEnabled();
      }
    });
  });

  test('products start in name order', { tag: '@US-002-AC2' }, async ({ inventoryPage }) => {
    await test.step('Then the selected order is "Name (A to Z)"', async () => {
      await expect(inventoryPage.selectedOrder).toHaveText('Name (A to Z)');
    });

    await test.step('And the products are ordered by name from A to Z', async () => {
      const expected = (await shownNames(inventoryPage)).sort(byName);
      await expect(inventoryPage.names).toHaveText(expected);
    });
  });

  test('order by name, Z to A', { tag: '@US-002-AC3' }, async ({ inventoryPage }) => {
    const expected = (await shownNames(inventoryPage)).sort(byName).reverse();

    await test.step('When I choose the order "Name (Z to A)"', async () => {
      await inventoryPage.sortBy('Name (Z to A)');
    });

    await test.step('Then the products are ordered by name from Z to A', async () => {
      await expect(inventoryPage.names).toHaveText(expected);
    });
  });

  test('order by price, low to high', { tag: '@US-002-AC4' }, async ({ inventoryPage }) => {
    const expected = (await shownPrices(inventoryPage)).sort(byAmount);

    await test.step('When I choose the order "Price (low to high)"', async () => {
      await inventoryPage.sortBy('Price (low to high)');
    });

    await test.step('Then the products are ordered from the cheapest to the most expensive', async () => {
      await expect.poll(() => inventoryPage.productPrices()).toEqual(expected);
    });
  });

  test('order by price, high to low', { tag: '@US-002-AC5' }, async ({ inventoryPage }) => {
    const expected = (await shownPrices(inventoryPage)).sort(byAmount).reverse();

    await test.step('When I choose the order "Price (high to low)"', async () => {
      await inventoryPage.sortBy('Price (high to low)');
    });

    await test.step('Then the products are ordered from the most expensive to the cheapest', async () => {
      await expect.poll(() => inventoryPage.productPrices()).toEqual(expected);
    });
  });

  test('open a product and come back', { tag: '@US-002-AC6' }, async ({ inventoryPage, itemDetailPage, page }) => {
    const product = await inventoryPage.productAt(0);

    await test.step('When I choose the name of the first product', async () => {
      await inventoryPage.item(product.name).open();
    });

    await test.step('Then I see its detail page with the same name and price', async () => {
      await expect(itemDetailPage.backButton).toBeVisible();
      await expect(itemDetailPage.name).toBeVisible();
      await expect(itemDetailPage.name).toHaveText(product.name);
      await expect(itemDetailPage.price).toBeVisible();
      await expect(itemDetailPage.price).toHaveText(product.price);
    });

    await test.step('When I choose "Back to products"', async () => {
      await itemDetailPage.backToProducts();
    });

    await test.step('Then I see the catalogue', async () => {
      await expect(page).toHaveURL(new RegExp(`${inventoryPage.path}$`));
      await expect(inventoryPage.title).toHaveText('Products');
      await expect(inventoryPage.item(product.name).name).toBeVisible();
    });
  });
});
