/**
 * Deterministic explorer.
 *
 * Replays `knowledge/<app>/explore.plan.yaml` and records, for every state:
 *   - the accessibility snapshot            evidence/<id>.aria.yml
 *   - every element carrying a test id      evidence/<id>.elements.json
 *   - a summary of all states               evidence/index.json
 *
 * Output has no timestamps, so a second run on an unchanged app produces
 * identical files. `--check` compares a fresh run with the committed evidence
 * and exits 1 on drift.
 *
 * Agents discover the app interactively, then write what they found into the
 * plan. This tool makes that discovery repeatable and reviewable.
 *
 * Run: npm run explore            (record)
 *      npm run knowledge:drift    (compare)
 */
import { chromium, type Browser, type Page } from '@playwright/test';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { AppProfile } from '../src/core/app-profile.ts';
import { loadEnvFiles, loadProfile, repoRoot } from '../src/core/config/env.ts';
import { loadPlan, NoSessionError, openState, type StatePlan } from './lib/states.ts';

interface ElementRecord {
  testId: string;
  tag: string;
  type: string | null;
  aria: string;
  text: string;
}

interface StateRecord {
  id: string;
  description: string;
  auth: string;
  url: string;
  title: string;
  ariaSha256: string;
  elementCount: number;
  blockedHosts: string[];
}

async function collectElements(page: Page, attribute: string): Promise<ElementRecord[]> {
  const records: ElementRecord[] = [];
  for (const element of await page.locator(`[${attribute}]`).all()) {
    const facts = await element.evaluate(
      (node, attr) => ({
        testId: node.getAttribute(attr) ?? '',
        tag: node.tagName.toLowerCase(),
        type: node.getAttribute('type'),
        text: node.textContent.replace(/\s+/g, ' ').trim().slice(0, 80),
        visible: (node as HTMLElement).getClientRects().length > 0,
      }),
      attribute,
    );
    if (!facts.visible) continue;
    const snapshot = await element.ariaSnapshot().catch(() => '');
    const aria = (snapshot.split('\n')[0] ?? '').replace(/^- /, '').replace(/:$/, '');
    records.push({ testId: facts.testId, tag: facts.tag, type: facts.type, aria, text: facts.text });
  }
  return records.sort((a, b) => a.testId.localeCompare(b.testId) || a.text.localeCompare(b.text));
}

/** Strings that must not be written to evidence: password values and the own text of redacted elements. */
async function sensitiveStrings(page: Page, profile: AppProfile): Promise<string[]> {
  const found = new Set<string>();
  for (const user of Object.values(profile.users)) {
    const value = process.env[user.passwordEnv];
    if (value) found.add(value);
  }
  for (const testId of profile.redactTestIds ?? []) {
    for (const element of await page.locator(`[${profile.testIdAttribute}="${testId}"]`).all()) {
      const texts = await element.evaluate((node) =>
        [...node.childNodes].filter((child) => child.nodeType === 3).map((child) => (child.textContent ?? '').trim()),
      );
      for (const text of texts) if (text.length > 0) found.add(text);
    }
  }
  return [...found].sort((a, b) => b.length - a.length);
}

function redact(text: string, sensitive: string[]): string {
  return sensitive.reduce((result, secret) => result.split(secret).join('[REDACTED]'), text);
}

async function capture(browser: Browser, profile: AppProfile, plan: Map<string, StatePlan>, state: StatePlan, outDir: string): Promise<StateRecord | string> {
  let open;
  try {
    open = await openState(browser, profile, plan, state.id);
  } catch (error) {
    if (error instanceof NoSessionError) return error.message;
    throw error;
  }
  const { context, page, auth, blocked } = open;
  try {
    const sensitive = await sensitiveStrings(page, profile);
    const aria = redact(await page.locator('body').ariaSnapshot(), sensitive);
    const elements = (await collectElements(page, profile.testIdAttribute)).map((element) => ({
      ...element,
      aria: redact(element.aria, sensitive),
      text: redact(element.text, sensitive),
    }));
    const url = new URL(page.url());
    writeFileSync(path.join(outDir, `${state.id}.aria.yml`), aria + '\n');
    writeFileSync(path.join(outDir, `${state.id}.elements.json`), JSON.stringify(elements, null, 2) + '\n');
    return {
      id: state.id,
      description: state.description ?? '',
      auth,
      url: url.pathname + url.search,
      title: await page.title(),
      ariaSha256: createHash('sha256').update(aria).digest('hex'),
      elementCount: elements.length,
      blockedHosts: [...new Set(blocked.map((b) => b.host))].sort(),
    };
  } finally {
    await context.close();
  }
}

async function main(): Promise<void> {
  const check = process.argv.includes('--check');
  loadEnvFiles();
  const profile = await loadProfile();
  const knowledgeDir = path.join(repoRoot, 'knowledge', profile.name);
  const { states, byId: plan } = loadPlan(profile);

  const evidenceDir = path.join(knowledgeDir, 'evidence');
  const outDir = check ? mkdtempSync(path.join(tmpdir(), 'explore-')) : evidenceDir;
  mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch();
  const records: StateRecord[] = [];
  const skipped: { id: string; reason: string }[] = [];
  try {
    for (const state of states) {
      try {
        const result = await capture(browser, profile, plan, state, outDir);
        if (typeof result === 'string') skipped.push({ id: state.id, reason: result });
        else records.push(result);
      } catch (error) {
        skipped.push({ id: state.id, reason: `failed: ${(error as Error).message.split('\n')[0] ?? ''}` });
      }
    }
  } finally {
    await browser.close();
  }

  if (!check) {
    // Keep evidence of states skipped this run; drop evidence of states removed from the plan.
    const previous = existsSync(path.join(evidenceDir, 'index.json'))
      ? (JSON.parse(readFileSync(path.join(evidenceDir, 'index.json'), 'utf8')) as { states: StateRecord[] }).states
      : [];
    const merged = states
      .map((s) => records.find((r) => r.id === s.id) ?? previous.find((r) => r.id === s.id))
      .filter((r): r is StateRecord => r !== undefined);
    writeFileSync(path.join(evidenceDir, 'index.json'), JSON.stringify({ app: profile.name, states: merged }, null, 2) + '\n');
    for (const file of readdirSync(evidenceDir)) {
      const id = file.replace(/\.(aria\.yml|elements\.json)$/, '');
      if (id !== file && !plan.has(id)) rmSync(path.join(evidenceDir, file));
    }
    console.log(`Recorded ${records.length} of ${states.length} state(s) into ${path.relative(repoRoot, evidenceDir)}`);
  } else {
    const drift: string[] = [];
    for (const record of records) {
      for (const suffix of ['aria.yml', 'elements.json']) {
        const committed = path.join(evidenceDir, `${record.id}.${suffix}`);
        const fresh = readFileSync(path.join(outDir, `${record.id}.${suffix}`), 'utf8');
        if (!existsSync(committed)) drift.push(`${record.id}.${suffix}: no committed evidence`);
        else if (readFileSync(committed, 'utf8') !== fresh) drift.push(`${record.id}.${suffix}: differs from the live app`);
      }
    }
    rmSync(outDir, { recursive: true, force: true });
    if (drift.length > 0) {
      console.error(`Drift in ${drift.length} file(s):\n` + drift.map((d) => `  ${d}`).join('\n'));
      console.error('\nIf the change is intended, run `npm run explore`, review the diff and update the app tree.');
      process.exitCode = 1;
    } else {
      console.log(`No drift: ${records.length} state(s) match the committed evidence.`);
    }
  }
  for (const s of skipped) console.warn(`  skipped ${s.id}: ${s.reason}`);
  if (skipped.some((s) => s.reason.startsWith('failed'))) process.exitCode = 1;
}

await main();
