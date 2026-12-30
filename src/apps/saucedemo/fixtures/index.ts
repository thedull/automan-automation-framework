import { test as base } from '../../../core/fixtures/base.ts';
import { CartPage } from '../pages/cart.page.ts';
import { CheckoutCompletePage } from '../pages/checkout-complete.page.ts';
import { CheckoutInformationPage } from '../pages/checkout-information.page.ts';
import { CheckoutOverviewPage } from '../pages/checkout-overview.page.ts';
import { InventoryPage } from '../pages/inventory.page.ts';
import { ItemDetailPage } from '../pages/item-detail.page.ts';
import { LoginPage } from '../pages/login.page.ts';
import type { Product } from '../pages/product.ts';

interface AppFixtures {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  itemDetailPage: ItemDetailPage;
  cartPage: CartPage;
  checkoutInformationPage: CheckoutInformationPage;
  checkoutOverviewPage: CheckoutOverviewPage;
  checkoutCompletePage: CheckoutCompletePage;
  /** State: on the catalogue, with its first product added to the cart. Gives that product. */
  cartWithOneProduct: Product;
  /** State: on the checkout details step with one product in the cart. Gives that product. */
  onCheckoutDetails: Product;
}

/** The test object for this app. Specs import `test` and `expect` from here only. */
export const test = base.extend<AppFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  itemDetailPage: async ({ page }, use) => {
    await use(new ItemDetailPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutInformationPage: async ({ page }, use) => {
    await use(new CheckoutInformationPage(page));
  },
  checkoutOverviewPage: async ({ page }, use) => {
    await use(new CheckoutOverviewPage(page));
  },
  checkoutCompletePage: async ({ page }, use) => {
    await use(new CheckoutCompletePage(page));
  },
  cartWithOneProduct: async ({ inventoryPage }, use) => {
    const product = await base.step('Given I added a product to the cart', async () => {
      await inventoryPage.goto();
      const first = await inventoryPage.productAt(0);
      await inventoryPage.item(first.name).addToCart();
      return first;
    });
    await use(product);
  },
  onCheckoutDetails: async ({ cartWithOneProduct, inventoryPage, cartPage }, use) => {
    await base.step('And I chose Checkout in the cart', async () => {
      await inventoryPage.header.openCart();
      await cartPage.checkout();
    });
    await use(cartWithOneProduct);
  },
});

export { expect } from '../../../core/fixtures/base.ts';
