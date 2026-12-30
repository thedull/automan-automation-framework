/** Read stories (Markdown with front matter) and their Gherkin features. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { repoRoot } from '../../src/core/config/env.ts';

export interface Criterion {
  id: string;
  tag: string;
  text: string;
  /** Reason the criterion cannot be automated yet; empty when it should have a test. */
  pending: string;
  scenarios: string[];
}
export interface Story {
  id: string;
  title: string;
  status: 'provisional' | 'approved';
  file: string;
  criteria: Criterion[];
}

export function loadStories(app: string): Story[] {
  const dir = path.join(repoRoot, 'stories', app);
  if (!existsSync(dir)) return [];
  const stories: Story[] = [];
  for (const name of readdirSync(dir).filter((f) => /^US-\d+.*\.md$/.test(f)).sort()) {
    const text = readFileSync(path.join(dir, name), 'utf8');
    const front = /^---\n([\s\S]*?)\n---\n/.exec(text);
    if (!front?.[1]) throw new Error(`${name}: missing front matter`);
    const meta = parse(front[1]) as { id: string; title: string; status: Story['status']; pending?: Record<string, string> };
    const feature = path.join(dir, name.replace(/\.md$/, '.feature'));
    const featureText = existsSync(feature) ? readFileSync(feature, 'utf8') : '';
    const criteria: Criterion[] = [];
    for (const match of text.matchAll(/^- \*\*(AC\d+)\*\*[:.]?\s*(.+)$/gm)) {
      const [, ac, body] = match;
      if (!ac || !body) continue;
      const tag = `@${meta.id}-${ac}`;
      const scenarios: string[] = [];
      // A scenario belongs to a criterion when the tag line just above it carries the criterion's tag.
      for (const scenario of featureText.matchAll(/((?:^[ \t]*@.*\n)+)[ \t]*Scenario(?: Outline)?:\s*(.+)$/gm)) {
        if (scenario[1]?.split(/\s+/).includes(tag) && scenario[2]) scenarios.push(scenario[2].trim());
      }
      criteria.push({ id: ac, tag, text: body.trim(), pending: meta.pending?.[ac] ?? '', scenarios });
    }
    stories.push({ id: meta.id, title: meta.title, status: meta.status, file: path.relative(repoRoot, path.join(dir, name)), criteria });
  }
  return stories;
}
