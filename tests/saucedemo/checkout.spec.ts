// story: stories/saucedemo/US-004-checkout.md
import { buyer } from '../../src/apps/saucedemo/data/buyer.ts';
import { expect, test } from '../../src/apps/saucedemo/fixtures/index.ts';
import type { CheckoutInformationPage } from '../../src/apps/saucedemo/pages/checkout-information.page.ts';

/** A shown amount with its label, for example "Tax: $2.40". */
const labelled = (label: string): RegExp => new RegExp(`^${label}: \\$\\d+\\.\\d{2}$`);

async function continueWithAllDetails(details: CheckoutInformationPage): Promise<void> {
  await details.enter(buyer);
  await details.submit();
}

/** One row per missing detail: what is typed, and the refusal it must bring. */
const refusals = [
  {
    criterion: 'AC2',
    title: 'a first name is required',
    when: 'When I continue without a first name',
    typed: { lastName: buyer.lastName, postalCode: buyer.postalCode },
    message: 'First Name is required',
  },
  {
    criterion: 'AC3',
    title: 'a last name is required',
    when: 'When I continue with only a first name',
    typed: { firstName: buyer.firstName },
    message: 'Last Name is required',
  },
  {
    criterion: 'AC4',
    title: 'a postal code is required',
    when: 'When I continue with a first name and a last name only',
    typed: { firstName: buyer.firstName, lastName: buyer.lastName },
    message: 'Postal Code is required',
  },
];

// The background "I am signed in, my cart holds one product, I chose Checkout" is the
// `onCheckoutDetails` fixture, run for every test by the hook below.
test.describe('US-004 Check out an order', () => {
  test.beforeEach(async ({ onCheckoutDetails, checkoutInformationPage }) => {
    await expect(checkoutInformationPage.header.cartCount, `${onCheckoutDetails.name} is in the cart`).toHaveText('1');
  });

  test("the buyer's details are asked for", { tag: '@US-004-AC1' }, async ({ checkoutInformationPage }) => {
    await test.step('Then I can enter a first name, a last name and a postal code', async () => {
      await expect(checkoutInformationPage.firstName).toBeEditable();
      await expect(checkoutInformationPage.lastName).toBeEditable();
      await expect(checkoutInformationPage.postalCode).toBeEditable();
    });
  });

  for (const { criterion, title, when, typed, message } of refusals) {
    test(title, { tag: `@US-004-${criterion}` }, async ({ checkoutInformationPage, page }) => {
      await test.step(when, async () => {
        await checkoutInformationPage.enter(typed);
        await checkoutInformationPage.submit();
      });

      await test.step(`Then I see the error "${message}"`, async () => {
        await expect(checkoutInformationPage.error).toBeVisible();
        await expect(checkoutInformationPage.error).toContainText(message);
      });

      await test.step('And I stay on the details step', async () => {
        await expect(checkoutInformationPage.firstName).toBeVisible();
        await expect(page).toHaveURL(new RegExp(`${checkoutInformationPage.path}$`));
      });
    });
  }

  test('the overview shows the order', { tag: '@US-004-AC5' }, async ({ onCheckoutDetails, checkoutInformationPage, checkoutOverviewPage }) => {
    await test.step('When I continue with all my details', async () => {
      await continueWithAllDetails(checkoutInformationPage);
    });

    await test.step('Then I see the overview with my product and its price', async () => {
      const row = checkoutOverviewPage.item(onCheckoutDetails.name);
      await expect(checkoutOverviewPage.title).toHaveText('Checkout: Overview');
      await expect(checkoutOverviewPage.items).toHaveCount(1);
      await expect(row.name).toBeVisible();
      await expect(row.price).toBeVisible();
      await expect(row.price).toHaveText(onCheckoutDetails.price);
    });

    await test.step('And the item total equals the price of my product', async () => {
      await expect(checkoutOverviewPage.itemTotal).toBeVisible();
      await expect(checkoutOverviewPage.itemTotal).toHaveText(`Item total: ${onCheckoutDetails.price}`);
    });

    await test.step('And I see a tax and a total', async () => {
      await expect(checkoutOverviewPage.tax).toBeVisible();
      await expect(checkoutOverviewPage.tax).toHaveText(labelled('Tax'));
      await expect(checkoutOverviewPage.total).toBeVisible();
      await expect(checkoutOverviewPage.total).toHaveText(labelled('Total'));
    });
  });

  test('the amounts add up', { tag: '@US-004-AC6' }, async ({ onCheckoutDetails, checkoutInformationPage, checkoutOverviewPage }) => {
    await test.step('When I continue with all my details', async () => {
      await continueWithAllDetails(checkoutInformationPage);
    });

    await test.step('Then the total equals the item total plus the tax', async () => {
      await expect(checkoutOverviewPage.item(onCheckoutDetails.name).name).toBeVisible();
      await expect(checkoutOverviewPage.itemTotal).toHaveText(labelled('Item total'));
      await expect(checkoutOverviewPage.tax).toHaveText(labelled('Tax'));
      await expect(checkoutOverviewPage.total).toBeVisible();
      await expect(checkoutOverviewPage.total).toHaveText(labelled('Total'));
      const { itemTotal, tax, total } = await checkoutOverviewPage.amounts();
      expect(total).toBeCloseTo(itemTotal + tax, 2);
    });
  });

  test(
    'place the order',
    { tag: '@US-004-AC7' },
    async ({ onCheckoutDetails, checkoutInformationPage, checkoutOverviewPage, checkoutCompletePage, cartPage }) => {
      await test.step('Given I continued with all my details', async () => {
        await continueWithAllDetails(checkoutInformationPage);
        await expect(checkoutOverviewPage.item(onCheckoutDetails.name).name).toBeVisible();
      });

      await test.step('When I choose Finish', async () => {
        await checkoutOverviewPage.finish();
      });

      await test.step('Then I see "Thank you for your order!"', async () => {
        await expect(checkoutCompletePage.confirmation).toBeVisible();
        await expect(checkoutCompletePage.confirmation).toHaveText('Thank you for your order!');
      });

      await test.step('And the cart shows no count', async () => {
        await expect(checkoutCompletePage.header.cartLink).toBeVisible();
        await expect(checkoutCompletePage.header.cartCount).toBeHidden();
        // The criterion says the cart is emptied, so look inside it too.
        await checkoutCompletePage.header.openCart();
        await expect(cartPage.title).toHaveText('Your Cart');
        await expect(cartPage.items).toHaveCount(0);
      });
    },
  );

  test('cancel keeps the cart', { tag: '@US-004-AC8' }, async ({ onCheckoutDetails, checkoutInformationPage, cartPage, page }) => {
    await test.step('When I choose Cancel', async () => {
      await checkoutInformationPage.cancel();
    });

    await test.step('Then I see the cart with my product', async () => {
      await expect(page).toHaveURL(new RegExp(`${cartPage.path}$`));
      await expect(cartPage.title).toHaveText('Your Cart');
      await expect(cartPage.items).toHaveCount(1);
      await expect(cartPage.item(onCheckoutDetails.name).name).toBeVisible();
    });
  });
});
