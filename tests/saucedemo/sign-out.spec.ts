// story: stories/saucedemo/US-005-sign-out.md
import { expect, test } from '../../src/apps/saucedemo/fixtures/index.ts';

test.describe('US-005 Sign out of the shop', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await test.step('Given I am signed in', async () => {
      await inventoryPage.goto();
    });

    await test.step('And I am on the catalogue', async () => {
      await expect(inventoryPage.title).toHaveText('Products');
    });
  });

  test('the menu offers Logout', { tag: '@US-005-AC1' }, async ({ inventoryPage }) => {
    await test.step('When I open the menu', async () => {
      await inventoryPage.header.openMenu();
    });

    await test.step('Then I see Logout', async () => {
      await expect(inventoryPage.header.logoutLink).toBeVisible();
    });
  });

  test('sign out', { tag: '@US-005-AC2' }, async ({ page, inventoryPage, loginPage }) => {
    await test.step('When I open the menu', async () => {
      await inventoryPage.header.openMenu();
    });

    await test.step('And I choose Logout', async () => {
      await inventoryPage.header.signOut();
    });

    await test.step('Then I see the sign-in page', async () => {
      await expect(page).toHaveURL(/\/$/);
      await expect(loginPage.loginButton).toBeVisible();
    });

    await test.step('And the username and password fields are empty', async () => {
      await expect(loginPage.username).toBeVisible();
      await expect(loginPage.username).toHaveValue('');
      await expect(loginPage.password).toBeVisible();
      await expect(loginPage.password).toHaveValue('');
    });
  });

  test('shop pages are closed after signing out', { tag: '@US-005-AC3' }, async ({ page, inventoryPage, loginPage }) => {
    await test.step('Given I signed out', async () => {
      await inventoryPage.header.openMenu();
      await inventoryPage.header.signOut();
      await expect(loginPage.loginButton).toBeVisible();
    });

    await test.step('When I open the catalogue directly', async () => {
      await inventoryPage.goto();
    });

    await test.step('Then I am returned to the sign-in page', async () => {
      await expect(page).toHaveURL(/\/$/);
      await expect(loginPage.loginButton).toBeVisible();
    });

    await test.step('And I see an error saying the catalogue can only be opened when signed in', async () => {
      await expect(loginPage.error).toBeVisible();
      await expect(loginPage.error).toHaveText("Epic sadface: You can only access '/inventory.html' when you are logged in.");
    });
  });
});
