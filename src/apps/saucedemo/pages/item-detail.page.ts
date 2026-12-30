import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../../../core/pages/base.page.ts';
import { HeaderComponent } from '../components/header.component.ts';

export class ItemDetailPage extends BasePage {
  readonly path = '/inventory-item.html';
  readonly header: HeaderComponent;
  readonly name: Locator;
  readonly price: Locator;
  readonly backButton: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.name = page.getByTestId('inventory-item-name');
    this.price = page.getByTestId('inventory-item-price');
    this.backButton = page.getByRole('button', { name: 'Back to products' });
  }

  async backToProducts(): Promise<void> {
    await this.backButton.click();
  }
}
