/**
 * Handbook check: every relative link resolves and every Mermaid diagram parses.
 * Diagrams are parsed by the real Mermaid library inside a headless browser,
 * the same way GitHub renders them.
 *
 * Run: npm run docs:check
 */
import { chromium } from '@playwright/test';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { repoRoot } from '../src/core/config/env.ts';

function* markdownFiles(dir: string): Generator<string> {
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry.startsWith('.venv') || entry === '.git' || entry === '.automan') continue;
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) yield* markdownFiles(full);
    else if (entry.endsWith('.md')) yield full;
  }
}

const problems: string[] = [];
const diagrams: { file: string; line: number; code: string }[] = [];
let links = 0;
let files = 0;

for (const file of markdownFiles(repoRoot)) {
  files += 1;
  const relative = path.relative(repoRoot, file);
  const lines = readFileSync(file, 'utf8').split('\n');
  let fence: { start: number; mermaid: boolean; body: string[] } | undefined;
  lines.forEach((line, index) => {
    const fenceMatch = /^\s*```(\w*)/.exec(line);
    if (fenceMatch) {
      if (fence) {
        if (fence.mermaid) diagrams.push({ file: relative, line: fence.start + 1, code: fence.body.join('\n') });
        fence = undefined;
      } else {
        fence = { start: index, mermaid: fenceMatch[1] === 'mermaid', body: [] };
      }
      return;
    }
    if (fence) {
      fence.body.push(line);
      return;
    }
    for (const match of line.matchAll(/\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
      const target = match[1] ?? '';
      if (/^(https?:|mailto:|#)/.test(target)) continue;
      links += 1;
      const clean = decodeURIComponent(target.split('#')[0] ?? '');
      if (clean !== '' && !existsSync(path.resolve(path.dirname(file), clean))) problems.push(`${relative}:${index + 1} broken link: ${target}`);
    }
  });
}

const mermaidScript = path.join(repoRoot, 'node_modules', 'mermaid', 'dist', 'mermaid.min.js');
if (!existsSync(mermaidScript)) {
  problems.push('mermaid is not installed, so diagrams were not checked. Run: npm ci');
} else {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.setContent('<!doctype html><html><body></body></html>');
    await page.addScriptTag({ path: mermaidScript });
    for (const diagram of diagrams) {
      const error = await page.evaluate(async (code) => {
        const mermaid = (window as unknown as { mermaid: { initialize: (o: object) => void; parse: (c: string) => Promise<unknown> } }).mermaid;
        mermaid.initialize({ startOnLoad: false });
        try {
          await mermaid.parse(code);
          return '';
        } catch (e) {
          return (e as Error).message.split('\n').slice(0, 3).join(' ');
        }
      }, diagram.code);
      if (error !== '') problems.push(`${diagram.file}:${diagram.line} Mermaid diagram does not parse: ${error}`);
    }
  } finally {
    await browser.close();
  }
}

console.log(`Docs check: ${files} file(s), ${links} relative link(s), ${diagrams.length} Mermaid diagram(s).`);
if (problems.length > 0) {
  for (const problem of problems) console.error(`  ${problem}`);
  console.error(`Docs check failed: ${problems.length} problem(s).`);
  process.exit(1);
}
console.log('Docs check passed.');
