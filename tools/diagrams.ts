/**
 * Generate diagrams and tables from the knowledge files, so the pictures can
 * never disagree with the data.
 *
 *   npm run diagrams            write docs/generated/<app>/app-tree.md and ontology.md
 *   npm run diagrams -- --check exit 1 when the generated files are out of date
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { activeAppName, repoRoot } from '../src/core/config/env.ts';

interface Element {
  id: string;
  kind: string;
  purpose: string;
  role?: string;
  name?: string;
  testId?: string;
  testIdPattern?: string;
}
interface State {
  id: string;
  description: string;
  evidence: string;
}
interface Transition {
  id: string;
  action: string;
  to: string;
  status: string;
}
interface Block {
  id: string;
  path?: string;
  auth?: string;
  purpose: string;
  evidence: string;
  elements: Element[];
  states?: State[];
  transitions?: Transition[];
  components?: string[];
}
interface AppTree {
  app: string;
  components?: Block[];
  pages: Block[];
}
interface Grounded {
  status: string;
  evidence?: string[];
  reason?: string;
}
interface Ontology {
  concepts: (Grounded & { id: string; name: string; definition: string; attributes?: { name: string; type: string; notes?: string }[] })[];
  relations?: (Grounded & { from: string; type: string; to: string; cardinality?: string })[];
  rules: (Grounded & { id: string; statement: string; appliesTo: string[] })[];
}

const app = activeAppName();
const dir = path.join(repoRoot, 'knowledge', app);
const tree = parse(readFileSync(path.join(dir, 'app-tree.yaml'), 'utf8')) as AppTree;
const ontology = parse(readFileSync(path.join(dir, 'ontology.yaml'), 'utf8')) as Ontology;

const node = (id: string): string => id.replace(/[^A-Za-z0-9]/g, '_');
const label = (text: string): string => `"${text.replace(/"/g, "'").replace(/[<>]/g, '')}"`;
const cell = (text: string): string => text.replace(/\|/g, '/').replace(/\n/g, ' ');
const header = (title: string, source: string): string[] => [
  `# ${title}`,
  '',
  `> **Generated** from \`knowledge/${app}/${source}\` by \`npm run diagrams\`. Do not edit by hand.`,
  '',
];
const grounding = (item: Grounded): string => (item.status === 'observed' ? `observed: ${(item.evidence ?? []).map((e) => `\`${e}\``).join(', ')}` : `**assumed**: ${item.reason ?? ''}`);

function appTreeDoc(): string {
  const lines = [...header(`Application tree: ${app}`, 'app-tree.yaml'), '## Pages, states and transitions', '', '```mermaid', 'flowchart LR'];
  const blocks = [...tree.pages, ...(tree.components ?? [])];
  for (const page of tree.pages) {
    lines.push(`  subgraph ${node(page.id)}_g[${label(`${page.id}  ${page.path ?? ''}`)}]`);
    lines.push(`    ${node(page.id)}[${label(page.id)}]`);
    for (const state of page.states ?? []) lines.push(`    ${node(state.id)}([${label(state.id)}])`);
    lines.push('  end');
  }
  for (const block of blocks) {
    for (const transition of block.transitions ?? []) {
      const arrow = transition.status === 'observed' ? '-->' : '-.->';
      lines.push(`  ${node(block.id)} ${arrow}|${label(transition.action)}| ${node(transition.to)}`);
    }
  }
  lines.push('```', '', 'Boxes are pages, rounded boxes are states of a page. Dotted arrows are assumed, not yet observed.', '');
  for (const block of blocks) {
    const isPage = tree.pages.includes(block);
    lines.push(`## ${isPage ? 'Page' : 'Component'}: ${block.id}`, '', block.purpose, '');
    if (isPage) lines.push(`- Path: \`${block.path ?? ''}\`  Sign-in: ${block.auth ?? ''}  Evidence: \`${block.evidence}\``);
    if (block.components?.length) lines.push(`- Components: ${block.components.map((c) => `\`${c}\``).join(', ')}`);
    lines.push('', '| Element | Kind | Role and name | Test id | Purpose |', '|---|---|---|---|---|');
    for (const e of block.elements) {
      lines.push(`| ${e.id} | ${e.kind} | ${e.role ? `${e.role} "${e.name ?? ''}"` : '-'} | ${e.testId ? `\`${e.testId}\`` : e.testIdPattern ? `pattern \`${e.testIdPattern}\`` : '-'} | ${cell(e.purpose)} |`);
    }
    if (block.states?.length) {
      lines.push('', '| State | Description | Evidence |', '|---|---|---|');
      for (const s of block.states) lines.push(`| ${s.id} | ${cell(s.description)} | \`${s.evidence}\` |`);
    }
    lines.push('');
  }
  return lines.join('\n');
}

function ontologyDoc(): string {
  const lines = [...header(`Business domain: ${app}`, 'ontology.yaml'), '## Concepts and relations', '', '```mermaid', 'flowchart LR'];
  for (const concept of ontology.concepts) lines.push(`  ${node(concept.id)}[${label(concept.name)}]`);
  for (const relation of ontology.relations ?? []) {
    const arrow = relation.status === 'observed' ? '-->' : '-.->';
    lines.push(`  ${node(relation.from)} ${arrow}|${label(`${relation.type}${relation.cardinality ? ` (${relation.cardinality})` : ''}`)}| ${node(relation.to)}`);
  }
  lines.push('```', '', '## Concepts', '', '| Concept | Definition | Attributes | Grounding |', '|---|---|---|---|');
  for (const c of ontology.concepts) {
    lines.push(`| **${c.name}** (\`${c.id}\`) | ${cell(c.definition)} | ${(c.attributes ?? []).map((a) => `${a.name}: ${a.type}`).join('<br>') || '-'} | ${grounding(c)} |`);
  }
  lines.push('', '## Business rules', '', '| Rule | Statement | Applies to | Grounding |', '|---|---|---|---|');
  for (const r of ontology.rules) lines.push(`| ${r.id} | ${cell(r.statement)} | ${r.appliesTo.map((a) => `\`${a}\``).join(', ')} | ${grounding(r)} |`);
  lines.push('');
  return lines.join('\n');
}

const outDir = path.join(repoRoot, 'docs', 'generated', app);
const outputs: [string, string][] = [
  ['app-tree.md', appTreeDoc()],
  ['ontology.md', ontologyDoc()],
];
if (process.argv.includes('--check')) {
  const stale = outputs.filter(([file, text]) => !existsSync(path.join(outDir, file)) || readFileSync(path.join(outDir, file), 'utf8') !== text).map(([file]) => file);
  if (stale.length > 0) {
    console.error(`Generated diagrams are out of date: ${stale.join(', ')}. Run: npm run diagrams`);
    process.exit(1);
  }
  console.log('Generated diagrams are up to date.');
} else {
  mkdirSync(outDir, { recursive: true });
  for (const [file, text] of outputs) writeFileSync(path.join(outDir, file), text);
  console.log(`Wrote ${outputs.map(([f]) => path.join('docs/generated', app, f)).join(', ')}`);
}
