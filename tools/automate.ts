/**
 * Start the story-to-pull-request pipeline without a person at the keyboard.
 *
 *   npm run automate -- US-012                 run the `automate` skill headless for an approved story
 *   npm run automate -- US-012 --budget 8      spending cap in US dollars (default 5)
 *   npm run automate -- US-012 --dry-run       check the preconditions and print the command only
 *
 * The tool refuses a story that a person has not approved. It records cost,
 * duration and the outcome in .automan/runs/<story>.run.json so that time and
 * cost per story can be measured.
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { activeAppName, repoRoot } from '../src/core/config/env.ts';
import { loadStories } from './lib/stories.ts';

const id = process.argv[2];
const flag = (name: string): string | undefined => {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
};
const budget = flag('--budget') ?? '5';
const dryRun = process.argv.includes('--dry-run');
const app = activeAppName();

if (!id || !/^US-\d+$/.test(id)) {
  console.error('Usage: npm run automate -- US-NNN [--budget dollars] [--dry-run]');
  process.exit(2);
}
const story = loadStories(app).find((s) => s.id === id);
if (!story) {
  console.error(`No story ${id} in stories/${app}/.`);
  process.exit(2);
}
if (story.status !== 'approved') {
  console.error(`${id} is "${story.status}", not "approved". A person approves a story by setting status: approved in ${story.file}.`);
  process.exit(2);
}

const args = ['-p', `/automate ${id}`, '--max-budget-usd', budget, '--output-format', 'json', '--permission-mode', 'acceptEdits'];
console.log(`claude ${args.map((a) => (a.includes(' ') ? JSON.stringify(a) : a)).join(' ')}`);
if (dryRun) process.exit(0);

const started = Date.now();
const result = spawnSync('claude', args, { cwd: repoRoot, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, env: { ...process.env, APP: app } });
let outcome: { total_cost_usd?: number; is_error?: boolean; num_turns?: number; result?: string } = {};
try {
  outcome = JSON.parse(result.stdout) as typeof outcome;
} catch {
  outcome = { is_error: true, result: result.stderr.slice(0, 2000) || 'no JSON output' };
}
const record = {
  story: id,
  app,
  startedAt: new Date(started).toISOString(),
  minutes: Math.round((Date.now() - started) / 6000) / 10,
  estimatedCostUsd: outcome.total_cost_usd ?? null,
  turns: outcome.num_turns ?? null,
  failed: Boolean(outcome.is_error) || result.status !== 0,
};
mkdirSync(path.join(repoRoot, '.automan', 'runs'), { recursive: true });
writeFileSync(path.join(repoRoot, '.automan', 'runs', `${id}.run.json`), JSON.stringify(record, null, 2) + '\n');
console.log(JSON.stringify(record, null, 2));
console.log(outcome.result ?? '');
process.exit(record.failed ? 1 : 0);
