import type { Locator, Page } from '@playwright/test';
import { ProductListPage } from './product-list.page.ts';
import { amountIn } from './product.ts';

export type SortOrder = 'Name (A to Z)' | 'Name (Z to A)' | 'Price (low to high)' | 'Price (high to low)';

export class InventoryPage extends ProductListPage {
  readonly path = '/inventory.html';
  readonly sort: Locator;
  readonly selectedOrder: Locator;
  readonly names: Locator;
  readonly prices: Locator;

  constructor(page: Page) {
    super(page);
    this.sort = page.getByRole('combobox', { name: 'Sort products' });
    this.selectedOrder = page.getByTestId('active-option');
    this.names = page.getByTestId('inventory-item-name');
    this.prices = page.getByTestId('inventory-item-price');
  }

  async sortBy(order: SortOrder): Promise<void> {
    await this.sort.selectOption({ label: order });
  }

  /** Names in the order shown. Reads what is there now. */
  async productNames(): Promise<string[]> {
    return this.names.allInnerTexts();
  }

  /** Prices in the order shown. Reads what is there now. */
  async productPrices(): Promise<number[]> {
    return (await this.prices.allInnerTexts()).map(amountIn);
  }
}
