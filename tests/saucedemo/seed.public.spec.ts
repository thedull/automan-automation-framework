// Seed for signed-out tests: the starting point and style example for generated tests.
import { expect, test } from '../../src/apps/saucedemo/fixtures/index.ts';

test.describe('Seed', { tag: '@seed' }, () => {
  test('starts on the sign-in page', async ({ loginPage }) => {
    await test.step('Given I am on the sign-in page', async () => {
      await loginPage.goto();
    });

    await test.step('Then the sign-in form is ready', async () => {
      await expect(loginPage.loginButton).toBeEnabled();
    });
  });
});
