import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../../../core/pages/base.page.ts';
import { HeaderComponent } from '../components/header.component.ts';

export class CheckoutCompletePage extends BasePage {
  readonly path = '/checkout-complete.html';
  readonly header: HeaderComponent;
  readonly confirmation: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.confirmation = page.getByTestId('complete-header');
  }
}
