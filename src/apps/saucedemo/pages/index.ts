import type { PageObjectEntry } from '../../../core/pages/registry.ts';
import { LoginPage } from './login.page.ts';

/** Every page object of this app, with the states where its elements exist. */
export const pageObjects: PageObjectEntry[] = [
  {
    name: 'LoginPage',
    file: 'src/apps/saucedemo/pages/login.page.ts',
    states: ['login', 'login-error-empty'],
    create: (page) => new LoginPage(page),
  },
];
