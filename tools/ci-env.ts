/**
 * CI helper: make the active app's test credentials available to later steps.
 *
 * The repository holds ONE secret, TEST_ENV, with the same KEY=VALUE lines as
 * the local credentials file. This keeps the workflow free of app-specific
 * names. The tool masks every value in the logs, writes the lines to `.env`
 * (git-ignored), and sets the step output `ready` to true when every variable
 * named in the app profile has a value.
 */
import { appendFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { loadProfile, repoRoot } from '../src/core/config/env.ts';

const profile = await loadProfile();
const outputFile = process.env.GITHUB_OUTPUT;
if (!outputFile) throw new Error('This tool only runs inside GitHub Actions.');

const values = new Map<string, string>();
for (const line of (process.env.TEST_ENV ?? '').split('\n')) {
  const match = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=(.*)$/.exec(line);
  if (!match?.[1] || match[2] === undefined) continue;
  const value = match[2].trim().replace(/^(['"])(.*)\1$/, '$2');
  if (value !== '') values.set(match[1], value);
}

const needed = new Set<string>();
for (const user of Object.values(profile.users)) {
  if (user.usernameEnv) needed.add(user.usernameEnv);
  needed.add(user.passwordEnv);
}
const missing = [...needed].filter((name) => !values.has(name));

for (const value of values.values()) console.log(`::add-mask::${value}`);
writeFileSync(path.join(repoRoot, '.env'), [...values].map(([k, v]) => `${k}=${v}`).join('\n') + '\n', { mode: 0o600 });
appendFileSync(outputFile, `ready=${String(missing.length === 0)}\n`);

if (missing.length > 0) {
  console.log(`::warning title=Signed-in tests will not run::The TEST_ENV repository secret is missing: ${missing.join(', ')}. Only the public tests run.`);
} else {
  console.log(`Credentials ready for app "${profile.name}": ${[...needed].join(', ')}`);
}
