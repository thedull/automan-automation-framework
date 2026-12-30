import { test as base } from '@playwright/test';
import type { AppProfile } from '../app-profile.ts';
import { installHostGuard } from '../guards/host-guard.ts';

export interface CoreOptions {
  /** The active app's profile, set once in playwright.config.ts. */
  profile: AppProfile;
}

interface CoreFixtures {
  /** Runs for every test: blocks hosts that are not on the app's allow-list. */
  // eslint-disable-next-line @typescript-eslint/no-invalid-void-type -- Playwright's convention for fixtures with no value
  hostGuard: void;
}

/**
 * The shell's base test. App packs extend this with their page objects.
 * Tests import `test` and `expect` from their app's fixtures, never from here
 * and never from '@playwright/test'.
 */
export const test = base.extend<CoreFixtures & CoreOptions>({
  profile: [undefined as unknown as AppProfile, { option: true }],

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
});

export { expect } from '@playwright/test';
