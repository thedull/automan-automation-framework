import { expect, test } from '../../src/apps/saucedemo/fixtures/index.ts';

test.describe('Login page, without signing in', { tag: '@smoke' }, () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('shows the sign-in form', async ({ loginPage, page }) => {
    await expect(page).toHaveTitle('Swag Labs');
    await expect(loginPage.username).toBeVisible();
    await expect(loginPage.password).toBeVisible();
    await expect(loginPage.loginButton).toBeEnabled();
  });

  test('refuses an empty form and says the username is required', async ({ loginPage, page }) => {
    await loginPage.submitEmpty();
    await expect(loginPage.error).toContainText('Username is required');
    await expect(page).toHaveURL(/\/$/);
  });

  test('a signed-out visitor cannot open the catalogue directly', async ({ loginPage, page, profile }) => {
    await page.goto(profile.signedInPath);
    await expect(page).toHaveURL(/\/$/);
    await expect(loginPage.error).toContainText('when you are logged in');
  });
});
