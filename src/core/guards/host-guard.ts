import type { BrowserContext } from '@playwright/test';

export interface BlockedRequest {
  host: string;
  url: string;
}

/**
 * Abort every request to a host that is not on the app's allow-list.
 *
 * Why: tests must not depend on third parties, and a test run must never send
 * application data anywhere the team has not approved.
 */
export async function installHostGuard(context: BrowserContext, allowedHosts: string[]): Promise<BlockedRequest[]> {
  const allowed = new Set(allowedHosts);
  const blocked: BlockedRequest[] = [];
  await context.route(
    (url) => (url.protocol === 'http:' || url.protocol === 'https:') && !allowed.has(url.host),
    async (route) => {
      const url = new URL(route.request().url());
      blocked.push({ host: url.host, url: `${url.origin}${url.pathname}` });
      await route.abort('blockedbyclient');
    },
  );
  return blocked;
}
