import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../../../core/pages/base.page.ts';
import { HeaderComponent } from '../components/header.component.ts';
import type { Buyer } from '../data/buyer.ts';

export class CheckoutInformationPage extends BasePage {
  readonly path = '/checkout-step-one.html';
  readonly header: HeaderComponent;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly postalCode: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;
  readonly error: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.firstName = page.getByRole('textbox', { name: 'First Name' });
    this.lastName = page.getByRole('textbox', { name: 'Last Name' });
    this.postalCode = page.getByRole('textbox', { name: 'Zip/Postal Code' });
    this.continueButton = page.getByRole('button', { name: 'Continue' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
    this.error = page.getByTestId('error');
  }

  /** Type the details given; a field left out stays empty. */
  async enter(details: Partial<Buyer>): Promise<void> {
    if (details.firstName !== undefined) await this.firstName.fill(details.firstName);
    if (details.lastName !== undefined) await this.lastName.fill(details.lastName);
    if (details.postalCode !== undefined) await this.postalCode.fill(details.postalCode);
  }

  async submit(): Promise<void> {
    await this.continueButton.click();
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
  }
}
