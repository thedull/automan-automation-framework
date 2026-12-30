import type { BrowserContext } from '@playwright/test';

/**
 * A deliberate defect, used to prove that tests can fail.
 *
 * A test that still passes while its behavior is broken protects nothing.
 * `npm run test:faults` turns on one fault at a time and expects every test
 * tagged with one of `kills` to fail.
 */
export interface Fault {
  id: string;
  description: string;
  /** Test tags this fault must break, e.g. '@US-001-AC1'. */
  kills: string[];
  /** Run the tests as this user type instead of the default one (for apps that ship faulty personas). */
  user?: string;
  /** Tamper with the app in the browser, e.g. hide an element or alter a response. */
  apply?: (context: BrowserContext) => Promise<void>;
}
