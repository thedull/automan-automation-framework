// story: stories/saucedemo/US-001-sign-in.md
import { expect, test } from '../../src/apps/saucedemo/fixtures/index.ts';

test.describe('US-001 Sign in to the shop, signed out', { tag: '@smoke' }, () => {
  test.beforeEach(async ({ loginPage }) => {
    await test.step('Given I am on the sign-in page', async () => {
      await loginPage.goto();
    });
  });

  test('the sign-in form is offered', { tag: '@US-001-AC1' }, async ({ loginPage }) => {
    await test.step('Then I can enter a username and a password', async () => {
      await expect(loginPage.username).toBeEditable();
      await expect(loginPage.password).toBeEditable();
    });

    await test.step('And I can submit the form with the Login button', async () => {
      await expect(loginPage.loginButton).toBeEnabled();
    });
  });

  test('a username is required', { tag: '@US-001-AC2' }, async ({ loginPage, page }) => {
    await test.step('When I submit the form without a username', async () => {
      await loginPage.submit();
    });

    await test.step('Then I see the error "Username is required"', async () => {
      await expect(loginPage.error).toBeVisible();
      await expect(loginPage.error).toContainText('Username is required');
    });

    await test.step('And I stay on the sign-in page', async () => {
      await expect(page).toHaveURL(/\/$/);
    });
  });

  test('a password is required', { tag: '@US-001-AC3' }, async ({ loginPage, page }) => {
    await test.step('When I submit a username without a password', async () => {
      await loginPage.username.fill('any_user');
      await loginPage.submit();
    });

    await test.step('Then I see the error "Password is required"', async () => {
      await expect(loginPage.error).toBeVisible();
      await expect(loginPage.error).toContainText('Password is required');
    });

    await test.step('And I stay on the sign-in page', async () => {
      await expect(page).toHaveURL(/\/$/);
    });
  });

  test('unknown credentials are refused', { tag: '@US-001-AC4' }, async ({ loginPage, page }) => {
    await test.step('When I submit a username and password that match no account', async () => {
      await loginPage.signIn('no_such_user', 'not-a-real-password');
    });

    await test.step('Then I see an error saying the username and password do not match', async () => {
      await expect(loginPage.error).toBeVisible();
      await expect(loginPage.error).toContainText('Username and password do not match');
    });

    await test.step('And I stay on the sign-in page', async () => {
      await expect(page).toHaveURL(/\/$/);
    });
  });

  test('shop pages need sign-in', { tag: '@US-001-AC5' }, async ({ loginPage, page, profile }) => {
    await test.step('When I open the product catalogue directly', async () => {
      await page.goto(profile.signedInPath);
    });

    await test.step('Then I am returned to the sign-in page', async () => {
      await expect(page).toHaveURL(/\/$/);
    });

    await test.step('And I see an error saying the catalogue can only be opened when signed in', async () => {
      await expect(loginPage.error).toBeVisible();
      await expect(loginPage.error).toContainText(`You can only access '${profile.signedInPath}' when you are logged in`);
    });
  });
});
