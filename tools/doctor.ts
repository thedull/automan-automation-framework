/**
 * Checks that this machine is ready, and names the fix for anything that is not.
 * Prints variable names and value lengths only, never values.
 * Run: npm run doctor
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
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
// Tool servers the agents need (.mcp.json). The agent asks its user to approve each one once;
// until then the planner, generator and healer agents have no browser.
const serversFile = path.join(repoRoot, '.mcp.json');
if (existsSync(serversFile)) {
  const servers = Object.keys((JSON.parse(readFileSync(serversFile, 'utf8')) as { mcpServers?: Record<string, unknown> }).mcpServers ?? {});
  console.log('\nFor the agent pipeline (not needed to run tests):');
  for (const server of servers) {
    const status = run('claude', ['mcp', 'get', server]);
    const fix = 'docs/01-setup/06-agent-tools.md';
    if (status === undefined) console.log(`  [todo] Agent tool server "${server}": could not ask Claude Code\n         fix: ${fix}`);
    else if (/pending approval/i.test(status)) console.log(`  [todo] Agent tool server "${server}": waiting for your approval\n         fix: ${fix}`);
    else if (/connected/i.test(status)) console.log(`  [ok  ] Agent tool server "${server}": approved and connected`);
    else console.log(`  [todo] Agent tool server "${server}": approved but not connected\n         fix: ${fix}`);
  }
}

const failed = results.filter((r) => !r.ok && r.required).length;
const todo = results.filter((r) => !r.ok && !r.required).length;
console.log(`\n${failed === 0 ? 'Ready for public tests.' : `${failed} blocking problem(s).`}${todo > 0 ? ` ${todo} item(s) still needed for signed-in tests.` : ' Ready for signed-in tests.'}`);
process.exit(failed === 0 ? 0 : 1);
