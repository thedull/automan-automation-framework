/**
 * Portability check: the shell must not name any application.
 * Shell = everything except app packs and the instance config.
 * Run: npm run shell:check
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const apps = readdirSync(path.join(root, 'src', 'apps')).filter((d) => statSync(path.join(root, 'src', 'apps', d)).isDirectory());
const shellRoots = ['src/core', 'tools', '.github', '.claude/skills', 'playwright.config.ts', 'eslint.config.mjs'];
const skip = new Set(['node_modules', '.git']);

function* walk(target: string): Generator<string> {
  let stat;
  try {
    stat = statSync(target);
  } catch {
    return;
  }
  if (stat.isFile()) {
    yield target;
    return;
  }
  for (const entry of readdirSync(target)) {
    if (!skip.has(entry)) yield* walk(path.join(target, entry));
  }
}

const problems: string[] = [];
for (const shellRoot of shellRoots) {
  for (const file of walk(path.join(root, shellRoot))) {
    const lines = readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, index) => {
      for (const app of apps) {
        // Whole names only, so a pack called "home" does not match "homedir".
        const escaped = app.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        if (new RegExp(`(?<![A-Za-z0-9_-])${escaped}(?![A-Za-z0-9_-])`, 'i').test(line)) {
          problems.push(`${path.relative(root, file)}:${index + 1} mentions app "${app}"`);
        }
      }
    });
  }
}

if (problems.length > 0) {
  console.error(`Shell check failed: ${problems.length} app-specific reference(s) in the shell.\n` + problems.join('\n'));
  console.error('\nMove app facts into src/apps/<app>/app.profile.ts or the app pack.');
  process.exit(1);
}
console.log(`Shell check passed: no reference to ${apps.join(', ')} in ${shellRoots.join(', ')}.`);
