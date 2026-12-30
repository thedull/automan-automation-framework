/**
 * Checks that the knowledge files are well formed and grounded in evidence.
 *
 *  - app-tree.yaml and ontology.yaml match their schemas
 *  - every `evidence` reference names a recorded state
 *  - every element in the tree is really present in its evidence
 *  - reports test ids seen in evidence that the tree does not cover
 *
 * Run: npm run knowledge:check     (add --strict to fail on uncovered test ids)
 */
import { Ajv } from 'ajv';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { activeAppName, repoRoot } from '../src/core/config/env.ts';

interface Element {
  id: string;
  role?: string;
  name?: string;
  testId?: string;
  testIdPattern?: string;
}
interface State {
  id: string;
  evidence: string;
  elements?: Element[];
}
interface Transition {
  id: string;
  to: string;
  via?: string;
  evidence?: string;
}
interface Block {
  id: string;
  evidence: string;
  elements: Element[];
  states?: State[];
  transitions?: Transition[];
  components?: string[];
  ignoreTestIds?: string[];
}
interface AppTree {
  app: string;
  components?: Block[];
  pages: Block[];
}
interface Grounded {
  evidence?: string[];
}
interface Ontology {
  concepts: (Grounded & { id: string; appearsOn?: string[] })[];
  relations?: (Grounded & { from: string; to: string })[];
  rules: (Grounded & { id: string; appliesTo: string[] })[];
}
interface EvidenceElement {
  testId: string;
}

const strict = process.argv.includes('--strict');
const app = activeAppName();
const dir = path.join(repoRoot, 'knowledge', app);
const problems: string[] = [];
const notes: string[] = [];

function load(file: string, schemaFile: string): unknown {
  const full = path.join(dir, file);
  if (!existsSync(full)) {
    problems.push(`${file} is missing`);
    return undefined;
  }
  const data: unknown = parse(readFileSync(full, 'utf8'));
  const schema = JSON.parse(readFileSync(path.join(repoRoot, 'tools', 'schemas', schemaFile), 'utf8')) as object;
  const validate = new Ajv({ allErrors: true, strictTypes: false }).compile(schema);
  if (!validate(data)) {
    for (const error of validate.errors ?? []) {
      problems.push(`${file}${error.instancePath}: ${error.message ?? 'invalid'}`);
    }
  }
  return data;
}

const index = existsSync(path.join(dir, 'evidence', 'index.json'))
  ? (JSON.parse(readFileSync(path.join(dir, 'evidence', 'index.json'), 'utf8')) as { states: { id: string }[] })
  : { states: [] };
const recorded = new Set(index.states.map((s) => s.id));
const evidenceCache = new Map<string, { aria: string; testIds: string[] }>();

function evidence(id: string, where: string): { aria: string; testIds: string[] } | undefined {
  if (!recorded.has(id)) {
    problems.push(`${where}: evidence "${id}" is not a recorded state`);
    return undefined;
  }
  let entry = evidenceCache.get(id);
  if (!entry) {
    const elements = JSON.parse(readFileSync(path.join(dir, 'evidence', `${id}.elements.json`), 'utf8')) as EvidenceElement[];
    entry = { aria: readFileSync(path.join(dir, 'evidence', `${id}.aria.yml`), 'utf8'), testIds: elements.map((e) => e.testId) };
    evidenceCache.set(id, entry);
  }
  return entry;
}

function duplicates(ids: string[]): string[] {
  return [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
}

/** Check elements against one evidence state; return the test ids they account for. */
function checkElements(elements: Element[], evidenceId: string, where: string): (id: string) => boolean {
  const found = evidence(evidenceId, where);
  const exact = new Set<string>();
  const patterns: RegExp[] = [];
  for (const element of elements) {
    const at = `${where} > ${element.id}`;
    if (element.testId) {
      exact.add(element.testId);
      if (found && !found.testIds.includes(element.testId)) problems.push(`${at}: test id "${element.testId}" not in evidence "${evidenceId}"`);
    }
    if (element.testIdPattern) {
      const pattern = new RegExp(`^${element.testIdPattern}$`);
      patterns.push(pattern);
      if (found && !found.testIds.some((id) => pattern.test(id))) problems.push(`${at}: no test id matches /${element.testIdPattern}/ in evidence "${evidenceId}"`);
    }
    if (element.role && element.name !== undefined && found) {
      const needle = `${element.role} ${JSON.stringify(element.name)}`;
      if (!found.aria.includes(needle)) problems.push(`${at}: ${needle} not in the accessibility snapshot of "${evidenceId}"`);
    }
  }
  return (id) => exact.has(id) || patterns.some((p) => p.test(id));
}

const tree = load('app-tree.yaml', 'app-tree.schema.json') as AppTree | undefined;
const ontology = load('ontology.yaml', 'ontology.schema.json') as Ontology | undefined;
const pageIds = new Set<string>();
const stateIds = new Set<string>();
let seenIds = 0;
let coveredIds = 0;

if (tree && problems.length === 0) {
  const components = new Map((tree.components ?? []).map((c) => [c.id, c]));
  for (const dup of duplicates([...tree.pages, ...(tree.components ?? [])].map((b) => b.id))) problems.push(`duplicate id "${dup}"`);
  for (const page of tree.pages) pageIds.add(page.id);
  for (const block of [...tree.pages, ...(tree.components ?? [])]) for (const state of block.states ?? []) stateIds.add(state.id);

  for (const block of [...(tree.components ?? []), ...tree.pages]) {
    const where = block.id;
    for (const dup of duplicates(block.elements.map((e) => e.id))) problems.push(`${where}: duplicate element id "${dup}"`);
    const matchers = [checkElements(block.elements, block.evidence, where)];
    for (const componentId of block.components ?? []) {
      const component = components.get(componentId);
      if (!component) problems.push(`${where}: unknown component "${componentId}"`);
      else matchers.push(checkElements(component.elements, block.evidence, `${where} (component ${componentId})`));
    }
    const ignore = (block.ignoreTestIds ?? []).map((p) => new RegExp(`^${p}$`));
    const covered = (id: string): boolean => matchers.some((m) => m(id)) || ignore.some((p) => p.test(id));

    const base = evidence(block.evidence, where);
    const report = (evidenceId: string, ids: string[], also: (id: string) => boolean): void => {
      const unique = [...new Set(ids)];
      const missing = unique.filter((id) => !covered(id) && !also(id));
      seenIds += unique.length;
      coveredIds += unique.length - missing.length;
      if (missing.length > 0) notes.push(`${where} [${evidenceId}]: not in the tree: ${missing.join(', ')}`);
    };
    if (base && pageIds.has(block.id)) report(block.evidence, base.testIds, () => false);

    for (const state of block.states ?? []) {
      const stateMatcher = checkElements(state.elements ?? [], state.evidence, `${where} > state ${state.id}`);
      const found = evidence(state.evidence, `${where} > state ${state.id}`);
      if (found && pageIds.has(block.id)) report(state.evidence, found.testIds, stateMatcher);
    }
    for (const transition of block.transitions ?? []) {
      const at = `${where} > transition ${transition.id}`;
      if (!pageIds.has(transition.to) && !stateIds.has(transition.to)) problems.push(`${at}: target "${transition.to}" is not a page or state`);
      if (transition.via && !block.elements.some((e) => e.id === transition.via) && !(block.states ?? []).some((s) => (s.elements ?? []).some((e) => e.id === transition.via))) {
        problems.push(`${at}: via "${transition.via}" is not an element of ${where}`);
      }
      if (transition.evidence) evidence(transition.evidence, at);
    }
  }
}

if (ontology && tree) {
  const conceptIds = new Set(ontology.concepts.map((c) => c.id));
  for (const dup of duplicates(ontology.concepts.map((c) => c.id))) problems.push(`ontology: duplicate concept "${dup}"`);
  for (const dup of duplicates(ontology.rules.map((r) => r.id))) problems.push(`ontology: duplicate rule "${dup}"`);
  const grounded = (item: Grounded, where: string): void => {
    for (const id of item.evidence ?? []) evidence(id, where);
  };
  for (const concept of ontology.concepts) {
    grounded(concept, `ontology concept ${concept.id}`);
    for (const page of concept.appearsOn ?? []) if (!pageIds.has(page)) problems.push(`ontology concept ${concept.id}: unknown page "${page}"`);
  }
  for (const relation of ontology.relations ?? []) {
    grounded(relation, `ontology relation ${relation.from}->${relation.to}`);
    for (const end of [relation.from, relation.to]) if (!conceptIds.has(end)) problems.push(`ontology relation: unknown concept "${end}"`);
  }
  for (const rule of ontology.rules) {
    grounded(rule, `ontology rule ${rule.id}`);
    for (const id of rule.appliesTo) if (!conceptIds.has(id)) problems.push(`ontology rule ${rule.id}: unknown concept "${id}"`);
  }
}

const coverage = seenIds === 0 ? 100 : Math.round((coveredIds / seenIds) * 100);
for (const note of notes) console.warn(`  note: ${note}`);
console.log(`Knowledge check for "${app}": ${recorded.size} recorded state(s), test id coverage ${coverage}% (${coveredIds}/${seenIds}).`);
if (problems.length > 0 || (strict && notes.length > 0)) {
  for (const problem of problems) console.error(`  error: ${problem}`);
  console.error(`Knowledge check failed: ${problems.length} error(s)${strict ? `, ${notes.length} uncovered note(s)` : ''}.`);
  process.exit(1);
}
console.log('Knowledge check passed.');
