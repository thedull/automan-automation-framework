/**
 * Free discovery.
 *
 * Starts at the app's entry pages and uses every control it finds: clicks
 * buttons and links, chooses every option, submits forms empty, complete and
 * with one field missing. It builds a graph of states and actions, then says
 * what the committed knowledge (explore plan and evidence) does not cover.
 *
 * No AI is involved, so two runs on an unchanged app give the same file, and
 * nothing leaves the machine. The method follows the state-flow graph of
 * Crawljax (see docs/decisions/0008-free-discovery.md).
 *
 *   state      = address + the set of controls, headings and alerts on the page.
 *                Data inside repeated records (rows, cards) is ignored, so ten
 *                products and twelve products are the same state.
 *   variation  = an action that changes the content but not the state (sorting).
 *
 * Safety: requests to hosts outside the app's allow-list are blocked, links
 * that leave the app are listed but not followed, and controls matching
 * `discovery.avoid` in the app profile are never used.
 *
 * Run: npm run discover                 (writes knowledge/<app>/discovery.json)
 *      npm run discover -- --users all  (also start as every other user that can sign in)
 */
import { chromium, type Browser, type Page } from '@playwright/test';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import type { AppProfile } from '../src/core/app-profile.ts';
import { loadEnvFiles, loadProfile, repoRoot } from '../src/core/config/env.ts';
import { redact, sensitiveStrings } from './lib/capture.ts';
import { loadPlan, NoSessionError, openState, resolve, settle, type StatePlan, type Step, type Target } from './lib/states.ts';

const CONTROLS =
  'a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=link], [role=tab], [role=menuitem], [role=checkbox], [role=radio], [role=switch]';
const TEXT_ROLES = new Set(['textbox', 'searchbox', 'spinbutton']);
const ACTION_TIMEOUT_MS = 5000;
const CONCURRENCY = 4;
/** A state must stay unchanged this long to count, so that passing busy messages are not states. */
const QUIET_MS = 900;

interface Control {
  role: string;
  name: string;
  testId: string | null;
  type: string | null;
  href: string | null;
  inRecord: boolean;
  /** Inside a layer drawn over the page: a menu, a dialog, a dropdown. */
  overlay: boolean;
  form: number;
  submit: boolean;
  options: string[];
  selected: string | null;
  target: Target;
}
interface Seen {
  signature: string;
  /** Hash of the accessibility snapshot, without the values typed into fields. */
  content: string;
  path: string;
  title: string;
  controls: Control[];
  blockedHosts: string[];
}
interface Route {
  auth: string;
  path: string;
  steps: Step[];
}
interface Action {
  label: string;
  steps: Step[];
}
interface StateOut {
  id: string;
  auth: string;
  path: string;
  title: string;
  depth: number;
  /** Explore-plan state with the same signature, if any. */
  known: string | null;
  accepted: string | null;
  /** State this one is a layer over (an open menu or dialog), if any. Only the layer's own controls are used. */
  overlayOf: string | null;
  /** Earlier state showing the same layer over another page. This one is then not explored again. */
  sameOverlayAs: string | null;
  expanded: boolean;
  route: Route;
  controls: { role: string; name: string; testId: string | null }[];
}
interface EdgeOut {
  from: string;
  action: string;
  kind: 'transition' | 'variation' | 'none' | 'external' | 'avoided' | 'error';
  to: string | null;
  /** Explore-plan state whose recorded snapshot is exactly what this action produced. */
  recordedAs: string | null;
  accepted: string | null;
  detail: string;
  steps: Step[];
}
interface AcceptRule {
  action?: string;
  path?: string;
  state?: string;
  reason: string;
}

const digits = (text: string): string => text.replace(/\d+/g, '#');
const sha = (text: string): string => createHash('sha256').update(text).digest('hex');

/** Read every usable control on the page, in document order. */
async function readControls(page: Page, profile: AppProfile): Promise<Control[]> {
  const facts = await page.locator(CONTROLS).evaluateAll(
    (nodes, args) =>
      nodes.map((node) => {
        const el = node as HTMLElement;
        let inRecord = false;
        for (let unit = el.parentElement; unit?.parentElement && unit !== document.body; unit = unit.parentElement) {
          const alike = [...unit.parentElement.children].filter((c) => c.tagName === unit.tagName && c.className === unit.className);
          if (alike.length >= 3 && unit.querySelectorAll(args.selector).length >= 2) {
            inRecord = true;
            break;
          }
        }
        let overlay = false;
        for (let layer: HTMLElement | null = el; layer && layer !== document.body; layer = layer.parentElement) {
          const role = layer.getAttribute('role');
          if (getComputedStyle(layer).position === 'fixed' || role === 'dialog' || role === 'alertdialog' || role === 'menu' || role === 'listbox' || layer.getAttribute('aria-modal') === 'true') {
            overlay = true;
            break;
          }
        }
        const form = (el as HTMLInputElement).form;
        const type = el.getAttribute('type');
        const select = el instanceof HTMLSelectElement ? el : null;
        return {
          testId: el.getAttribute(args.attribute),
          type,
          href: el instanceof HTMLAnchorElement ? el.href : null,
          visible: el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden' && !(el as HTMLButtonElement).disabled,
          inRecord,
          overlay,
          form: form ? [...document.forms].indexOf(form) : -1,
          submit: form !== null && (type === 'submit' || (el.tagName === 'BUTTON' && type === null)),
          options: select ? [...select.options].map((o) => o.value) : [],
          selected: select ? select.value : null,
        };
      }),
    { selector: CONTROLS, attribute: profile.testIdAttribute },
  );
  const controls: Control[] = [];
  for (const [index, fact] of facts.entries()) {
    if (!fact.visible) continue;
    const line = (await page.locator(CONTROLS).nth(index).ariaSnapshot({ timeout: 1000 }).catch(() => '')).split('\n')[0] ?? '';
    const match = /^- ([a-z]+)(?: "((?:[^"\\]|\\.)*)")?/.exec(line);
    if (!match?.[1]) continue; // not exposed to assistive technology, so not a control a user is offered
    controls.push({ ...fact, role: match[1], name: (match[2] ?? '').replace(/\\"/g, '"'), target: {} });
  }
  // Prefer a unique test id, then role and name, then role, name and position.
  for (const control of controls) {
    const sameId = controls.filter((c) => c.testId !== null && c.testId === control.testId);
    if (control.testId && sameId.length === 1) {
      control.target = { testId: control.testId };
      continue;
    }
    const same = controls.filter((c) => c.role === control.role && c.name === control.name);
    control.target = {
      role: control.role,
      ...(control.name === '' ? {} : { name: control.name }),
      ...(same.length > 1 ? { nth: same.indexOf(control) } : {}),
    };
  }
  return controls;
}

const token = (control: Control): string => `${control.role} "${control.role === 'link' && control.inRecord ? '*' : digits(control.name)}"`;

async function observe(page: Page, profile: AppProfile, blockedHosts: string[]): Promise<Seen> {
  const sensitive = await sensitiveStrings(page, profile);
  const aria = redact(await page.locator('body').ariaSnapshot(), sensitive);
  const controls = await readControls(page, profile);
  const landmarks = [...aria.matchAll(/^\s*- (heading|alert|status|dialog|alertdialog)(?: "((?:[^"\\]|\\.)*)")?/gm)].map((m) => `${m[1] ?? ''} "${digits(m[2] ?? '')}"`);
  const url = new URL(page.url());
  const where = digits(url.pathname + url.search);
  const tokens = [...new Set([...controls.map(token), ...landmarks])].sort();
  return {
    signature: sha(where + '\n' + tokens.join('\n')).slice(0, 12),
    content: sha(aria.replace(/^(\s*- (?:textbox|searchbox|spinbutton)(?: "(?:[^"\\]|\\.)*")?(?: \[[^\]]*\])*): .*$/gm, '$1')),
    path: url.pathname + url.search,
    title: await page.title(),
    controls,
    blockedHosts,
  };
}

async function visit(browser: Browser, profile: AppProfile, route: Route): Promise<Seen> {
  const plan = new Map<string, StatePlan>([['route', { id: 'route', ...route }]]);
  const open = await openState(browser, profile, plan, 'route', ACTION_TIMEOUT_MS);
  try {
    await settle(open.page, 10_000, QUIET_MS);
    return await observe(open.page, profile, [...new Set(open.blocked.map((b) => b.host))].sort());
  } finally {
    await open.context.close();
  }
}

function sampleValue(control: Control, profile: AppProfile): string {
  for (const [pattern, value] of Object.entries(profile.discovery?.sampleValues ?? {})) {
    if (new RegExp(pattern, 'i').test(control.name)) return value;
  }
  const name = control.name.toLowerCase();
  if (control.type === 'password') return 'not-a-real-password';
  if (control.type === 'email' || /e-?mail/.test(name)) return 'someone@example.com';
  if (/zip|postal/.test(name)) return '12345';
  if (control.type === 'tel' || /phone/.test(name)) return '5550100';
  if (control.type === 'number' || control.role === 'spinbutton') return '1';
  if (/user/.test(name)) return 'no_such_user';
  return 'Test';
}

/** Every distinct thing a user could do in this state. */
function actionsOf(seen: Seen, profile: AppProfile, only: Set<string> | null): { run: Action[]; skipped: { label: string; kind: 'external' | 'avoided'; detail: string }[] } {
  const avoid = (profile.discovery?.avoid ?? []).map((p) => new RegExp(p, 'i'));
  const allowed = new Set(profile.allowedHosts);
  const run: Action[] = [];
  const skipped: { label: string; kind: 'external' | 'avoided'; detail: string }[] = [];
  const done = new Set<string>();
  const add = (label: string, steps: Step[]): void => {
    if (done.has(label)) return;
    done.add(label);
    if (avoid.some((p) => p.test(label))) skipped.push({ label, kind: 'avoided', detail: 'matches discovery.avoid in the app profile' });
    else run.push({ label, steps });
  };
  for (const control of seen.controls) {
    const what = token(control);
    if (TEXT_ROLES.has(control.role)) continue;
    if (only && !only.has(what)) continue;
    if (control.role === 'combobox' && control.options.length > 0) {
      for (const option of control.options) if (option !== control.selected) add(`choose "${option}" in ${what}`, [{ select: { ...control.target, option } }]);
      continue;
    }
    if (control.href && /^(https?|mailto|tel):/.test(control.href)) {
      const url = new URL(control.href);
      if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        if (!done.has(what)) skipped.push({ label: `click ${what}`, kind: 'external', detail: `opens ${url.protocol} outside the browser` });
        done.add(what);
        continue;
      }
      if (!allowed.has(url.host)) {
        if (!done.has(what)) skipped.push({ label: `click ${what}`, kind: 'external', detail: `leaves the app for ${url.host}` });
        done.add(what);
        continue;
      }
    }
    add(`click ${what}`, [{ click: control.target }]);
    // A submit control is also tried with its form complete, and with each field left out in turn.
    const fields = control.submit ? seen.controls.filter((c) => c.form === control.form && TEXT_ROLES.has(c.role)) : [];
    if (fields.length === 0) continue;
    const fill = (keep: Control[]): Step[] => keep.map((f) => ({ fill: { ...f.target, value: sampleValue(f, profile) } }));
    add(`fill every field, click ${what}`, [...fill(fields), { click: control.target }]);
    if (fields.length >= 2 && fields.length <= 6) {
      for (const left of fields) add(`fill every field except ${token(left)}, click ${what}`, [...fill(fields.filter((f) => f !== left)), { click: control.target }]);
    }
  }
  return { run, skipped };
}

async function pool<T, R>(items: T[], work: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, items.length) }, async () => {
      while (next < items.length) {
        const index = next++;
        results[index] = await work(items[index] as T);
      }
    }),
  );
  return results;
}

async function main(): Promise<void> {
  loadEnvFiles();
  const profile = await loadProfile();
  const knowledgeDir = path.join(repoRoot, 'knowledge', profile.name);
  const maxStates = profile.discovery?.maxStates ?? 60;
  const maxDepth = profile.discovery?.maxDepth ?? 8;
  const minShared = profile.discovery?.sharedOverlayMinControls ?? 3;
  const allUsers = process.argv[process.argv.indexOf('--users') + 1] === 'all' && process.argv.includes('--users');

  const reviewFile = path.join(knowledgeDir, 'discovery.review.yaml');
  const rules = existsSync(reviewFile) ? ((parse(readFileSync(reviewFile, 'utf8')) as { accepted?: AcceptRule[] } | null)?.accepted ?? []) : [];
  const acceptedBy = (action: string, fromPath: string, stateId: string | null): string | null =>
    rules.find(
      (r) =>
        (r.action !== undefined || r.path !== undefined || r.state !== undefined) &&
        (r.action === undefined || new RegExp(r.action).test(action)) &&
        (r.path === undefined || new RegExp(r.path).test(fromPath)) &&
        (r.state === undefined || r.state === stateId),
    )?.reason ?? null;

  const browser = await chromium.launch();
  const started = Date.now();
  try {
    // What the committed knowledge already holds: one signature and one exact snapshot per plan state.
    const { states: planStates, byId: plan } = existsSync(path.join(knowledgeDir, 'explore.plan.yaml')) ? loadPlan(profile) : { states: [], byId: new Map<string, StatePlan>() };
    const bySignature = new Map<string, string>();
    const byAria = new Map<string, string>();
    const planSeen = await pool(planStates, async (state) => {
      try {
        return await visit(browser, profile, resolve(plan, state.id));
      } catch (error) {
        if (!(error instanceof NoSessionError)) console.warn(`  plan state ${state.id} could not be opened: ${(error as Error).message.split('\n')[0] ?? ''}`);
        return null;
      }
    });
    for (const [index, seen] of planSeen.entries()) {
      const id = planStates[index]?.id;
      if (!seen || !id) continue;
      if (!bySignature.has(seen.signature)) bySignature.set(seen.signature, id);
      if (!byAria.has(seen.content)) byAria.set(seen.content, id);
    }

    const users = Object.entries(profile.users).filter(([key, user]) => user.canSignIn !== false && (allUsers || key === profile.defaultUser));
    const starts: Route[] = [{ auth: 'none', path: '/', steps: [] }, ...users.map(([key]) => ({ auth: key, path: profile.signedInPath, steps: [] }))];

    const states = new Map<string, StateOut>();
    const seenOf = new Map<string, Seen>();
    const edges: EdgeOut[] = [];
    const problems: string[] = [];
    let queue: string[] = [];
    const limit = { truncated: false };

    const overlays = new Map<string, string>();
    const deltaOf = new Map<string, Set<string>>();
    const register = (seen: Seen, route: Route, depth: number, accepted: string | null, parent: string | null): string => {
      // A signed-out page is the same page however the visitor got there.
      const id = states.has(`none:${seen.signature}`) ? `none:${seen.signature}` : `${route.auth}:${seen.signature}`;
      if (states.has(id)) return id;
      if (states.size >= maxStates) {
        limit.truncated = true;
        return id;
      }
      // A layer over the parent page: every new control sits in a menu, dialog or other overlay.
      const before = parent ? seenOf.get(parent) : undefined;
      const had = new Set(before?.controls.map(token));
      const fresh = seen.controls.filter((c) => !had.has(token(c)));
      const isOverlay = before !== undefined && digits(before.path) === digits(seen.path) && fresh.length > 0 && fresh.every((c) => c.overlay);
      const delta = [...new Set(fresh.map(token))].sort();
      const overlayKey = `${route.auth}\n${delta.join('\n')}`;
      const sameOverlayAs = isOverlay && delta.length >= minShared ? (overlays.get(overlayKey) ?? null) : null;
      if (isOverlay && !overlays.has(overlayKey)) overlays.set(overlayKey, id);
      if (isOverlay) deltaOf.set(id, new Set(delta));
      states.set(id, {
        id,
        auth: id.startsWith('none:') ? 'none' : route.auth,
        path: seen.path,
        title: seen.title,
        depth,
        known: bySignature.get(seen.signature) ?? null,
        accepted: accepted ?? acceptedBy('', seen.path, id),
        overlayOf: isOverlay ? parent : null,
        sameOverlayAs,
        expanded: false,
        route,
        controls: seen.controls.map((c) => ({ role: c.role, name: c.name, testId: c.testId })),
      });
      seenOf.set(id, seen);
      queue.push(id);
      return id;
    };

    for (const start of starts) {
      try {
        register(await visit(browser, profile, start), start, 0, null, null);
      } catch (error) {
        problems.push(`start ${start.auth} ${start.path}: ${(error as Error).message.split('\n')[0] ?? ''}`);
      }
    }

    while (queue.length > 0) {
      const level = queue;
      queue = [];
      for (const id of level) {
        const state = states.get(id);
        const seen = seenOf.get(id);
        if (!state || !seen) continue;
        // An accepted state is a declared repeat of something already mapped; it is listed, not explored further.
        if (state.accepted !== null || state.sameOverlayAs !== null || state.depth >= maxDepth) continue;
        state.expanded = true;
        const { run, skipped } = actionsOf(seen, profile, deltaOf.get(id) ?? null);
        for (const s of skipped) edges.push({ from: id, action: s.label, kind: s.kind, to: null, recordedAs: null, accepted: null, detail: s.detail, steps: [] });
        const results = await pool(run, async (action) => {
          try {
            return await visit(browser, profile, { ...state.route, steps: [...state.route.steps, ...action.steps] });
          } catch (error) {
            return (error as Error).message.split('\n')[0] ?? 'failed';
          }
        });
        for (const [index, action] of run.entries()) {
          const result = results[index];
          const steps = [...state.route.steps, ...action.steps];
          if (result === undefined || typeof result === 'string') {
            edges.push({ from: id, action: action.label, kind: 'error', to: null, recordedAs: null, accepted: null, detail: result ?? 'failed', steps });
            continue;
          }
          const accepted = acceptedBy(action.label, seen.path, null);
          const same = result.signature === seen.signature;
          const kind = !same ? 'transition' : result.content === seenOf.get(id)?.content ? 'none' : 'variation';
          const to = same ? id : register(result, { ...state.route, steps }, state.depth + 1, accepted, id);
          const newBlocked = result.blockedHosts.filter((h) => !seen.blockedHosts.includes(h));
          edges.push({
            from: id,
            action: action.label,
            kind,
            to: states.has(to) ? to : null,
            recordedAs: byAria.get(result.content) ?? null,
            accepted,
            detail: newBlocked.length > 0 ? `blocked requests to ${newBlocked.join(', ')}` : '',
            steps,
          });
        }
        console.log(`  ${id} ${state.path}: ${String(run.length)} action(s), ${String(states.size)} state(s) so far`);
      }
    }

    // Is every page that needs sign-in really closed to a signed-out visitor?
    const publicPaths = new Set([...states.values()].filter((s) => s.auth === 'none').map((s) => s.path));
    const signedInPaths = [...new Set([...states.values()].filter((s) => s.auth !== 'none' && !publicPaths.has(s.path)).map((s) => s.path))].sort();
    const access = await pool(signedInPaths, async (pagePath) => {
      const signedIn = [...states.values()].find((s) => s.auth !== 'none' && s.path === pagePath);
      try {
        const seen = await visit(browser, profile, { auth: 'none', path: pagePath, steps: [] });
        return { path: pagePath, signedOutLandsOn: seen.path, openToSignedOut: seen.path === pagePath && `none:${seen.signature}` === `none:${signedIn?.id.split(':')[1] ?? ''}` };
      } catch (error) {
        return { path: pagePath, signedOutLandsOn: `error: ${(error as Error).message.split('\n')[0] ?? ''}`, openToSignedOut: false };
      }
    });

    const stateList = [...states.values()];
    const resolved = (state: StateOut): boolean => {
      if (state.known !== null || state.accepted !== null) return true;
      const first = state.sameOverlayAs ? states.get(state.sameOverlayAs) : undefined;
      return first !== undefined && resolved(first);
    };
    const newStates = stateList.filter((s) => !resolved(s));
    // The same action with a recorded result elsewhere on the same page (sorting a list that holds one more item) is not a new finding.
    for (const edge of edges) {
      if (edge.kind !== 'variation' || edge.recordedAs !== null || edge.accepted !== null) continue;
      const here = digits(states.get(edge.from)?.path ?? '');
      const twin = edges.find((e) => e.kind === 'variation' && e.action === edge.action && e.recordedAs !== null && digits(states.get(e.from)?.path ?? '') === here);
      if (twin?.recordedAs) edge.accepted = `same action is recorded as "${twin.recordedAs}"`;
    }
    const newOutcomes = edges.filter((e) => e.kind === 'variation' && e.recordedAs === null && e.accepted === null);
    // Plan states the crawl did not come across: knowledge a person or an agent added that free discovery cannot reach on its own.
    const reached = new Set([...stateList.map((x) => x.known), ...edges.map((e) => e.recordedAs)]);
    const planOnly = planStates.map((x) => x.id).filter((id) => !reached.has(id));
    const failed = edges.filter((e) => e.kind === 'error');
    const output = {
      app: profile.name,
      limits: { maxStates, maxDepth, truncated: limit.truncated },
      starts: starts.map((s) => `${s.auth} ${s.path}`),
      summary: {
        states: stateList.length,
        statesInThePlan: stateList.filter((s) => s.known !== null).length,
        statesAccepted: stateList.filter((s) => s.known === null && resolved(s)).length,
        statesNew: newStates.length,
        actions: edges.length,
        outcomesNew: newOutcomes.length,
        actionsFailed: failed.length,
        pagesOpenToSignedOut: access.filter((a) => a.openToSignedOut).length,
      },
      planStatesNotReached: planOnly,
      states: stateList,
      edges,
      access,
      problems,
    };
    mkdirSync(knowledgeDir, { recursive: true });
    writeFileSync(path.join(knowledgeDir, 'discovery.json'), JSON.stringify(output, null, 2) + '\n');

    const s = output.summary;
    console.log(`\nFree discovery of "${profile.name}" in ${String(Math.round((Date.now() - started) / 1000))} s`);
    console.log(`  ${String(s.states)} state(s): ${String(s.statesInThePlan)} already in the explore plan, ${String(s.statesAccepted)} accepted, ${String(s.statesNew)} new`);
    console.log(`  ${String(s.actions)} action(s): ${String(s.outcomesNew)} with an unrecorded result, ${String(s.actionsFailed)} failed`);
    if (limit.truncated) console.log(`  stopped at the limit of ${String(maxStates)} states; raise discovery.maxStates in the app profile to go on`);
    if (planOnly.length > 0) console.log(`  in the plan but not reached by discovery: ${planOnly.join(', ')}`);
    for (const state of newStates) {
      console.log(`  new state ${state.id} at ${state.path}: reach it with`);
      console.log(`    ${JSON.stringify({ auth: state.route.auth, path: state.route.path, steps: state.route.steps })}`);
    }
    for (const edge of newOutcomes) console.log(`  unrecorded result: ${edge.from} > ${edge.action}`);
    for (const a of access.filter((x) => x.openToSignedOut)) console.log(`  OPEN WITHOUT SIGN-IN: ${a.path}`);
    for (const p of problems) console.log(`  problem: ${p}`);
    console.log(`Written to ${path.relative(repoRoot, path.join(knowledgeDir, 'discovery.json'))}. Review it with: npm run knowledge:check`);
  } finally {
    await browser.close();
  }
}

await main();
