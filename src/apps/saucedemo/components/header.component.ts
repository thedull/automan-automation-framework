import type { Locator, Page } from '@playwright/test';
import { BaseComponent } from '../../../core/pages/base.page.ts';

/** The header every signed-in page shares: the cart and the count on it. */
export class HeaderComponent extends BaseComponent {
  readonly cartLink: Locator;
  /** Present only while the cart holds something. */
  readonly cartCount: Locator;

  constructor(page: Page) {
    super(page.getByTestId('header-container'));
    this.cartLink = this.root.getByTestId('shopping-cart-link');
    this.cartCount = this.root.getByTestId('shopping-cart-badge');
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
