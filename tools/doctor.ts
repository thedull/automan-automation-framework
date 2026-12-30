/**
 * Checks that this machine is ready, and names the fix for anything that is not.
 * Prints variable names and value lengths only, never values.
 * Run: npm run doctor
 */
import { execFileSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { authFile, loadEnvFiles, loadProfile, missingEnvFor, repoRoot } from '../src/core/config/env.ts';

interface Result {
  name: string;
  ok: boolean;
  detail: string;
  fix?: string;
  required: boolean;
}
const results: Result[] = [];
const add = (name: string, ok: boolean, detail: string, fix?: string, required = true): void => {
  results.push({ name, ok, detail, required, ...(fix === undefined ? {} : { fix }) });
};
const run = (cmd: string, args: string[]): string | undefined => {
  try {
    return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return undefined;
  }
};

const [major = 0, minor = 0] = process.versions.node.split('.').map(Number);
add('Node.js', major > 22 || (major === 22 && minor >= 18), `v${process.versions.node}`, 'Install Node.js 22.18 or newer (see .nvmrc).');
add('Dependencies', existsSync(path.join(repoRoot, 'node_modules', '@playwright', 'test')), 'node_modules', 'Run: npm ci');
add('Browser', existsSync(chromium.executablePath()), 'Chromium for Playwright', 'Run: npx playwright install chromium');
add('git', run('git', ['--version']) !== undefined, run('git', ['--version']) ?? 'not found', 'Install git.');
add('GitHub CLI', run('gh', ['auth', 'status']) !== undefined, 'gh signed in', 'Install gh and run: gh auth login', false);

const envFile = path.join(homedir(), '.config', 'automan', '.env');
if (existsSync(envFile)) {
  const mode = (statSync(envFile).mode & 0o777).toString(8);
  add('Credentials file', mode === '600', `${envFile} (mode ${mode})`, `Run: chmod 600 ${envFile}`);
} else {
  add('Credentials file', false, `${envFile} not found`, 'Create it from .env.example (docs/01-setup/03-credentials.md).', false);
}

loadEnvFiles();
const profile = await loadProfile();
for (const [key, user] of Object.entries(profile.users)) {
  const missing = missingEnvFor(user);
  const names = [user.usernameEnv, user.passwordEnv].filter((n): n is string => Boolean(n));
  const lengths = names.map((n) => `${n} length ${(process.env[n] ?? '').length}`).join(', ');
  add(`Credentials: ${key}`, missing.length === 0, lengths, `Set ${missing.join(', ')} in ${envFile}`, false);
}
const session = authFile(profile.name, profile.defaultUser);
add('Saved session', existsSync(session), path.relative(repoRoot, session), 'Run: npm test (signs in and saves the session)', false);

console.log(`Doctor for app "${profile.name}"\n`);
for (const r of results) {
  const mark = r.ok ? 'ok  ' : r.required ? 'FAIL' : 'todo';
  console.log(`  [${mark}] ${r.name}: ${r.detail}${!r.ok && r.fix ? `\n         fix: ${r.fix}` : ''}`);
}
const failed = results.filter((r) => !r.ok && r.required).length;
const todo = results.filter((r) => !r.ok && !r.required).length;
console.log(`\n${failed === 0 ? 'Ready for public tests.' : `${failed} blocking problem(s).`}${todo > 0 ? ` ${todo} item(s) still needed for signed-in tests.` : ' Ready for signed-in tests.'}`);
process.exit(failed === 0 ? 0 : 1);
