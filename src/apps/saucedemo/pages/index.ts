import type { PageObjectEntry } from '../../../core/pages/registry.ts';
import { HeaderComponent } from '../components/header.component.ts';
import { CartPage } from './cart.page.ts';
import { CheckoutCompletePage } from './checkout-complete.page.ts';
import { CheckoutInformationPage } from './checkout-information.page.ts';
import { CheckoutOverviewPage } from './checkout-overview.page.ts';
import { InventoryPage } from './inventory.page.ts';
import { ItemDetailPage } from './item-detail.page.ts';
import { LoginPage } from './login.page.ts';

/** Every page object of this app, with the states where its elements exist. */
export const pageObjects: PageObjectEntry[] = [
  {
    name: 'LoginPage',
    file: 'src/apps/saucedemo/pages/login.page.ts',
    states: ['login', 'login-error-empty'],
    create: (page) => new LoginPage(page),
  },
  {
    name: 'HeaderComponent',
    file: 'src/apps/saucedemo/components/header.component.ts',
    states: ['inventory-item-added', 'menu-open'],
    create: (page) => new HeaderComponent(page),
  },
  {
    name: 'InventoryPage',
    file: 'src/apps/saucedemo/pages/inventory.page.ts',
    states: ['inventory'],
    create: (page) => new InventoryPage(page),
  },
  {
    name: 'ItemDetailPage',
    file: 'src/apps/saucedemo/pages/item-detail.page.ts',
    states: ['item-detail'],
    create: (page) => new ItemDetailPage(page),
  },
  {
    name: 'CartPage',
    file: 'src/apps/saucedemo/pages/cart.page.ts',
    states: ['cart-with-item'],
    create: (page) => new CartPage(page),
  },
  {
    name: 'CheckoutInformationPage',
    file: 'src/apps/saucedemo/pages/checkout-information.page.ts',
    states: ['checkout-information', 'checkout-information-error-empty'],
    create: (page) => new CheckoutInformationPage(page),
  },
  {
    name: 'CheckoutOverviewPage',
    file: 'src/apps/saucedemo/pages/checkout-overview.page.ts',
    states: ['checkout-overview'],
    create: (page) => new CheckoutOverviewPage(page),
  },
  {
    name: 'CheckoutCompletePage',
    file: 'src/apps/saucedemo/pages/checkout-complete.page.ts',
    states: ['checkout-complete'],
    create: (page) => new CheckoutCompletePage(page),
  },
];
