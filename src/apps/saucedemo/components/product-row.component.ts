import type { Locator } from '@playwright/test';
import { BaseComponent } from '../../../core/pages/base.page.ts';

/** One product as the catalogue, the cart and the order overview show it. */
export class ProductRow extends BaseComponent {
  readonly container: Locator;
  readonly name: Locator;
  readonly price: Locator;
  readonly quantity: Locator;
  readonly addButton: Locator;
  readonly removeButton: Locator;

  constructor(root: Locator) {
    super(root);
    this.container = root;
    this.name = root.getByTestId('inventory-item-name');
    this.price = root.getByTestId('inventory-item-price');
    this.quantity = root.getByTestId('item-quantity');
    this.addButton = root.getByRole('button', { name: 'Add to cart' });
    this.removeButton = root.getByRole('button', { name: 'Remove' });
  }

  async open(): Promise<void> {
    await this.name.click();
  }

  async addToCart(): Promise<void> {
    await this.addButton.click();
  }

  async remove(): Promise<void> {
    await this.removeButton.click();
  }
}
