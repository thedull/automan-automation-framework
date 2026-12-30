import { test as base, type Page } from '@playwright/test';
import path from 'node:path';
import type { AppProfile } from '../app-profile.ts';
import { authFile, repoRoot } from '../config/env.ts';
import type { Fault } from '../faults.ts';
import { installHostGuard } from '../guards/host-guard.ts';

export interface CoreOptions {
  /** The active app's profile, set once in playwright.config.ts. */
  profile: AppProfile;
  /** Id of a deliberate fault to switch on (set by `npm run test:faults`). Empty for normal runs. */
  faultId: string;
}

interface CoreFixtures {
  /** Runs for every test: blocks hosts that are not on the app's allow-list. */
  // eslint-disable-next-line @typescript-eslint/no-invalid-void-type -- Playwright's convention for fixtures with no value
  hostGuard: void;
  /** Runs for every test: applies the fault named by `faultId`, if any. */
  // eslint-disable-next-line @typescript-eslint/no-invalid-void-type -- Playwright's convention for fixtures with no value
  faultInjection: void;
  /**
   * Open a new page already signed in as another user type, for example
   * `const page = await signedInAs('problem')`. Uses the session saved by the
   * setup project, so no test repeats the sign-in steps.
   */
  signedInAs: (userKey: string) => Promise<Page>;
}

export async function loadFaults(appName: string): Promise<Fault[]> {
  const file = path.join(repoRoot, 'src', 'apps', appName, 'faults.ts');
  return ((await import(file)) as { faults: Fault[] }).faults;
}

/**
 * The shell's base test. App packs extend this with their page objects.
 * Tests import `test` and `expect` from their app's fixtures, never from here
 * and never from '@playwright/test'.
 */
export const test = base.extend<CoreFixtures & CoreOptions>({
  profile: [undefined as unknown as AppProfile, { option: true }],
  faultId: ['', { option: true }],

  hostGuard: [
    async ({ context, profile }, use, testInfo) => {
      const blocked = await installHostGuard(context, profile.allowedHosts);
      await use();
      if (blocked.length > 0) {
        const hosts = [...new Set(blocked.map((b) => b.host))].sort();
        await testInfo.attach('blocked-hosts', {
          body: JSON.stringify(hosts, null, 2),
          contentType: 'application/json',
        });
      }
    },
    { auto: true, box: true },
  ],

  faultInjection: [
    async ({ context, profile, faultId }, use) => {
      if (faultId !== '') {
        const fault = (await loadFaults(profile.name)).find((f) => f.id === faultId);
        if (!fault) throw new Error(`Unknown fault "${faultId}" for app "${profile.name}"`);
        await fault.apply?.(context);
      }
      await use();
    },
    { auto: true, box: true },
  ],

  signedInAs: async ({ browser, profile, baseURL }, use) => {
    const pages: Page[] = [];
    await use(async (userKey) => {
      const context = await browser.newContext({
        storageState: authFile(profile.name, userKey),
        ...(baseURL ? { baseURL } : {}),
      });
      await installHostGuard(context, profile.allowedHosts);
      const page = await context.newPage();
      pages.push(page);
      return page;
    });
    for (const page of pages) await page.context().close();
  },
});

export { expect } from '@playwright/test';
