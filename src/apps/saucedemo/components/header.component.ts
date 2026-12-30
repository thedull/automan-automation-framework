import type { Locator, Page } from '@playwright/test';
import { BaseComponent } from '../../../core/pages/base.page.ts';

/** The header every signed-in page shares: the menu, the cart and the count on it. */
export class HeaderComponent extends BaseComponent {
  readonly menuButton: Locator;
  /** In the side menu. Visible only while the menu is open. */
  readonly logoutLink: Locator;
  readonly cartLink: Locator;
  /** Present only while the cart holds something. */
  readonly cartCount: Locator;

  constructor(page: Page) {
    super(page.getByTestId('header-container'));
    this.menuButton = this.root.getByRole('button', { name: 'Open Menu' });
    this.logoutLink = this.root.getByRole('button', { name: 'Logout' });
    this.cartLink = this.root.getByTestId('shopping-cart-link');
    this.cartCount = this.root.getByTestId('shopping-cart-badge');
  }

  async openMenu(): Promise<void> {
    await this.menuButton.click();
  }

  /** Choose Logout. The menu must be open. */
  async signOut(): Promise<void> {
    await this.logoutLink.click();
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
