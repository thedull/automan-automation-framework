// story: stories/saucedemo/US-001-sign-in.md
// These tests type real credentials, so they need the credentials file. They start
// signed out, although their project signs in first. The sign-in tests that need no
// credentials are in login.public.spec.ts.
import { credentialsFor } from '../../src/core/config/env.ts';
import { expect, test } from '../../src/apps/saucedemo/fixtures/index.ts';

// No trace or screenshot while a password is on the page, as in auth.setup.ts.
test.use({ storageState: { cookies: [], origins: [] }, trace: 'off', screenshot: 'off' });

test.describe('US-001 Sign in to the shop, with an account', { tag: '@smoke' }, () => {
  test.beforeEach(async ({ loginPage }) => {
    await test.step('Given I am on the sign-in page', async () => {
      await loginPage.goto();
    });
  });

  test('a valid account opens the catalogue', { tag: '@US-001-AC6' }, async ({ loginPage, inventoryPage, page, profile }) => {
    await test.step('When I sign in with a valid username and password', async () => {
      const { username, password } = credentialsFor(profile, 'standard');
      await loginPage.signIn(username, password);
    });

    await test.step('Then I see the product catalogue', async () => {
      await expect(page).toHaveURL(new RegExp(`${profile.signedInPath}$`));
      await expect(inventoryPage.title).toHaveText('Products');
      await expect(inventoryPage.items.first()).toBeVisible();
    });
  });

  test('a locked-out account is refused', { tag: '@US-001-AC7' }, async ({ loginPage, page, profile }) => {
    await test.step('When I sign in as a locked-out user', async () => {
      const { username, password } = credentialsFor(profile, 'lockedOut');
      await loginPage.signIn(username, password);
    });

    await test.step('Then I see an error saying the user is locked out', async () => {
      await expect(loginPage.error).toBeVisible();
      await expect(loginPage.error).toContainText('this user has been locked out');
    });

    await test.step('And I stay on the sign-in page', async () => {
      await expect(page).toHaveURL(/\/$/);
    });
  });
});
