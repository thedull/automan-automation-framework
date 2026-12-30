/**
 * Shared by the explorer and the healer: read an exploration plan and open a
 * browser page in any of its states.
 */
import { selectors, type Browser, type BrowserContext, type Locator, type Page } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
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

export function locate(page: Page, target: Target): Locator {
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

export interface OpenState {
  context: BrowserContext;
  page: Page;
  auth: string;
  blocked: BlockedRequest[];
}

export class NoSessionError extends Error {}

/** Open a fresh context, go to the state's start path and replay its steps. The caller closes the context. */
export async function openState(browser: Browser, profile: AppProfile, plan: Map<string, StatePlan>, id: string): Promise<OpenState> {
  selectors.setTestIdAttribute(profile.testIdAttribute);
  const { auth, path: startPath, steps } = resolve(plan, id);
  let storageState: string | undefined;
  if (auth !== 'none') {
    storageState = authFile(profile.name, auth);
    if (!existsSync(storageState)) throw new NoSessionError(`no saved session for user "${auth}" (run the tests once to sign in)`);
  }
  const context = await browser.newContext({
    baseURL: resolveBaseURL(profile),
    viewport: { width: 1280, height: 800 },
    ...(storageState ? { storageState } : {}),
  });
  try {
    const blocked = await installHostGuard(context, profile.allowedHosts);
    const page = await context.newPage();
    await page.goto(startPath);
    for (const step of steps) await runStep(page, step);
    await page.waitForLoadState('load');
    return { context, page, auth, blocked };
  } catch (error) {
    await context.close();
    throw error;
  }
}
