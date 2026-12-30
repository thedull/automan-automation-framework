// story: stories/saucedemo/US-003-cart.md
import { expect, test } from '../../src/apps/saucedemo/fixtures/index.ts';

test.describe('US-003 Collect products in the cart', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await test.step('Given I am signed in', async () => {
      await inventoryPage.goto();
    });

    await test.step('And my cart is empty', async () => {
      await expect(inventoryPage.header.cartLink).toHaveAccessibleName('Cart, empty');
      await expect(inventoryPage.header.cartCount).toBeHidden();
    });

    await test.step('And I am on the catalogue', async () => {
      await expect(inventoryPage.title).toHaveText('Products');
    });
  });

  test('add a product', { tag: '@US-003-AC1' }, async ({ inventoryPage }) => {
    const product = await inventoryPage.productAt(0);

    await test.step('When I add a product to the cart', async () => {
      await inventoryPage.item(product.name).addToCart();
    });

    await test.step('Then the cart shows a count of 1', async () => {
      await expect(inventoryPage.header.cartCount).toHaveText('1');
    });

    await test.step('And that product offers Remove instead of Add to cart', async () => {
      await expect(inventoryPage.item(product.name).removeButton).toBeVisible();
      await expect(inventoryPage.item(product.name).addButton).toBeHidden();
    });
  });

  test('the cart lists what I added', { tag: '@US-003-AC2' }, async ({ cartWithOneProduct, cartPage, page }) => {
    await test.step('When I open the cart', async () => {
      await cartPage.header.openCart();
    });

    await test.step('Then I see that product with its name, its price and a quantity of 1', async () => {
      await expect(page).toHaveURL(new RegExp(`${cartPage.path}$`));
      await expect(cartPage.title).toHaveText('Your Cart');
      await expect(cartPage.items).toHaveCount(1);
      const line = cartPage.item(cartWithOneProduct.name);
      await expect(line.name).toHaveText(cartWithOneProduct.name);
      await expect(line.price).toHaveText(cartWithOneProduct.price);
      await expect(line.quantity).toHaveText('1');
    });
  });

  test('remove a product in the cart', { tag: '@US-003-AC3' }, async ({ cartWithOneProduct, cartPage }) => {
    await test.step('And I opened the cart', async () => {
      await cartPage.header.openCart();
      await expect(cartPage.title).toHaveText('Your Cart');
      await expect(cartPage.item(cartWithOneProduct.name).name).toBeVisible();
    });

    await test.step('When I remove the product', async () => {
      await cartPage.item(cartWithOneProduct.name).remove();
    });

    await test.step('Then the cart lists no products', async () => {
      await expect(cartPage.title).toHaveText('Your Cart');
      await expect(cartPage.items).toHaveCount(0);
    });

    await test.step('And the cart shows no count', async () => {
      await expect(cartPage.header.cartLink).toHaveAccessibleName('Cart, empty');
      await expect(cartPage.header.cartCount).toBeHidden();
    });
  });

  test('remove a product in the catalogue', { tag: '@US-003-AC4' }, async ({ cartWithOneProduct, inventoryPage }) => {
    const product = inventoryPage.item(cartWithOneProduct.name);

    await test.step('When I remove that product in the catalogue', async () => {
      await expect(inventoryPage.header.cartCount).toHaveText('1');
      await product.remove();
    });

    await test.step('Then that product offers Add to cart again', async () => {
      await expect(product.addButton).toBeVisible();
      await expect(product.removeButton).toBeHidden();
    });

    await test.step('And the cart shows no count', async () => {
      await expect(inventoryPage.header.cartLink).toHaveAccessibleName('Cart, empty');
      await expect(inventoryPage.header.cartCount).toBeHidden();
    });
  });

  test(
    'continue shopping keeps the cart',
    { tag: '@US-003-AC5' },
    async ({ cartWithOneProduct, inventoryPage, cartPage, page }) => {
      await test.step('And I opened the cart', async () => {
        await inventoryPage.header.openCart();
        await expect(cartPage.title).toHaveText('Your Cart');
        await expect(cartPage.item(cartWithOneProduct.name).name).toBeVisible();
      });

      await test.step('When I choose "Continue Shopping"', async () => {
        await cartPage.continueShopping();
      });

      await test.step('Then I see the catalogue', async () => {
        await expect(page).toHaveURL(new RegExp(`${inventoryPage.path}$`));
        await expect(inventoryPage.title).toHaveText('Products');
      });

      await test.step('And the cart shows a count of 1', async () => {
        await expect(inventoryPage.header.cartCount).toHaveText('1');
        await expect(inventoryPage.item(cartWithOneProduct.name).removeButton).toBeVisible();
        // Reopen the cart to prove the product is still in it.
        await inventoryPage.header.openCart();
        await expect(cartPage.title).toHaveText('Your Cart');
        await expect(cartPage.items).toHaveCount(1);
        await expect(cartPage.item(cartWithOneProduct.name).name).toHaveText(cartWithOneProduct.name);
      });
    },
  );

  test('add two products', { tag: '@US-003-AC6' }, async ({ inventoryPage, cartPage, page }) => {
    const first = await inventoryPage.productAt(0);
    const second = await inventoryPage.productAt(1);

    await test.step('When I add two products to the cart', async () => {
      await inventoryPage.item(first.name).addToCart();
      await inventoryPage.item(second.name).addToCart();
      await expect(inventoryPage.item(first.name).removeButton).toBeVisible();
      await expect(inventoryPage.item(second.name).removeButton).toBeVisible();
    });

    await test.step('Then the cart shows a count of 2', async () => {
      await expect(inventoryPage.header.cartCount).toHaveText('2');
    });

    await test.step('When I open the cart', async () => {
      await inventoryPage.header.openCart();
    });

    await test.step('Then I see both products', async () => {
      await expect(page).toHaveURL(new RegExp(`${cartPage.path}$`));
      await expect(cartPage.title).toHaveText('Your Cart');
      await expect(cartPage.items).toHaveCount(2);
      await expect(cartPage.item(first.name).name).toBeVisible();
      await expect(cartPage.item(second.name).name).toBeVisible();
    });
  });
});
