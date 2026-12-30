/**
 * Shared by the explorer and the healer: read an exploration plan and open a
 * browser page in any of its states.
 */
import { selectors, type Browser, type BrowserContext, type Locator, type Page } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import type { AppProfile } from '../../src/core/app-profile.ts';
import { authFile, repoRoot, resolveBaseURL } from '../../src/core/config/env.ts';
import { installHostGuard, type BlockedRequest } from '../../src/core/guards/host-guard.ts';

export interface Target {
  role?: string;
  name?: string;
  exact?: boolean;
  testId?: string;
  label?: string;
  text?: string;
  /** Zero-based position, when several elements share the same role and name. */
  nth?: number;
}
export type Step =
  | { click: Target }
  | { fill: Target & { value: string } }
  | { select: Target & { option: string } }
  | { goto: string }
  | { press: string };

export interface StatePlan {
  id: string;
  description?: string;
  /** A user key from the app profile, or "none". Inherited from `from` when omitted. */
  auth?: string;
  /** Start path. Inherited from `from` when omitted. */
  path?: string;
  /** Start from another state's end point, then apply `steps`. */
  from?: string;
  steps?: Step[];
}

function locateAll(page: Page, target: Target): Locator {
  if (target.testId) return page.getByTestId(target.testId);
  if (target.role) {
    return page.getByRole(target.role as Parameters<Page['getByRole']>[0], {
      ...(target.name === undefined ? {} : { name: target.name }),
      exact: target.exact ?? true,
    });
  }
  if (target.label) return page.getByLabel(target.label, { exact: target.exact ?? true });
  if (target.text) return page.getByText(target.text, { exact: target.exact ?? true });
  throw new Error(`Step target needs role, testId, label or text: ${JSON.stringify(target)}`);
}

export function locate(page: Page, target: Target): Locator {
  const all = locateAll(page, target);
  return target.nth === undefined ? all : all.nth(target.nth);
}

export async function runStep(page: Page, step: Step): Promise<void> {
  if ('click' in step) await locate(page, step.click).click();
  else if ('fill' in step) await locate(page, step.fill).fill(step.fill.value);
  else if ('select' in step) await locate(page, step.select).selectOption(step.select.option);
  else if ('goto' in step) await page.goto(step.goto);
  else await page.keyboard.press(step.press);
}

/** Flatten `from` chains into one auth, one start path and the full step list. */
export function resolve(plan: Map<string, StatePlan>, id: string, seen: string[] = []): Required<Pick<StatePlan, 'auth' | 'path'>> & { steps: Step[] } {
  const state = plan.get(id);
  if (!state) throw new Error(`Unknown state "${id}" (referenced by ${seen.at(-1) ?? 'plan'})`);
  if (seen.includes(id)) throw new Error(`Circular "from": ${[...seen, id].join(' -> ')}`);
  const base = state.from ? resolve(plan, state.from, [...seen, id]) : { auth: 'none', path: '/', steps: [] as Step[] };
  return {
    auth: state.auth ?? base.auth,
    path: state.path ?? base.path,
    steps: state.path ? (state.steps ?? []) : [...base.steps, ...(state.steps ?? [])],
  };
}

export function loadPlan(profile: AppProfile): { states: StatePlan[]; byId: Map<string, StatePlan> } {
  const file = path.join(repoRoot, 'knowledge', profile.name, 'explore.plan.yaml');
  const states = (parse(readFileSync(file, 'utf8')) as { states: StatePlan[] }).states;
  const byId = new Map(states.map((s) => [s.id, s]));
  if (byId.size !== states.length) throw new Error('Duplicate state ids in explore plan');
  return { states, byId };
}

/**
 * Wait until the page stops changing: two consecutive reads of the address and
 * the accessibility tree agree. Client-side navigation fires no load event, so
 * without this a state can be captured halfway through a route change.
 * `quietMs` is how long the page must stay unchanged; free discovery uses a longer
 * time so that a passing busy message ("Saving...") is not taken for a state.
 */
/** A progress bar, or a status message that says loading. */
const BUSY = /^\s*- (progressbar\b|status "[^"]*(loading|please wait)[^"]*")/im;

export async function settle(page: Page, timeoutMs = 10_000, quietMs = 150): Promise<void> {
  const read = async (): Promise<string> => page.url() + '\n' + (await page.locator('body').ariaSnapshot());
  const deadline = Date.now() + timeoutMs;
  let previous = await read();
  let since = Date.now();
  while (Date.now() < deadline) {
    await new Promise((done) => setTimeout(done, 150));
    const current = await read();
    // A page that says it is busy is not done, however still it looks.
    const busy = BUSY.test(current) || (await page.locator('[aria-busy="true"]:visible').count()) > 0;
    if (current !== previous || busy) {
      previous = current;
      since = Date.now();
    } else if (Date.now() - since >= quietMs) return;
  }
  throw new Error(`Page did not settle within ${String(timeoutMs)} ms (still changing, or still showing a busy indicator)`);
}

export interface OpenState {
  context: BrowserContext;
  page: Page;
  auth: string;
  blocked: BlockedRequest[];
}

export class NoSessionError extends Error {}

/**
 * Sign in again when the saved session is older than the app says sessions last.
 * Runs the tests' own setup project, so there is one way to sign in.
 */
function refreshSessionIfStale(profile: AppProfile, file: string): void {
  const maxAge = profile.sessionMaxAgeMinutes;
  if (maxAge === undefined) return;
  if ((Date.now() - statSync(file).mtimeMs) / 60_000 < maxAge) return;
  const run = spawnSync('npx', ['playwright', 'test', '--project=setup', '--reporter=dot'], { cwd: repoRoot, stdio: 'ignore' });
  if (run.status !== 0) throw new NoSessionError(`the saved session expired and signing in again failed (run: npx playwright test --project=setup)`);
}

/** Open a fresh context, go to the state's start path and replay its steps. The caller closes the context. */
export async function openState(browser: Browser, profile: AppProfile, plan: Map<string, StatePlan>, id: string, actionTimeoutMs?: number): Promise<OpenState> {
  selectors.setTestIdAttribute(profile.testIdAttribute);
  const { auth, path: startPath, steps } = resolve(plan, id);
  let storageState: string | undefined;
  if (auth !== 'none') {
    storageState = authFile(profile.name, auth);
    if (!existsSync(storageState)) throw new NoSessionError(`no saved session for user "${auth}" (run the tests once to sign in)`);
    refreshSessionIfStale(profile, storageState);
  }
  const context = await browser.newContext({
    baseURL: resolveBaseURL(profile),
    viewport: { width: 1280, height: 800 },
    ...(storageState ? { storageState } : {}),
  });
  try {
    const blocked = await installHostGuard(context, profile.allowedHosts);
    const page = await context.newPage();
    if (actionTimeoutMs !== undefined) page.setDefaultTimeout(actionTimeoutMs);
    await page.goto(startPath);
    for (const step of steps) await runStep(page, step);
    await page.waitForLoadState('load');
    await settle(page);
    return { context, page, auth, blocked };
  } catch (error) {
    await context.close();
    throw error;
  }
}
