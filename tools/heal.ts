/**
 * Self-healing for locators, in the open.
 *
 *   npm run heal:record   record a fingerprint of every page-object locator while it works
 *   npm run heal          check every locator against the live app; propose repairs; exit 1 if any is broken
 *   npm run heal -- --apply   also write the proposed repairs into the page objects
 *   npm run test:heal     prove the healer: simulate interface changes and real bugs, measure the outcome
 *
 * A broken locator never passes silently. The run stays red, and the repair is
 * a visible change to a page object that goes through the same gates and
 * review as any other change.
 */
import { chromium, type Browser, type Locator, type Page } from '@playwright/test';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { AppProfile } from '../src/core/app-profile.ts';
import { loadEnvFiles, loadProfile, repoRoot } from '../src/core/config/env.ts';
import type { PageObjectEntry } from '../src/core/pages/registry.ts';
import { fingerprint, pageBaseline, type Fingerprint } from './lib/fingerprint.ts';
import { ACCEPT_MARGIN, ACCEPT_SCORE, heal, type HealResult } from './lib/heal-engine.ts';
import { loadPlan, NoSessionError, openState, type StatePlan } from './lib/states.ts';

interface Recorded {
  key: string;
  pageObject: string;
  property: string;
  state: string;
  fingerprint: Fingerprint;
}

const TRUTH = 'data-heal-truth';

function isLocator(value: unknown): value is Locator {
  return typeof value === 'object' && value !== null && typeof (value as Locator).ariaSnapshot === 'function' && typeof (value as Locator).count === 'function';
}

function locatorsOf(entry: PageObjectEntry, page: Page): [string, Locator][] {
  return Object.entries(entry.create(page)).filter((pair): pair is [string, Locator] => isLocator(pair[1]));
}

/** Source expressions of a page object's locators, e.g. `page.getByRole('button', { name: 'Login' })`. */
function sourceExpressions(entry: PageObjectEntry): Map<string, string> {
  const source = readFileSync(path.join(repoRoot, entry.file), 'utf8');
  const found = new Map<string, string>();
  for (const match of source.matchAll(/this\.(\w+)\s*=\s*(page\.[^;]+);/g)) {
    if (match[1] && match[2]) found.set(match[1], match[2]);
  }
  return found;
}

async function loadRegistry(profile: AppProfile): Promise<PageObjectEntry[]> {
  const file = path.join(repoRoot, 'src', 'apps', profile.name, 'pages', 'index.ts');
  return ((await import(file)) as { pageObjects: PageObjectEntry[] }).pageObjects;
}

/** States that could not be opened in this run, so their locators were not checked. */
const skippedStates = new Set<string>();

async function withState<T>(browser: Browser, profile: AppProfile, plan: Map<string, StatePlan>, state: string, run: (page: Page) => Promise<T>): Promise<T | undefined> {
  let open;
  try {
    open = await openState(browser, profile, plan, state);
  } catch (error) {
    if (error instanceof NoSessionError) {
      skippedStates.add(state);
      console.warn(`  skipped state ${state}: ${error.message}`);
      return undefined;
    }
    throw error;
  }
  try {
    return await run(open.page);
  } finally {
    await open.context.close();
  }
}

type Baselines = Record<string, string[]>;

async function record(browser: Browser, profile: AppProfile, registry: PageObjectEntry[], plan: Map<string, StatePlan>): Promise<{ locators: Recorded[]; baselines: Baselines }> {
  const recorded = new Map<string, Recorded>();
  const baselines: Baselines = {};
  for (const entry of registry) {
    for (const state of entry.states) {
      await withState(browser, profile, plan, state, async (page) => {
        baselines[state] ??= await pageBaseline(page, profile.testIdAttribute);
        for (const [property, locator] of locatorsOf(entry, page)) {
          const key = `${entry.name}.${property}`;
          if (recorded.has(key) || (await locator.count()) !== 1) continue;
          recorded.set(key, { key, pageObject: entry.name, property, state, fingerprint: await fingerprint(locator, profile.testIdAttribute) });
        }
      });
    }
    for (const property of sourceExpressions(entry).keys()) {
      if (!recorded.has(`${entry.name}.${property}`)) console.warn(`  note: ${entry.name}.${property} was not found in any of its states (${entry.states.join(', ')})`);
    }
  }
  const locators = [...recorded.values()].sort((a, b) => a.key.localeCompare(b.key));
  const used = new Set(locators.map((r) => r.state));
  return { locators, baselines: Object.fromEntries(Object.entries(baselines).filter(([state]) => used.has(state)).sort(([a], [b]) => a.localeCompare(b))) };
}

function baselineOf(baselines: Baselines, state: string): ReadonlySet<string> {
  const keys = baselines[state];
  if (!keys) throw new Error(`No baseline recorded for state "${state}". Run: npm run heal:record`);
  return new Set(keys);
}

/** The page's other locators that still find exactly one element. */
async function working(locators: Map<string, Locator>, except: string): Promise<Locator[]> {
  const result: Locator[] = [];
  for (const [property, locator] of locators) {
    if (property !== except && (await locator.count()) === 1) result.push(locator);
  }
  return result;
}

// ---------------------------------------------------------------- check and repair

interface Finding {
  recorded: Recorded;
  file: string;
  before: string;
  result: HealResult;
}

async function check(browser: Browser, profile: AppProfile, registry: PageObjectEntry[], plan: Map<string, StatePlan>, recorded: Recorded[], baselines: Baselines): Promise<Finding[]> {
  const findings: Finding[] = [];
  for (const entry of registry) {
    const expressions = sourceExpressions(entry);
    const mine = recorded.filter((r) => r.pageObject === entry.name);
    for (const state of new Set(mine.map((r) => r.state))) {
      await withState(browser, profile, plan, state, async (page) => {
        const locators = new Map(locatorsOf(entry, page));
        for (const item of mine.filter((r) => r.state === state)) {
          const locator = locators.get(item.property);
          if (locator && (await locator.count()) === 1) continue;
          const before = expressions.get(item.property) ?? '(not found in source)';
          const result = await heal(page, item.fingerprint, profile.testIdAttribute, before.startsWith('page.getByTestId'), await working(locators, item.property), baselineOf(baselines, state));
          findings.push({ recorded: item, file: entry.file, before, result });
        }
      });
    }
  }
  return findings;
}

function applyRepairs(findings: Finding[]): number {
  let applied = 0;
  for (const finding of findings) {
    if (finding.result.outcome !== 'healed') continue;
    const file = path.join(repoRoot, finding.file);
    const source = readFileSync(file, 'utf8');
    const target = `this.${finding.recorded.property} = ${finding.before};`;
    if (!source.includes(target)) continue;
    writeFileSync(file, source.replace(target, `this.${finding.recorded.property} = ${finding.result.expression};`));
    applied += 1;
  }
  return applied;
}

function report(findings: Finding[], applied: boolean): string {
  const lines = ['# Healing report', '', `Locators broken: ${findings.length}. Repairs ${applied ? 'applied' : 'proposed'}: ${findings.filter((f) => f.result.outcome === 'healed').length}. Refused: ${findings.filter((f) => f.result.outcome === 'refused').length}.`, ''];
  for (const f of findings) {
    lines.push(`## ${f.recorded.key} (state \`${f.recorded.state}\`)`, '', `- File: \`${f.file}\``, `- Before: \`${f.before}\``);
    if (f.result.outcome === 'healed') {
      lines.push(`- After: \`${f.result.expression}\``, `- Method: ${f.result.method}`, `- What changed in the app: ${f.result.reason}`, `- Confidence: score ${f.result.score.toFixed(2)}, lead over the next element ${f.result.margin.toFixed(2)}`);
    } else {
      lines.push(`- **Not repaired.** ${f.result.reason}`, '- Next step: a person checks whether the app has a bug or the behavior changed on purpose.');
    }
    lines.push('');
  }
  return lines.join('\n');
}

// ---------------------------------------------------------------- proving the healer

interface Mutation {
  id: string;
  kind: 'interface' | 'bug';
  description: string;
  /** Runs in the page on the target element. Returns false when it does not apply to this element. */
  apply: (node: Element, attr: string) => boolean;
}

const rename = (node: Element, name: string): boolean => {
  if (node.hasAttribute('aria-label')) node.setAttribute('aria-label', name);
  else if (node.hasAttribute('placeholder')) node.setAttribute('placeholder', name);
  else if (node instanceof HTMLInputElement && ['submit', 'button'].includes(node.type)) node.value = name;
  else if (node.childElementCount === 0 && node.textContent.trim() !== '') node.textContent = name;
  else return false;
  return true;
};

const MUTATIONS: Mutation[] = [
  {
    id: 'test-id-suffix',
    kind: 'interface',
    description: 'Test id gets a version suffix',
    apply: (node, attr) => {
      const id = node.getAttribute(attr);
      if (!id) return false;
      node.setAttribute(attr, `${id}-v2`);
      return true;
    },
  },
  {
    id: 'test-id-replaced',
    kind: 'interface',
    description: 'Test id replaced by an unrelated one',
    apply: (node, attr) => {
      if (!node.getAttribute(attr)) return false;
      node.setAttribute(attr, 'ctl-7f3a');
      return true;
    },
  },
  {
    id: 'test-id-removed',
    kind: 'interface',
    description: 'Test id removed',
    apply: (node, attr) => {
      if (!node.getAttribute(attr)) return false;
      node.removeAttribute(attr);
      return true;
    },
  },
  {
    id: 'label-reworded-slightly',
    kind: 'interface',
    description: 'Visible label gets a small wording change',
    apply: (node) => {
      const current = node.getAttribute('aria-label') ?? node.getAttribute('placeholder') ?? (node instanceof HTMLInputElement ? node.value : node.textContent.trim());
      return current !== '' && rename(node, `${current} *`);
    },
  },
  { id: 'label-replaced', kind: 'interface', description: 'Visible label replaced by different words', apply: (node) => rename(node, 'Continue here') },
  {
    id: 'moved-into-wrapper',
    kind: 'interface',
    description: 'Element moved into a new container',
    apply: (node, attr) => {
      const wrapper = document.createElement('div');
      wrapper.setAttribute(attr, 'new-wrapper');
      node.replaceWith(wrapper);
      wrapper.append(node);
      return true;
    },
  },
  {
    id: 'both-id-and-label-replaced',
    kind: 'interface',
    description: 'Test id and label both replaced (hard case: little is left to recognise)',
    apply: (node, attr) => {
      if (!node.getAttribute(attr)) return false;
      node.setAttribute(attr, 'ctl-7f3a');
      return rename(node, 'Continue here');
    },
  },
  {
    id: 'bug-element-removed',
    kind: 'bug',
    description: 'Element is missing from the page',
    apply: (node) => {
      node.remove();
      return true;
    },
  },
  {
    id: 'bug-element-replaced',
    kind: 'bug',
    description: 'Element replaced by unrelated content',
    apply: (node, attr) => {
      const other = document.createElement('span');
      other.setAttribute(attr, 'promo-banner');
      other.textContent = 'Special offer today';
      node.replaceWith(other);
      return true;
    },
  },
];

interface Trial {
  locator: string;
  mutation: string;
  kind: Mutation['kind'];
  outcome: 'healed-correctly' | 'healed-WRONG' | 'refused' | 'refused-nothing-to-locate-by' | 'locator-still-works' | 'not-applicable';
  detail: string;
}

async function prove(browser: Browser, profile: AppProfile, registry: PageObjectEntry[], plan: Map<string, StatePlan>, recorded: Recorded[], baselines: Baselines): Promise<Trial[]> {
  const trials: Trial[] = [];
  for (const item of recorded) {
    const entry = registry.find((e) => e.name === item.pageObject);
    if (!entry) continue;
    const before = sourceExpressions(entry).get(item.property) ?? '';
    for (const mutation of MUTATIONS) {
      const trial = await withState(browser, profile, plan, item.state, async (page): Promise<Trial> => {
        const base = { locator: item.key, mutation: mutation.id, kind: mutation.kind };
        const original = new Map(locatorsOf(entry, page)).get(item.property);
        if (!original || (await original.count()) !== 1) return { ...base, outcome: 'not-applicable', detail: 'locator not present before the change' };
        await original.evaluate((node, truth) => {
          node.setAttribute(truth, '1');
        }, TRUTH);
        const applied = await page.evaluate(
          ({ source, truth, attr }) => {
            const node = document.querySelector(`[${truth}]`);
            // eslint-disable-next-line @typescript-eslint/no-implied-eval, @typescript-eslint/no-unsafe-call -- our own mutation, sent to the page as text
            return node ? (new Function(`return (${source})`)() as (n: Element, a: string) => boolean)(node, attr) : false;
          },
          { source: mutation.apply.toString().replace(/\brename\(/g, `(${rename.toString()})(`), truth: TRUTH, attr: profile.testIdAttribute },
        );
        if (!applied) return { ...base, outcome: 'not-applicable', detail: 'change does not apply to this element' };
        if ((await original.count()) === 1) return { ...base, outcome: 'locator-still-works', detail: 'no repair needed' };

        const others = await working(new Map(locatorsOf(entry, page)), item.property);
        const result = await heal(page, item.fingerprint, profile.testIdAttribute, before.startsWith('page.getByTestId'), others, baselineOf(baselines, item.state));
        if (result.outcome === 'refused') {
          // After some changes the element has no test id and no role and name of its own.
          // No locator this framework accepts can find it, so refusing is the right answer.
          const truth = page.locator(`[${TRUTH}]`);
          const left = mutation.kind === 'interface' && (await truth.count()) === 1 ? await fingerprint(truth, profile.testIdAttribute) : undefined;
          const nothingLeft = left !== undefined && left.testId === '' && (left.role === '' || left.name === '');
          return nothingLeft
            ? { ...base, outcome: 'refused-nothing-to-locate-by', detail: 'The element is still there but has no test id and no role and name. Ask the developers for a test id.' }
            : { ...base, outcome: 'refused', detail: result.reason };
        }
        // eslint-disable-next-line @typescript-eslint/no-implied-eval, @typescript-eslint/no-unsafe-call -- expression produced by our own engine
        const healed = new Function('page', `return ${result.expression}`)(page) as Locator;
        const isTruth = (await healed.count()) === 1 && (await healed.getAttribute(TRUTH)) === '1';
        return { ...base, outcome: isTruth ? 'healed-correctly' : 'healed-WRONG', detail: `${result.expression} (by ${result.method}, score ${result.score.toFixed(2)}, lead ${result.margin.toFixed(2)})` };
      });
      if (trial) trials.push(trial);
    }
  }
  return trials;
}

function proofReport(trials: Trial[]): { text: string; ok: boolean } {
  const counted = trials.filter((t) => t.outcome !== 'not-applicable' && t.outcome !== 'locator-still-works');
  const unlocatable = counted.filter((t) => t.outcome === 'refused-nothing-to-locate-by').length;
  const ui = counted.filter((t) => t.kind === 'interface' && t.outcome !== 'refused-nothing-to-locate-by');
  const bugs = counted.filter((t) => t.kind === 'bug');
  const healed = ui.filter((t) => t.outcome === 'healed-correctly').length;
  const wrong = counted.filter((t) => t.outcome === 'healed-WRONG').length;
  const bugsHealed = bugs.filter((t) => t.outcome !== 'refused').length;
  const rate = ui.length === 0 ? 0 : Math.round((healed / ui.length) * 100);
  const ok = wrong === 0 && bugsHealed === 0 && rate >= 80;
  const lines = [
    '# Healer proof',
    '',
    `Acceptance: score at least ${ACCEPT_SCORE}, lead at least ${ACCEPT_MARGIN}.`,
    '',
    '| Measure | Result | Target |',
    '|---|---|---|',
    `| Interface changes repaired correctly | ${healed} of ${ui.length} (${rate}%) | at least 80% |`,
    `| Interface changes refused because nothing is left to locate the element by | ${unlocatable} | reported, not counted above |`,
    `| Repairs pointing at the wrong element | ${wrong} | 0 |`,
    `| Real bugs "repaired" away | ${bugsHealed} of ${bugs.length} | 0 |`,
    '',
    '| Locator | Change | Kind | Outcome | Detail |',
    '|---|---|---|---|---|',
    ...trials.map((t) => `| ${t.locator} | ${t.mutation} | ${t.kind} | ${t.outcome} | ${t.detail.replace(/\|/g, '/')} |`),
    '',
  ];
  return { text: lines.join('\n'), ok };
}

// ---------------------------------------------------------------- entry point

loadEnvFiles();
const mode = process.argv[2] ?? 'check';
const profile = await loadProfile();
const registry = await loadRegistry(profile);
const { byId: plan } = loadPlan(profile);
const fingerprintFile = path.join(repoRoot, 'knowledge', profile.name, 'fingerprints.json');
const outDir = path.join(repoRoot, '.automan');
mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
try {
  if (mode === 'record') {
    const { locators: recorded, baselines } = await record(browser, profile, registry, plan);
    writeFileSync(fingerprintFile, JSON.stringify({ app: profile.name, locators: recorded, baselines }, null, 2) + '\n');
    console.log(`Recorded ${recorded.length} locator fingerprint(s) into ${path.relative(repoRoot, fingerprintFile)}`);
  } else {
    if (!existsSync(fingerprintFile)) throw new Error('No fingerprints yet. Run: npm run heal:record');
    const { locators: recorded, baselines = {} } = JSON.parse(readFileSync(fingerprintFile, 'utf8')) as { locators: Recorded[]; baselines?: Baselines };
    if (mode === 'prove') {
      const { text, ok } = proofReport(await prove(browser, profile, registry, plan, recorded, baselines));
      writeFileSync(path.join(outDir, 'heal-proof.md'), text);
      console.log(text.split('\n').slice(4, 10).join('\n'));
      console.log(`\nFull table: .automan/heal-proof.md\n${ok ? 'Healer proof passed.' : 'Healer proof FAILED.'}`);
      process.exitCode = ok ? 0 : 1;
    } else {
      const findings = await check(browser, profile, registry, plan, recorded, baselines);
      const apply = process.argv.includes('--apply');
      const applied = apply ? applyRepairs(findings) : 0;
      writeFileSync(path.join(outDir, 'heal-report.md'), report(findings, apply));
      const unchecked = recorded.filter((r) => skippedStates.has(r.state)).length;
      if (findings.length === 0) {
        console.log(
          unchecked === 0
            ? `All ${recorded.length} locator(s) still find their element.`
            : `${recorded.length - unchecked} of ${recorded.length} locator(s) still find their element. ${unchecked} locator(s) NOT checked: no saved session.`,
        );
      } else {
        console.log(report(findings, apply));
        if (apply) console.log(`Applied ${applied} repair(s). Run the gates, then open a pull request with .automan/heal-report.md.`);
        process.exitCode = 1;
      }
    }
  }
} finally {
  await browser.close();
}
