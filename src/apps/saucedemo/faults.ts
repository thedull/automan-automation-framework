import type { BrowserContext } from '@playwright/test';
import type { Fault } from '../../core/faults.ts';

/** Restyle every page, for example to hide an element that is still there. */
const restyle =
  (css: string) =>
  async (context: BrowserContext): Promise<void> => {
    await context.addInitScript((rules) => {
      document.addEventListener('DOMContentLoaded', () => {
        const style = document.createElement('style');
        style.textContent = rules;
        document.head.append(style);
      });
    }, css);
  };

/** Make a control do nothing: the event is stopped before the app hears it. */
const ignore =
  (event: 'click' | 'change', selector: string) =>
  async (context: BrowserContext): Promise<void> => {
    await context.addInitScript(
      ({ type, target }) => {
        window.addEventListener(
          type,
          (e) => {
            if (e.target instanceof Element && e.target.closest(target)) e.stopImmediatePropagation();
          },
          true,
        );
      },
      { type: event, target: selector },
    );
  };

/** Keep showing `text` in an element, whatever the app writes there. */
const overwrite =
  (selector: string, text: string, onlyOnPath = '') =>
  async (context: BrowserContext): Promise<void> => {
    await context.addInitScript(
      ({ target, value, path }) => {
        new MutationObserver(() => {
          if (!location.pathname.includes(path)) return;
          for (const node of document.querySelectorAll(target)) {
            if (node.textContent !== value) node.textContent = value;
          }
        }).observe(document, { childList: true, subtree: true, characterData: true });
      },
      { target: selector, value: text, path: onlyOnPath },
    );
  };

const errorFaultKills = ['@US-001-AC2', '@US-001-AC3', '@US-001-AC4', '@US-001-AC5', '@US-001-AC7', '@US-004-AC2', '@US-004-AC3', '@US-004-AC4'];

/**
 * Deliberate defects for this app. Each names the acceptance criteria it must break.
 * Most tamper with the page in the browser. The last three run the signed-in tests as
 * one of the faulty user types the demo ships (see app.profile.ts); their lists hold
 * only the criteria that user was seen to break. The sign-in tests choose their own
 * session, so a user type cannot break them.
 */
export const faults: Fault[] = [
  {
    id: 'sign-in-error-hidden',
    description: 'A sign-in or checkout error exists in the page but is not visible to the user',
    kills: errorFaultKills,
    apply: restyle('[data-test="error"] { display: none !important; }'),
  },
  {
    id: 'sign-in-error-wrong-text',
    description: 'A sign-in or checkout error shows a generic message instead of the reason',
    kills: errorFaultKills,
    apply: async (context) => {
      await context.addInitScript(() => {
        new MutationObserver(() => {
          const error = document.querySelector('[data-test="error"]');
          const text = error?.lastChild;
          if (text && text.nodeType === 3 && text.textContent !== 'Something went wrong') text.textContent = 'Something went wrong';
        }).observe(document, { childList: true, subtree: true, characterData: true });
      });
    },
  },
  {
    id: 'shop-open-to-signed-out-visitors',
    description: 'A visitor who never signed in can open the catalogue',
    kills: ['@US-001-AC5'],
    apply: async (context) => {
      await context.addCookies([{ name: 'session-username', value: 'problem_user', domain: 'www.saucedemo.com', path: '/' }]);
    },
  },
  {
    id: 'sign-in-button-missing',
    description: 'The sign-in form has no Login button',
    kills: ['@US-001-AC1'],
    apply: async (context) => {
      await context.addInitScript(() => {
        new MutationObserver(() => {
          document.querySelector('[data-test="login-button"]')?.remove();
        }).observe(document, { childList: true, subtree: true });
      });
    },
  },
  {
    id: 'catalogue-not-shown',
    description: 'The catalogue page opens but shows no products',
    kills: ['@US-001-AC6', '@US-002-AC1'],
    apply: restyle('[data-test="inventory-list"] { display: none !important; }'),
  },
  {
    id: 'catalogue-starts-reversed',
    description: 'The catalogue opens ordered Z to A although it says A to Z',
    kills: ['@US-002-AC2'],
    apply: async (context) => {
      await context.addInitScript(() => {
        new MutationObserver(() => {
          const list = document.querySelector('[data-test="inventory-list"]');
          if (!list || document.querySelector('[data-test="active-option"]')?.textContent !== 'Name (A to Z)') return;
          const names = [...list.querySelectorAll('[data-test="inventory-item-name"]')].map((n) => n.textContent);
          if ((names[0] ?? '').localeCompare(names.at(-1) ?? '') < 0) list.append(...[...list.children].reverse());
        }).observe(document, { childList: true, subtree: true });
      });
    },
  },
  {
    id: 'sort-choice-ignored',
    description: 'Choosing another order leaves the products as they were',
    kills: ['@US-002-AC3', '@US-002-AC4', '@US-002-AC5'],
    apply: ignore('change', '[data-test="product-sort-container"]'),
  },
  {
    id: 'detail-shows-another-price',
    description: 'The detail page shows a price that differs from the catalogue',
    kills: ['@US-002-AC6'],
    apply: overwrite('[data-test="inventory-item-price"]', '$0.01', 'inventory-item'),
  },
  {
    id: 'back-to-products-does-nothing',
    description: 'The button on the detail page does not lead back',
    kills: ['@US-002-AC6'],
    apply: ignore('click', '[data-test="back-to-products"]'),
  },
  {
    id: 'add-to-cart-ignored',
    description: 'Add to cart does nothing: no count, no Remove button, nothing in the cart',
    kills: ['@US-003-AC1', '@US-003-AC2', '@US-003-AC6'],
    apply: ignore('click', '[data-test^="add-to-cart"]'),
  },
  {
    id: 'added-product-still-offers-add-to-cart',
    description: 'The count goes up, but the added product still reads Add to cart',
    kills: ['@US-003-AC1'],
    apply: overwrite('[data-test^="remove"]', 'Add to cart', 'inventory'),
  },
  {
    id: 'cart-shows-another-name',
    description: 'The cart lists a product under a name that was not added',
    kills: ['@US-003-AC2'],
    apply: overwrite('[data-test="inventory-item-name"]', 'Another product', 'cart'),
  },
  {
    id: 'continue-shopping-loses-the-products',
    description: 'After Continue Shopping the count stays, but the cart no longer lists the product',
    kills: ['@US-003-AC5'],
    apply: async (context) => {
      await context.addInitScript(() => {
        window.addEventListener(
          'click',
          (e) => {
            if (e.target instanceof Element && e.target.closest('[data-test="continue-shopping"]')) sessionStorage.setItem('continued', 'yes');
          },
          true,
        );
        new MutationObserver(() => {
          if (!location.pathname.includes('cart') || sessionStorage.getItem('continued') !== 'yes') return;
          for (const item of document.querySelectorAll('[data-test="inventory-item"]')) item.remove();
        }).observe(document, { childList: true, subtree: true });
      });
    },
  },
  {
    id: 'cart-count-shows-wrong-number',
    description: 'The count on the cart is not the number of products in it',
    kills: ['@US-003-AC1', '@US-003-AC5', '@US-003-AC6'],
    apply: overwrite('[data-test="shopping-cart-badge"]', '7'),
  },
  {
    id: 'cart-shows-wrong-quantity',
    description: 'The cart shows a quantity of 2 for a product added once',
    kills: ['@US-003-AC2'],
    apply: overwrite('[data-test="item-quantity"]', '2', 'cart'),
  },
  {
    id: 'cart-shows-another-price',
    description: 'The cart shows a price that differs from the catalogue',
    kills: ['@US-003-AC2'],
    apply: overwrite('[data-test="inventory-item-price"]', '$0.01', 'cart'),
  },
  {
    id: 'remove-ignored',
    description: 'Remove does nothing, in the cart and in the catalogue',
    kills: ['@US-003-AC3', '@US-003-AC4'],
    apply: ignore('click', '[data-test^="remove"]'),
  },
  {
    id: 'cart-count-left-after-remove',
    description: 'The product is removed but the cart still shows a count',
    kills: ['@US-003-AC3', '@US-003-AC4'],
    apply: async (context) => {
      await context.addInitScript(() => {
        window.addEventListener(
          'click',
          (e) => {
            if (e.target instanceof Element && e.target.closest('[data-test^="remove"]')) sessionStorage.setItem('removed', 'yes');
          },
          true,
        );
        new MutationObserver(() => {
          const link = document.querySelector('[data-test="shopping-cart-link"]');
          if (sessionStorage.getItem('removed') !== 'yes' || !link || link.querySelector('[data-test="shopping-cart-badge"]')) return;
          const badge = document.createElement('span');
          badge.setAttribute('data-test', 'shopping-cart-badge');
          badge.textContent = '1';
          link.append(badge);
        }).observe(document, { childList: true, subtree: true });
      });
    },
  },
  {
    id: 'continue-shopping-ignored',
    description: 'Continue Shopping does not leave the cart',
    kills: ['@US-003-AC5'],
    apply: ignore('click', '[data-test="continue-shopping"]'),
  },
  {
    id: 'cart-lists-only-one-product',
    description: 'The cart lists one product although two were added',
    kills: ['@US-003-AC6'],
    apply: async (context) => {
      await context.addInitScript(() => {
        new MutationObserver(() => {
          if (!location.pathname.includes('cart')) return;
          for (const item of [...document.querySelectorAll('[data-test="inventory-item"]')].slice(1)) item.remove();
        }).observe(document, { childList: true, subtree: true });
      });
    },
  },
  {
    id: 'postal-code-field-missing',
    description: 'The details step does not ask for a postal code',
    kills: ['@US-004-AC1'],
    apply: restyle('[data-test="postalCode"] { display: none !important; }'),
  },
  {
    id: 'item-total-wrong',
    description: 'The overview shows an item total that is not the price of the product',
    kills: ['@US-004-AC5'],
    apply: overwrite('[data-test="subtotal-label"]', 'Item total: $0.01'),
  },
  {
    id: 'total-does-not-add-up',
    description: 'The total is not the item total plus the tax',
    kills: ['@US-004-AC6'],
    apply: overwrite('[data-test="total-label"]', 'Total: $0.01'),
  },
  {
    id: 'finish-does-nothing',
    description: 'Finish does not place the order',
    kills: ['@US-004-AC7'],
    apply: ignore('click', '[data-test="finish"]'),
  },
  {
    id: 'cart-count-left-after-order',
    description: 'The order is confirmed but the cart still shows a count',
    kills: ['@US-004-AC7'],
    apply: async (context) => {
      await context.addInitScript(() => {
        new MutationObserver(() => {
          const link = document.querySelector('[data-test="shopping-cart-link"]');
          if (!location.pathname.includes('checkout-complete') || !link || link.querySelector('[data-test="shopping-cart-badge"]')) return;
          const badge = document.createElement('span');
          badge.setAttribute('data-test', 'shopping-cart-badge');
          badge.textContent = '1';
          link.append(badge);
        }).observe(document, { childList: true, subtree: true });
      });
    },
  },
  {
    id: 'cancel-loses-the-product',
    description: 'After Cancel on the details step, the cart no longer lists the product',
    kills: ['@US-004-AC8'],
    apply: async (context) => {
      await context.addInitScript(() => {
        window.addEventListener(
          'click',
          (e) => {
            if (e.target instanceof Element && e.target.closest('[data-test="cancel"]')) sessionStorage.setItem('cancelled', 'yes');
          },
          true,
        );
        new MutationObserver(() => {
          if (!location.pathname.includes('cart') || sessionStorage.getItem('cancelled') !== 'yes') return;
          for (const item of document.querySelectorAll('[data-test="inventory-item"]')) item.remove();
        }).observe(document, { childList: true, subtree: true });
      });
    },
  },
  {
    id: 'problem-user',
    description: 'Signed in as problem_user: broken sorting, cart buttons, product links and form fields',
    user: 'problem',
    kills: [
      '@US-002-AC3',
      '@US-002-AC4',
      '@US-002-AC5',
      '@US-002-AC6',
      '@US-003-AC4',
      '@US-004-AC2',
      '@US-004-AC4',
      '@US-004-AC5',
      '@US-004-AC6',
      '@US-004-AC7',
    ],
  },
  {
    id: 'error-user',
    description: 'Signed in as error_user: sorting, removing and checkout fail',
    user: 'error',
    kills: ['@US-002-AC3', '@US-002-AC4', '@US-002-AC5', '@US-003-AC4', '@US-004-AC3', '@US-004-AC7'],
  },
  {
    id: 'visual-user',
    description: 'Signed in as visual_user: the catalogue shows wrong prices',
    user: 'visual',
    kills: ['@US-002-AC4', '@US-002-AC5', '@US-002-AC6', '@US-003-AC2', '@US-004-AC5'],
  },
];
