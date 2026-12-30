/**
 * Run every quality gate and write one evidence report a QE can judge
 * without reading code: .automan/evidence.md
 *
 *   npm run gates                       all gates, whole suite
 *   npm run gates -- --story US-001     stability check limited to one story's tests
 *   npm run gates -- --base origin/main compare against another branch (default origin/main)
 *
 * Gates never stop early, so one run shows everything that is wrong.
 * Exit code 1 when any gate fails.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { authFile, loadEnvFiles, loadProfile, repoRoot } from '../src/core/config/env.ts';

const arg = (name: string): string | undefined => {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
};
const story = arg('--story');
const base = arg('--base') ?? 'origin/main';
const REPEAT = 10;

loadEnvFiles();
const profile = await loadProfile();
const haveSession = existsSync(authFile(profile.name, profile.defaultUser));
const scope = haveSession ? [] : ['--project=public'];

interface GateResult {
  name: string;
  rule: string;
  passed: boolean;
  seconds: number;
  summary: string;
}

function run(command: string, args: string[]): { ok: boolean; output: string; seconds: number } {
  const started = Date.now();
  const result = spawnSync(command, args, { cwd: repoRoot, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, env: { ...process.env, PLAYWRIGHT_HTML_OPEN: 'never' } });
  const output = `${result.stdout}\n${result.stderr}`.replace(/\(node:\d+\) ExperimentalWarning[^\n]*\n|\(Use `node --trace-warnings[^\n]*\n/g, '');
  return { ok: result.status === 0, output, seconds: Math.round((Date.now() - started) / 1000) };
}

const lastLine = (output: string, pattern: RegExp): string => output.split('\n').filter((line) => pattern.test(line)).at(-1)?.trim() ?? '';
const results: GateResult[] = [];
const gate = (name: string, rule: string, command: string, args: string[], summarise: (output: string, ok: boolean) => string): void => {
  process.stdout.write(`- ${name} ... `);
  const { ok, output, seconds } = run(command, args);
  const summary = summarise(output, ok) || (ok ? 'passed' : output.trim().split('\n').slice(-3).join(' / '));
  results.push({ name, rule, passed: ok, seconds, summary });
  console.log(`${ok ? 'passed' : 'FAILED'} (${seconds}s)`);
};

/** Assertions may be added, never weakened: no removed `expect`, no new skip, in tests that already existed. */
function protectedAssertions(): GateResult {
  const started = Date.now();
  const diff = spawnSync('git', ['diff', '--unified=0', `${base}...HEAD`, '--', 'tests'], { cwd: repoRoot, encoding: 'utf8' });
  const working = spawnSync('git', ['diff', '--unified=0', 'HEAD', '--', 'tests'], { cwd: repoRoot, encoding: 'utf8' });
  if (diff.status !== 0) {
    // Locally a missing base is tolerated. In CI it means the gate did not run, so it fails.
    return { name: 'Protected assertions', rule: 'No assertion removed, no test skipped', passed: !process.env.CI, seconds: 0, summary: `no base "${base}" to compare with; nothing checked` };
  }
  const findings: string[] = [];
  let file = '';
  let isNew = false;
  for (const line of `${diff.stdout}\n${working.stdout}`.split('\n')) {
    if (line.startsWith('diff --git')) {
      file = line.split(' b/')[1] ?? '';
      isNew = false;
    } else if (line.startsWith('new file mode')) isNew = true;
    else if (!isNew && /^-(?!--).*\bexpect(\.\w+)*\(/.test(line)) findings.push(`${file}: assertion removed or changed: ${line.slice(1).trim()}`);
    else if (/^\+(?!\+\+).*\b(test|it|describe)\.(skip|fixme|fail)\b/.test(line)) findings.push(`${file}: test switched off: ${line.slice(1).trim()}`);
  }
  return {
    name: 'Protected assertions',
    rule: 'No assertion removed, no test skipped',
    passed: findings.length === 0,
    seconds: Math.round((Date.now() - started) / 1000),
    summary: findings.length === 0 ? `no assertion weakened compared with ${base}` : findings.join('<br>'),
  };
}

console.log(`Gates for app "${profile.name}"${story ? `, story ${story}` : ''}${haveSession ? '' : ' (public tests only: no saved session)'}`);
gate('Static checks', 'Types, lint, shell boundary and knowledge files are clean', 'npm', ['run', '-s', 'check'], (o) => lastLine(o, /Knowledge check/));
// This run also writes the HTML report; later gates use other reporters and leave it alone.
gate('Tests', 'Every test passes', 'npx', ['playwright', 'test', ...scope, '--reporter=line,html'], (o) => lastLine(o, /\d+ (passed|failed|flaky)/));
gate(
  'Stability',
  `${REPEAT} runs in a row with no retry`,
  'npx',
  ['playwright', 'test', ...scope, ...(haveSession ? [] : ['--no-deps']), ...(story ? ['--grep', `@${story}-`] : []), `--repeat-each=${REPEAT}`, '--retries=0', '--reporter=line'],
  (o) => lastLine(o, /\d+ (passed|failed|flaky)/),
);
gate('Traceability', 'Every criterion has a scenario and a test', 'npm', ['run', '-s', 'trace'], (o) => lastLine(o, /story\(ies\)/));
gate('Fault check', 'Every test fails when its behavior is broken', 'npm', ['run', '-s', 'test:faults'], (o) => lastLine(o, /Tests proven able to fail|Fault check FAILED/));
results.push(protectedAssertions());
console.log(`- Protected assertions ... ${results.at(-1)?.passed ? 'passed' : 'FAILED'}`);
gate('Locators', 'Every page-object locator finds its element', 'npm', ['run', '-s', 'heal'], (o) => lastLine(o, /locator\(s\)|Locators broken/));
gate('No secrets in artifacts', 'Reports and traces contain no secret value', 'npm', ['run', '-s', 'scan:artifacts'], (o) => lastLine(o, /Artifact scan/));

const read = (file: string): string => (existsSync(path.join(repoRoot, '.automan', file)) ? readFileSync(path.join(repoRoot, '.automan', file), 'utf8') : '_not produced_\n');
const allPassed = results.every((r) => r.passed);
const commit = spawnSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: repoRoot, encoding: 'utf8' }).stdout.trim();
const report = [
  `# Evidence report: ${profile.displayName}${story ? `, ${story}` : ''}`,
  '',
  `**Verdict: ${allPassed ? 'all gates passed' : 'NOT READY: at least one gate failed'}.** Commit \`${commit}\`.`,
  haveSession ? '' : '\n> Signed-in tests were not run: no saved session on this machine. Only tests of public pages are covered below.\n',
  '## Gates',
  '',
  '| Gate | Rule | Result | Detail | Time |',
  '|---|---|---|---|---|',
  ...results.map((r) => `| ${r.name} | ${r.rule} | ${r.passed ? 'passed' : '**FAILED**'} | ${r.summary.replace(/\|/g, '/')} | ${r.seconds}s |`),
  '',
  '## How to read this',
  '',
  '- **Static checks:** the code compiles, follows the lint rules, the shell names no application, and the knowledge files match their evidence.',
  '- **Tests:** one normal run of every test. The HTML report in `playwright-report/` is from this run.',
  '- **Stability:** the same tests repeated with no retry. One failure in any repeat means the test is flaky.',
  '- **Traceability:** which test covers each acceptance criterion. A criterion marked pending has no test yet, with the reason.',
  '- **Fault check:** each test fails when its behavior is deliberately broken. A test that survives a fault protects nothing. Each fault runs only the tests of the criteria it names.',
  '- **Protected assertions:** no existing check was removed or switched off to get a pass.',
  '- **Locators:** every element the page objects look for is still found in the live application.',
  '- **No secrets in artifacts:** reports and traces contain no password value. With no password set on this machine, there is nothing to search for.',
  '- Tests tagged `@seed` are starting templates for generated tests. They run, but are not tied to a criterion and are left out of traceability and the fault check.',
  '',
  read('trace.md').replace(/^# /, '## '),
  read('faults.md').replace(/^# /, '## ').replace(/^## Unproven/m, '### Unproven'),
].join('\n');
mkdirSync(path.join(repoRoot, '.automan'), { recursive: true });
writeFileSync(path.join(repoRoot, '.automan', 'evidence.md'), report);
console.log(`\n${allPassed ? 'All gates passed.' : 'At least one gate FAILED.'} Evidence report: .automan/evidence.md`);
process.exit(allPassed ? 0 : 1);
