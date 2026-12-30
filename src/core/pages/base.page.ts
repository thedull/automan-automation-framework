import type { Locator, Page } from '@playwright/test';

/**
 * Base for page objects.
 *
 * Rules (enforced by lint and review):
 * - Page objects hold locators and actions. Assertions belong in tests.
 * - Locators are user-facing first (role, label, text), then test id.
 * - Actions describe what a user does, not how the DOM is built.
 */
export abstract class BasePage {
  /** Path relative to baseURL. */
  abstract readonly path: string;

  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }

  url(): string {
    return this.page.url();
  }
}

/** Base for a reusable part of a page, scoped to a root locator. */
export abstract class BaseComponent {
  protected readonly root: Locator;

  constructor(root: Locator) {
    this.root = root;
  }
}
