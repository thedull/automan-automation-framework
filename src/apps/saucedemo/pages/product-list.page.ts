import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../../../core/pages/base.page.ts';
import { HeaderComponent } from '../components/header.component.ts';
import { ProductRow } from '../components/product-row.component.ts';
import type { Product } from './product.ts';

/** A page that shows products in rows: catalogue, cart, order overview. */
export abstract class ProductListPage extends BasePage {
  readonly header: HeaderComponent;
  readonly title: Locator;
  readonly items: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
  }

  /** The row of the product with exactly this name. */
  item(name: string): ProductRow {
    return new ProductRow(this.items.filter({ has: this.page.getByTestId('inventory-item-name').getByText(name, { exact: true }) }));
  }

  /** Name and price of the product in this position, counted from 0. */
  async productAt(index: number): Promise<Product> {
    const row = new ProductRow(this.items.nth(index));
    return { name: await row.name.innerText(), price: await row.price.innerText() };
  }
}
