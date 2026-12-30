/** Run Playwright with the JSON reporter and return one flat record per test. */
import { spawnSync } from 'node:child_process';
import { repoRoot } from '../../src/core/config/env.ts';

export interface TestRecord {
  id: string;
  title: string;
  file: string;
  line: number;
  project: string;
  tags: string[];
  /** 'passed' | 'failed' | 'skipped' | 'listed' (when only listing) */
  outcome: string;
}

interface JsonSpec {
  title: string;
  file: string;
  line: number;
  tags: string[];
  tests: { projectName: string; status?: string; results: { status: string }[] }[];
}
interface JsonSuite {
  title: string;
  specs?: JsonSpec[];
  suites?: JsonSuite[];
}

function flatten(suite: JsonSuite, trail: string[], out: TestRecord[]): void {
  const here = suite.title && !suite.title.endsWith('.ts') ? [...trail, suite.title] : trail;
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests) {
      const last = test.results.at(-1)?.status;
      const outcome = test.results.length === 0 ? 'listed' : last === 'passed' ? 'passed' : last === 'skipped' ? 'skipped' : 'failed';
      out.push({
        id: `${spec.file}:${spec.line}:${test.projectName}`,
        title: [...here, spec.title].join(' > '),
        file: spec.file,
        line: spec.line,
        project: test.projectName,
        tags: spec.tags.map((t) => (t.startsWith('@') ? t : `@${t}`)),
        outcome,
      });
    }
  }
  for (const child of suite.suites ?? []) flatten(child, here, out);
}

export function runPlaywright(args: string[], env: Record<string, string> = {}): TestRecord[] {
  const result = spawnSync('npx', ['playwright', 'test', ...args, '--reporter=json'], {
    cwd: repoRoot,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    env: { ...process.env, ...env, PLAYWRIGHT_HTML_OPEN: 'never' },
  });
  const start = result.stdout.indexOf('{');
  if (start < 0) throw new Error(`Playwright produced no JSON.\n${result.stderr.slice(0, 2000)}`);
  const report = JSON.parse(result.stdout.slice(start)) as { suites: JsonSuite[]; errors?: { message: string }[] };
  if (report.errors && report.errors.length > 0 && report.suites.length === 0) {
    throw new Error(`Playwright could not load the tests: ${report.errors[0]?.message ?? ''}`);
  }
  const records: TestRecord[] = [];
  for (const suite of report.suites) flatten(suite, [], records);
  return records;
}

export function listTests(): TestRecord[] {
  return runPlaywright(['--list']);
}
