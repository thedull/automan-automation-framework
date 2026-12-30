/**
 * Fault check gate: prove that tests fail when the behavior they protect is broken.
 *
 * Switches on one deliberate fault at a time (src/apps/<app>/faults.ts) and runs
 * the tests tagged with the criteria that fault must break. Every one of them
 * must fail. A test that still passes is a "survivor": it protects nothing.
 * A test that no fault targets is "unproven".
 *
 * Run: npm run test:faults     Writes .automan/faults.md. Exits 1 on survivors or unproven tests.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { loadFaults } from '../src/core/fixtures/base.ts';
import { authFile, loadEnvFiles, loadProfile, repoRoot } from '../src/core/config/env.ts';
import { listTests, runPlaywright } from './lib/pw-json.ts';

loadEnvFiles();
const profile = await loadProfile();
const faults = await loadFaults(profile.name);
const haveSession = existsSync(authFile(profile.name, profile.defaultUser));
const all = listTests().filter((t) => t.project !== 'setup' && !t.tags.includes('@seed'));
const runnable = all.filter((t) => t.project === 'public' || haveSession);
const skippedForSession = all.length - runnable.length;

const killedBy = new Map<string, string[]>();
const survivors: string[] = [];
const rows: string[] = [];
for (const fault of faults) {
  if (fault.user && !existsSync(authFile(profile.name, fault.user))) {
    rows.push(`| ${fault.id} | - | - | skipped: no saved session for user "${fault.user}" |`);
    continue;
  }
  const targets = runnable.filter((t) => t.tags.some((tag) => fault.kills.includes(tag)));
  if (targets.length === 0) {
    rows.push(`| ${fault.id} | 0 | - | no runnable test carries ${fault.kills.join(', ')} |`);
    continue;
  }
  const projects = [...new Set(targets.map((t) => t.project))];
  const grep = fault.kills.map((t) => t.replace(/[-@]/g, '\\$&') + '(?!\\d)').join('|');
  const results = runPlaywright(['--grep', grep, '--retries=0', ...projects.map((p) => `--project=${p}`), ...(projects.includes('public') && projects.length === 1 ? ['--no-deps'] : [])], { FAULT: fault.id });
  const alive: string[] = [];
  for (const target of targets) {
    const result = results.find((r) => r.id === target.id);
    if (result?.outcome === 'failed') killedBy.set(target.id, [...(killedBy.get(target.id) ?? []), fault.id]);
    else alive.push(`${target.file}:${target.line} "${target.title}" (${result?.outcome ?? 'did not run'})`);
  }
  for (const a of alive) survivors.push(`${fault.id}: ${a}`);
  rows.push(`| ${fault.id} | ${targets.length} | ${targets.length - alive.length} | ${alive.length === 0 ? 'all failed, as they must' : `SURVIVED: ${alive.join('; ')}`} |`);
}
const unproven = runnable.filter((t) => !killedBy.has(t.id));

const lines = [
  `# Fault check: ${profile.name}`,
  '',
  `Tests proven able to fail: ${runnable.length - unproven.length} of ${runnable.length}.${skippedForSession > 0 ? ` Not checked: ${skippedForSession} signed-in test(s), no saved session.` : ''}`,
  '',
  '| Fault | Tests targeted | Tests that failed | Result |',
  '|---|---|---|---|',
  ...rows,
  '',
  ...(unproven.length > 0 ? ['## Unproven tests (no fault makes them fail)', '', ...unproven.map((t) => `- ${t.file}:${t.line} "${t.title}" ${t.tags.join(' ')}`), ''] : []),
];
mkdirSync(path.join(repoRoot, '.automan'), { recursive: true });
writeFileSync(path.join(repoRoot, '.automan', 'faults.md'), lines.join('\n'));
console.log(lines.join('\n'));
if (survivors.length > 0 || unproven.length > 0) {
  console.error(`Fault check FAILED: ${survivors.length} survivor(s), ${unproven.length} unproven test(s).`);
  process.exit(1);
}
console.log('Fault check passed.');
