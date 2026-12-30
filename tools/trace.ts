/**
 * Traceability gate: every acceptance criterion has a Gherkin scenario and a
 * test, and every test tag points at a real criterion.
 *
 * Run: npm run trace     Writes .automan/trace.md. Exits 1 on a gap.
 * A criterion may be declared `pending` in its story, with a reason; it is
 * reported, and fails only with --strict.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { activeAppName, repoRoot } from '../src/core/config/env.ts';
import { listTests } from './lib/pw-json.ts';
import { loadStories } from './lib/stories.ts';

const strict = process.argv.includes('--strict');
const app = activeAppName();
const stories = loadStories(app);
const tests = listTests().filter((t) => t.project !== 'setup' && !t.tags.includes('@seed'));
const known = new Set(stories.flatMap((s) => s.criteria.map((c) => c.tag)));
const problems: string[] = [];
let pending = 0;

const lines = [`# Traceability: ${app}`, '', '| Story | Criterion | Scenarios | Tests | Status |', '|---|---|---|---|---|'];
for (const story of stories) {
  for (const criterion of story.criteria) {
    const covering = [...new Set(tests.filter((t) => t.tags.includes(criterion.tag)).map((t) => `${t.file}:${t.line}`))];
    let status = 'covered';
    if (criterion.pending !== '') {
      status = `pending: ${criterion.pending}`;
      pending += 1;
      if (covering.length > 0) status = 'covered (remove the pending note)';
    } else if (criterion.scenarios.length === 0) {
      status = 'NO SCENARIO';
      problems.push(`${criterion.tag} has no Gherkin scenario`);
    } else if (covering.length === 0) {
      status = 'NO TEST';
      problems.push(`${criterion.tag} has no test`);
    }
    lines.push(`| ${story.id} (${story.status}) | ${criterion.id}: ${criterion.text} | ${criterion.scenarios.length} | ${covering.join('<br>') || '-'} | ${status} |`);
  }
}
const storyTag = /^@US-\d+-AC\d+$/;
for (const test of tests) {
  for (const tag of test.tags.filter((t) => storyTag.test(t))) {
    if (!known.has(tag)) problems.push(`${test.file}:${test.line} is tagged ${tag}, which is not a criterion of any story`);
  }
  if (!test.tags.some((t) => storyTag.test(t))) problems.push(`${test.file}:${test.line} "${test.title}" is not linked to any acceptance criterion`);
}

mkdirSync(path.join(repoRoot, '.automan'), { recursive: true });
writeFileSync(path.join(repoRoot, '.automan', 'trace.md'), lines.join('\n') + '\n');
const total = stories.reduce((n, s) => n + s.criteria.length, 0);
console.log(lines.join('\n'));
console.log(`\n${stories.length} story(ies), ${total} criteria, ${pending} pending, ${[...new Set(problems)].length} gap(s).`);
for (const problem of new Set(problems)) console.error(`  gap: ${problem}`);
if (problems.length > 0 || (strict && pending > 0)) process.exit(1);
