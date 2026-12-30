import { authFile, credentialsFor } from '../../src/core/config/env.ts';
import { expect, test as setup } from '../../src/apps/saucedemo/fixtures/index.ts';

/**
 * Sign in once per user type and save the session for the other projects.
 * Tracing is off for this project, so the password never reaches a report.
 */
setup.describe('sign in and save session', () => {
  for (const userKey of ['standard', 'problem', 'error', 'visual', 'performanceGlitch']) {
    setup(`as ${userKey}`, async ({ loginPage, page, profile }) => {
      const { username, password } = credentialsFor(profile, userKey);
      await loginPage.goto();
      await loginPage.signIn(username, password);
      await expect(page).toHaveURL(new RegExp(`${profile.signedInPath}$`));
      await page.context().storageState({ path: authFile(profile.name, userKey) });
    });
  }
});
