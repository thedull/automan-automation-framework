import { defineConfig, devices } from '@playwright/test';
import { loadFaults, type CoreOptions } from './src/core/fixtures/base.ts';
import { authFile, loadEnvFiles, loadProfile, resolveBaseURL } from './src/core/config/env.ts';

loadEnvFiles();
const profile = await loadProfile();
const baseURL = resolveBaseURL(profile);
const isCI = Boolean(process.env.CI);
const allBrowsers = Boolean(process.env.ALL_BROWSERS);
// Fault runs (npm run test:faults): FAULT names one deliberate defect. Some faults are a faulty user type.
const faultId = process.env.FAULT ?? '';
const fault = faultId === '' ? undefined : (await loadFaults(profile.name)).find((f) => f.id === faultId);
if (faultId !== '' && !fault) throw new Error(`Unknown fault "${faultId}" for app "${profile.name}"`);
const signedIn = { storageState: authFile(profile.name, fault?.user ?? profile.defaultUser) };

/**
 * Projects:
 * - setup:   signs in once per user type and saves the session (no trace or screenshots)
 * - public:  `*.public.spec.ts`, pages that need no sign-in; runs without credentials
 * - chromium (+ firefox, webkit with ALL_BROWSERS=1): everything else, starting signed in
 */
export default defineConfig<CoreOptions>({
  testDir: `./tests/${profile.name}`,
  fullyParallel: true,
  forbidOnly: isCI,
  // A test that passes only on retry is flaky. CI keeps the retry for its trace, but still fails.
  failOnFlakyTests: isCI,
  retries: isCI ? 1 : 0,
  ...(isCI ? { workers: 2 } : {}),
  timeout: 30_000,
  expect: { timeout: 5_000 },
  reporter: isCI ? [['blob'], ['github'], ['list']] : [['html', { open: 'never' }], ['list']],
  use: {
    baseURL,
    testIdAttribute: profile.testIdAttribute,
    profile,
    faultId,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'setup', testMatch: /.*\.setup\.ts/, use: { trace: 'off', screenshot: 'off' } },
    { name: 'public', testMatch: /.*\.public\.spec\.ts/, use: { ...devices['Desktop Chrome'] } },
    {
      name: 'chromium',
      testIgnore: /.*\.public\.spec\.ts/,
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'], ...signedIn },
    },
    ...(allBrowsers
      ? [
          {
            name: 'firefox',
            testIgnore: /.*\.public\.spec\.ts/,
            dependencies: ['setup'],
            use: { ...devices['Desktop Firefox'], ...signedIn },
          },
          {
            name: 'webkit',
            testIgnore: /.*\.public\.spec\.ts/,
            dependencies: ['setup'],
            use: { ...devices['Desktop Safari'], ...signedIn },
          },
        ]
      : []),
  ],
});
