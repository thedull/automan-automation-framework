import type { Locator, Page } from '@playwright/test';
import { ProductListPage } from './product-list.page.ts';
import { amountIn } from './product.ts';

export class CheckoutOverviewPage extends ProductListPage {
  readonly path = '/checkout-step-two.html';
  readonly itemTotal: Locator;
  readonly tax: Locator;
  readonly total: Locator;
  readonly finishButton: Locator;

  constructor(page: Page) {
    super(page);
    this.itemTotal = page.getByTestId('subtotal-label');
    this.tax = page.getByTestId('tax-label');
    this.total = page.getByTestId('total-label');
    this.finishButton = page.getByRole('button', { name: 'Finish' });
  }

  async amounts(): Promise<{ itemTotal: number; tax: number; total: number }> {
    return {
      itemTotal: amountIn(await this.itemTotal.innerText()),
      tax: amountIn(await this.tax.innerText()),
      total: amountIn(await this.total.innerText()),
    };
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }
}
