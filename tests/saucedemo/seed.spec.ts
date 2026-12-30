// Seed for signed-in tests: the starting point and style example for generated tests.
// Tests in this project start already signed in as the default user.
import { expect, test } from '../../src/apps/saucedemo/fixtures/index.ts';

test.describe('Seed', { tag: '@seed' }, () => {
  test('starts signed in', async ({ page, profile }) => {
    await test.step('Given I am signed in', async () => {
      await page.goto(profile.signedInPath);
    });

    await test.step('Then I see a shop page, not the sign-in page', async () => {
      await expect(page).toHaveURL(new RegExp(`${profile.signedInPath}$`));
    });
  });
});
