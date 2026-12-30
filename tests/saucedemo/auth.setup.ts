import { authFile, credentialsFor } from '../../src/core/config/env.ts';
import appProfile from '../../src/apps/saucedemo/app.profile.ts';
import { expect, test as setup } from '../../src/apps/saucedemo/fixtures/index.ts';

/**
 * Sign in once per user type and save the session for the other projects.
 * The password is typed with fillSecret(), so it does not appear in step titles,
 * and CI scans every artifact for secret values before uploading it.
 */
setup.describe('sign in and save session', () => {
  const userKeys = Object.entries(appProfile.users)
    .filter(([, user]) => user.canSignIn !== false)
    .map(([key]) => key);
  for (const userKey of userKeys) {
    setup(`as ${userKey}`, async ({ loginPage, page, profile }) => {
      const { username, password } = credentialsFor(profile, userKey);
      await loginPage.goto();
      await loginPage.signIn(username, password);
      await expect(page).toHaveURL(new RegExp(`${profile.signedInPath}$`));
      await page.context().storageState({ path: authFile(profile.name, userKey) });
    });
  }
});
