import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../../../core/pages/base.page.ts';
import { fillSecret } from '../../../core/pages/secret-input.ts';

export class LoginPage extends BasePage {
  readonly path = '/';
  readonly username: Locator;
  readonly password: Locator;
  readonly loginButton: Locator;
  readonly error: Locator;

  constructor(page: Page) {
    super(page);
    this.username = page.getByRole('textbox', { name: 'Username' });
    this.password = page.getByRole('textbox', { name: 'Password' });
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.error = page.getByTestId('error');
  }

  async signIn(username: string, password: string): Promise<void> {
    await this.username.fill(username);
    await fillSecret(this.password, password);
    await this.loginButton.click();
    await this.forgetPassword();
  }

  /**
   * Empty the password field if the page is still showing it. A test that fails on the
   * sign-in page saves a snapshot of the page, field values included. No events are
   * fired, and it does nothing when sign-in has already left the page.
   */
  private async forgetPassword(): Promise<void> {
    await this.page.locator('input[type="password"]').evaluateAll((fields) => {
      for (const field of fields) (field as HTMLInputElement).value = '';
    });
  }

  async submit(): Promise<void> {
    await this.loginButton.click();
  }
}
