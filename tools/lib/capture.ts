/** Shared by the explorer and the discoverer: keep secrets out of anything written to disk. */
import type { Page } from '@playwright/test';
import type { AppProfile } from '../../src/core/app-profile.ts';

/** Strings that must not be written to evidence: password values and the own text of redacted elements. */
export async function sensitiveStrings(page: Page, profile: AppProfile): Promise<string[]> {
  const found = new Set<string>();
  for (const user of Object.values(profile.users)) {
    const value = process.env[user.passwordEnv];
    if (value) found.add(value);
  }
  for (const testId of profile.redactTestIds ?? []) {
    for (const element of await page.locator(`[${profile.testIdAttribute}="${testId}"]`).all()) {
      const texts = await element.evaluate((node) =>
        [...node.childNodes].filter((child) => child.nodeType === 3).map((child) => (child.textContent ?? '').trim()),
      );
      for (const text of texts) if (text.length > 0) found.add(text);
    }
  }
  return [...found].sort((a, b) => b.length - a.length);
}

export function redact(text: string, sensitive: string[]): string {
  return sensitive.reduce((result, secret) => result.split(secret).join('[REDACTED]'), text);
}
