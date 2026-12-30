/**
 * Visual review: a second pair of eyes for the knowledge files.
 *
 * The explorer and free discovery read the accessibility tree. Anything that is
 * only drawn (an icon with no name, text inside a picture, a badge) is invisible
 * to them. This tool shows a screenshot of each recorded state to a vision model
 * running on this machine and asks two questions:
 *
 *   1. What can a user see and use here?   -> compared with the recorded evidence
 *   2. What rules does this screen suggest? -> listed for a person to compare with the ontology
 *
 * The model's answer is a hint, never a fact. Nothing it says is written into
 * the knowledge files; a person or an agent checks each hint against the app.
 * It writes no tests and no locators.
 *
 * Privacy: the screenshot is sent only to a model server on this machine. Any
 * other address is refused. Elements listed in `redactTestIds` are masked.
 *
 * Run: VISION_MODEL=<name> npm run visual:review                  (every recorded state)
 *      VISION_MODEL=<name> npm run visual:review -- --state a,b   (some states)
 * Settings: VISION_BASE_URL (default http://127.0.0.1:11434/v1, an OpenAI-compatible server)
 */
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { loadEnvFiles, loadProfile, repoRoot } from '../src/core/config/env.ts';
import { redact, sensitiveStrings } from './lib/capture.ts';
import { loadPlan, NoSessionError, openState } from './lib/states.ts';

const SEE = [
  'This is a screenshot of one screen of a web application.',
  'List everything a user can see and use: every button, link, input field, menu, icon, message and label.',
  'Write one item per line as `kind: text`, where kind is one of button, link, field, icon, message, label, image.',
  'Use the exact text shown on the screen. For an icon without text, describe it in two or three words.',
  'List only what is visible. Do not explain.',
].join(' ');
const RULES = [
  'This is a screenshot of one screen of a web application.',
  'List up to five business rules this screen suggests that a tester should check,',
  'for example required fields, limits, calculations, or what must happen after an action.',
  'Write one rule per line, each starting with `rule:`. Use only what is visible on the screen. Do not explain.',
].join(' ');

const squash = (text: string): string => text.toLowerCase().replace(/[^a-z0-9]+/g, '');

async function ask(baseURL: string, model: string, prompt: string, png: Buffer): Promise<string> {
  const response = await fetch(`${baseURL}/chat/completions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    signal: AbortSignal.timeout(180_000),
    body: JSON.stringify({
      model,
      temperature: 0,
      max_tokens: 700,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: prompt },
            { type: 'image_url', image_url: { url: `data:image/png;base64,${png.toString('base64')}` } },
          ],
        },
      ],
    }),
  });
  if (!response.ok) throw new Error(`model server answered ${String(response.status)}: ${(await response.text()).slice(0, 200)}`);
  const body = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  return body.choices?.[0]?.message?.content ?? '';
}

async function main(): Promise<void> {
  loadEnvFiles();
  const profile = await loadProfile();
  const baseURL = (process.env.VISION_BASE_URL ?? 'http://127.0.0.1:11434/v1').replace(/\/$/, '');
  const model = process.env.VISION_MODEL;
  const host = new URL(baseURL).hostname;
  if (!['127.0.0.1', 'localhost', '[::1]'].includes(host)) {
    console.error(`Refused: ${host} is not this machine. Screenshots of the application are only sent to a model running locally.`);
    process.exit(1);
  }
  if (!model) {
    console.error('Set VISION_MODEL to the name of a vision model on the local model server. See docs/03-stages/01-explore-and-map.md.');
    process.exit(1);
  }
  const { states, byId: plan } = loadPlan(profile);
  const flag = process.argv.indexOf('--state');
  const wanted = flag > 0 ? new Set((process.argv[flag + 1] ?? '').split(',')) : null;
  const chosen = states.filter((s) => !wanted || wanted.has(s.id));

  const outDir = path.join(repoRoot, '.automan', 'visual');
  mkdirSync(outDir, { recursive: true });
  const report: string[] = [
    `# Visual review of "${profile.name}"`,
    '',
    `Model: \`${model}\` on this machine. **Every line below is a hint from a model, not a fact.** Check it against the application before changing the map or the ontology.`,
    '',
  ];
  const totals = { states: 0, items: 0, unknown: 0, rules: 0, seconds: 0 };
  const browser = await chromium.launch();
  try {
    for (const state of chosen) {
      let open;
      try {
        open = await openState(browser, profile, plan, state.id);
      } catch (error) {
        const reason = error instanceof NoSessionError ? error.message : `failed: ${(error as Error).message.split('\n')[0] ?? ''}`;
        report.push(`## ${state.id}`, '', `Skipped: ${reason}`, '');
        continue;
      }
      try {
        const { page } = open;
        const sensitive = await sensitiveStrings(page, profile);
        const known = squash(redact(await page.locator('body').ariaSnapshot(), sensitive) + ' ' + (await page.locator('body').innerText()));
        const mask = (profile.redactTestIds ?? []).map((id) => page.locator(`[${profile.testIdAttribute}="${id}"]`));
        const png = await page.screenshot({ fullPage: true, mask });
        writeFileSync(path.join(outDir, `${state.id}.png`), png);
        const started = Date.now();
        const seen = redact(await ask(baseURL, model, SEE, png), sensitive);
        const rules = redact(await ask(baseURL, model, RULES, png), sensitive);
        const seconds = Math.round((Date.now() - started) / 1000);
        // Keep the raw answers, so a format the parser missed can be seen.
        writeFileSync(path.join(outDir, `${state.id}.txt`), `${seen}\n\n----\n\n${rules}\n`);

        // The model answers `kind: text`, and now and then `text: kind`.
        const kinds = 'button|link|field|icon|message|label|image';
        const forward = new RegExp(`^[-*\\s]*\`?(${kinds})\`?\\s*:\\s*(.+?)\`?\\s*$`, 'i');
        const backward = new RegExp(`^[-*\\s]*\`?(.+?)\`?\\s*:\\s*(${kinds})\`?\\s*$`, 'i');
        const parse = (line: string): string | null => {
          const f = forward.exec(line);
          if (f?.[1] && f[2]) return `${f[1].toLowerCase()}: ${f[2].trim()}`;
          const r = backward.exec(line);
          return r?.[1] && r[2] ? `${r[2].toLowerCase()}: ${r[1].trim()}` : null;
        };
        const items = [...new Set(seen.split('\n').map(parse).filter((item): item is string => item !== null))];
        const unknown = items.filter((item) => {
          const text = squash(item.slice(item.indexOf(':') + 1));
          return text.length > 0 && !known.includes(text);
        });
        const ruleLines = [...new Set(rules.split('\n').map((line) => /^[-*\s\d.]*rule\s*:\s*(.+)$/i.exec(line)?.[1]?.trim()).filter((r): r is string => r !== undefined && r.length > 0))];

        totals.states += 1;
        totals.items += items.length;
        totals.unknown += unknown.length;
        totals.rules += ruleLines.length;
        totals.seconds += seconds;
        report.push(`## ${state.id}`, '', `${state.description ?? ''} (${String(seconds)} s, screenshot \`.automan/visual/${state.id}.png\`)`, '');
        report.push(`The model named ${String(items.length)} thing(s); ${String(items.length - unknown.length)} are in the page text the explorer recorded.`, '');
        report.push('**Named by the model, not found in the recorded page.** Either a picture-only element the explorer cannot see, or a mistake of the model:', '');
        report.push(...(unknown.length > 0 ? unknown.map((u) => `- [ ] ${u}`) : ['- none']), '');
        report.push('**Rules the screen suggests.** Compare with the ontology:', '');
        report.push(...(ruleLines.length > 0 ? ruleLines.map((r) => `- [ ] ${r}`) : ['- none']), '');
        console.log(`  ${state.id}: ${String(items.length)} named, ${String(unknown.length)} not in the recorded page, ${String(ruleLines.length)} rule hint(s), ${String(seconds)} s`);
      } catch (error) {
        report.push(`## ${state.id}`, '', `Failed: ${(error as Error).message.split('\n')[0] ?? ''}`, '');
        console.warn(`  ${state.id}: failed: ${(error as Error).message.split('\n')[0] ?? ''}`);
      } finally {
        await open.context.close();
      }
    }
  } finally {
    await browser.close();
  }
  report.splice(4, 0, `Summary: ${String(totals.states)} state(s), ${String(totals.items)} thing(s) named, ${String(totals.unknown)} not found in the recorded page, ${String(totals.rules)} rule hint(s), ${String(totals.seconds)} s of model time.`, '');
  writeFileSync(path.join(repoRoot, '.automan', 'visual-review.md'), report.join('\n') + '\n');
  console.log(`Visual review: ${String(totals.states)} state(s), ${String(totals.unknown)} thing(s) to look at, ${String(totals.rules)} rule hint(s). Report: .automan/visual-review.md`);
}

await main();
