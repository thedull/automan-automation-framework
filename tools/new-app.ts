/**
 * Create a new app pack from the templates in tools/templates/app.
 *
 *   npm run new-app -- <name> [--base-url <url>] [--test-id <attribute>]
 *
 * It never overwrites: it stops if any folder of the pack already exists.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { repoRoot } from '../src/core/config/env.ts';

const usage = 'Usage: npm run new-app -- <name> [--base-url <url>] [--test-id <attribute>]';
const templates = path.join(repoRoot, 'tools', 'templates', 'app');
/** Template folder -> folder of the app pack. */
const targets: Record<string, string> = {
  src: 'src/apps',
  knowledge: 'knowledge',
  stories: 'stories',
  specs: 'specs',
  tests: 'tests',
};

function fail(message: string): never {
  console.error(`new-app: ${message}\n${usage}`);
  process.exit(1);
}

function* files(target: string): Generator<string> {
  if (!existsSync(target)) return;
  if (statSync(target).isFile()) {
    yield target;
    return;
  }
  for (const entry of readdirSync(target)) if (entry !== 'node_modules') yield* files(path.join(target, entry));
}

/** `npm run shell:check` fails when shell text contains an app name, so refuse such a name now. */
function shellFileContaining(name: string): string | undefined {
  const roots = ['src/core', 'tools', '.github', '.claude/skills', 'playwright.config.ts', 'eslint.config.mjs'];
  for (const root of roots) {
    for (const file of files(path.join(repoRoot, root))) {
      if (readFileSync(file, 'utf8').toLowerCase().includes(name)) return path.relative(repoRoot, file);
    }
  }
  return undefined;
}

function parse(): { name: string; url: URL; testId: string } {
  let parsed;
  try {
    parsed = parseArgs({
      allowPositionals: true,
      options: { 'base-url': { type: 'string' }, 'test-id': { type: 'string' } },
    });
  } catch (error) {
    fail((error as Error).message);
  }
  const [name, ...extra] = parsed.positionals;
  if (name === undefined || extra.length > 0) fail('give exactly one app name');
  if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name)) {
    fail(`"${name}" is not a valid name: use lowercase letters, digits and hyphens, starting with a letter`);
  }
  const address = parsed.values['base-url'] ?? 'https://example.com';
  if (!URL.canParse(address) || /['"\\`\s]/.test(address)) fail('--base-url must be a full URL, for example https://test.example.com');
  const url = new URL(address);
  if (!['http:', 'https:'].includes(url.protocol)) fail('--base-url must start with http:// or https://');
  if (url.username !== '' || url.password !== '') fail('--base-url must not contain a user name or password');
  if (url.search !== '' || url.hash !== '') fail('--base-url must not contain a query or a fragment');
  const testId = parsed.values['test-id'] ?? 'data-testid';
  if (!/^[a-z][a-z0-9-]*$/.test(testId)) fail('--test-id must be an attribute name, for example data-testid');
  return { name, url, testId };
}

const { name, url, testId } = parse();
for (const folder of Object.values(targets)) {
  if (existsSync(path.join(repoRoot, folder, name))) fail(`${folder}/${name} already exists`);
}
const clash = shellFileContaining(name);
if (clash !== undefined) fail(`the name "${name}" already appears in ${clash}, so shell:check would fail. Choose a more specific name`);

const envPrefix = name.toUpperCase().replaceAll('-', '_');
const values: Record<string, string> = {
  name,
  envPrefix,
  testId,
  displayName: name.split('-').map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
  baseURL: url.href.replace(/\/$/, ''),
  host: url.host,
};

function write(relative: string, content: string): void {
  const file = path.join(repoRoot, relative);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, content, { flag: 'wx' });
  console.log(`  created ${relative}`);
}

console.log(`Creating app pack "${name}"`);
for (const template of files(templates)) {
  const [group = '', ...rest] = path.relative(templates, template).split(path.sep);
  const folder = targets[group];
  if (folder === undefined) continue;
  const content = readFileSync(template, 'utf8').replace(/\{\{(\w+)\}\}/g, (match, key: string) => values[key] ?? match);
  write(path.join(folder, name, ...rest).replace(/\.tmpl$/, ''), content);
}
for (const folder of ['stories', 'specs']) write(path.join(folder, name, '.gitkeep'), '');

console.log(`
Next steps:
  1. Select the app in this terminal:  export APP=${name}
  2. Fill in the TODO lines in src/apps/${name}/app.profile.ts
  3. Check this machine:               npm run doctor
  4. Run the first test:               npm run test:public
  5. Record the start page:            npm run explore
  6. Check the knowledge files:        npm run knowledge:check
  Signed-in tests need ${envPrefix}_USERNAME and ${envPrefix}_PASSWORD. A person adds them to
  ~/.config/automan/.env. Add the two names (no values) to .env.example.
  Guide: docs/07-porting/README.md`);
