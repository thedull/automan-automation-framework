import type { Fault } from '../../core/faults.ts';

const hideError = `[data-test="error"] { display: none !important; }`;

/**
 * Deliberate defects for this app. Each names the acceptance criteria it must break.
 * The faulty user types the demo ships (see app.profile.ts) will be added here with `user`
 * once signed-in stories exist; none is used yet.
 */
export const faults: Fault[] = [
  {
    id: 'sign-in-error-hidden',
    description: 'The sign-in error exists in the page but is not visible to the user',
    kills: ['@US-001-AC2', '@US-001-AC3', '@US-001-AC4', '@US-001-AC5'],
    apply: async (context) => {
      await context.addInitScript((css) => {
        document.addEventListener('DOMContentLoaded', () => {
          const style = document.createElement('style');
          style.textContent = css;
          document.head.append(style);
        });
      }, hideError);
    },
  },
  {
    id: 'sign-in-error-wrong-text',
    description: 'The sign-in error shows a generic message instead of the reason',
    kills: ['@US-001-AC2', '@US-001-AC3', '@US-001-AC4', '@US-001-AC5'],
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
];
