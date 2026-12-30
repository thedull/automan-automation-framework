import type { Page } from '@playwright/test';

/**
 * One entry per page object or component of an app pack.
 * Tools use it to find every locator and the app state in which it exists.
 */
export interface PageObjectEntry {
  /** Class name, used in reports and as the key of recorded fingerprints. */
  name: string;
  /** Source file, relative to the repository root. */
  file: string;
  /** Exploration states (ids from explore.plan.yaml) in which its elements can be found. */
  states: string[];
  create: (page: Page) => object;
}
