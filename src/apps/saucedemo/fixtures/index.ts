import { test as base } from '../../../core/fixtures/base.ts';
import { LoginPage } from '../pages/login.page.ts';

interface AppFixtures {
  loginPage: LoginPage;
}

/** The test object for this app. Specs import `test` and `expect` from here only. */
export const test = base.extend<AppFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
});

export { expect } from '../../../core/fixtures/base.ts';
