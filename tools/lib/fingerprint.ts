/**
 * Element fingerprints: the facts recorded about an element while its locator
 * works, used later to find the same element again after the page changed.
 */
import type { Locator, Page } from '@playwright/test';

export interface Fingerprint {
  role: string;
  name: string;
  testId: string;
  tag: string;
  type: string;
  text: string;
  /** Nearest ancestor's test id, or its tag when it has none. */
  parent: string;
}

interface DomFacts {
  testId: string;
  tag: string;
  type: string;
  text: string;
  parent: string;
}

export const CANDIDATE_SELECTOR = (attribute: string): string =>
  `a, button, input, select, textarea, label, img, h1, h2, h3, h4, h5, h6, [role], [${attribute}]`;

function parseAria(snapshot: string): { role: string; name: string } {
  const first = (snapshot.split('\n')[0] ?? '').replace(/^- /, '');
  const match = /^([a-z]+)(?: "((?:[^"\\]|\\.)*)")?/.exec(first);
  return { role: match?.[1] ?? '', name: (match?.[2] ?? '').replace(/\\"/g, '"') };
}

export async function fingerprint(element: Locator, attribute: string): Promise<Fingerprint> {
  const facts: DomFacts = await element.evaluate((node, attr) => {
    let ancestor = node.parentElement;
    while (ancestor && !ancestor.hasAttribute(attr) && ancestor.tagName !== 'BODY') ancestor = ancestor.parentElement;
    return {
      testId: node.getAttribute(attr) ?? '',
      tag: node.tagName.toLowerCase(),
      type: node.getAttribute('type') ?? '',
      text: node.textContent.replace(/\s+/g, ' ').trim().slice(0, 80),
      parent: ancestor ? (ancestor.getAttribute(attr) ?? ancestor.tagName.toLowerCase()) : '',
    };
  }, attribute);
  const aria = parseAria(await element.ariaSnapshot().catch(() => ''));
  return { ...aria, ...facts };
}

function similarity(a: string, b: string): number {
  if (a === b) return 1;
  if (a === '' || b === '') return 0;
  const x = a.toLowerCase();
  const y = b.toLowerCase();
  if (x === y) return 0.95;
  // Dice coefficient over character pairs: tolerant of small edits, strict on different words.
  const pairs = (s: string): Map<string, number> => {
    const map = new Map<string, number>();
    for (let i = 0; i < s.length - 1; i++) map.set(s.slice(i, i + 2), (map.get(s.slice(i, i + 2)) ?? 0) + 1);
    return map;
  };
  const pa = pairs(x);
  const pb = pairs(y);
  let overlap = 0;
  for (const [pair, count] of pa) overlap += Math.min(count, pb.get(pair) ?? 0);
  const total = Math.max(x.length - 1, 0) + Math.max(y.length - 1, 0);
  return total === 0 ? 0 : (2 * overlap) / total;
}

/** Weights sum to 1. Identity signals (test id, name) weigh most; structure weighs least. */
export const WEIGHTS = { testId: 0.34, name: 0.26, role: 0.16, text: 0.08, tag: 0.06, type: 0.05, parent: 0.05 } as const;

export function score(known: Fingerprint, candidate: Fingerprint): number {
  let total = 0;
  let available = 0;
  for (const key of Object.keys(WEIGHTS) as (keyof typeof WEIGHTS)[]) {
    // A fact the known element never had (for example no test id) cannot help or hurt.
    if (known[key] === '') continue;
    available += WEIGHTS[key];
    total += WEIGHTS[key] * similarity(known[key], candidate[key]);
  }
  return available === 0 ? 0 : total / available;
}

export interface Candidate {
  fingerprint: Fingerprint;
  locator: Locator;
  score: number;
}

/** Attribute set on elements that other, still-working locators already find. They cannot be the lost element. */
export const CLAIMED = 'data-heal-claimed';

/**
 * How an element is known apart from the others: its test id when it has one,
 * otherwise its role and name. Empty when it has neither.
 */
export function identityKey(element: Fingerprint): string {
  if (element.testId) return `id:${element.testId}`;
  if (element.role && element.name) return `rn:${element.role}|${element.name}`;
  return '';
}

/** Identity keys of every visible candidate element on the page, sorted. Recorded while the locators work. */
export async function pageBaseline(page: Page, attribute: string): Promise<string[]> {
  const keys = new Set<string>();
  for (const locator of await page.locator(CANDIDATE_SELECTOR(attribute)).all()) {
    if (!(await locator.isVisible())) continue;
    const key = identityKey(await fingerprint(locator, attribute));
    if (key) keys.add(key);
  }
  return [...keys].sort();
}

/**
 * @param baseline Identity keys of the elements that were on the page when the locator
 *   still worked. An element that was already there under its own identity is a
 *   different element, however similar it looks, so it is never a candidate.
 */
export async function rankCandidates(page: Page, known: Fingerprint, attribute: string, baseline: ReadonlySet<string> = new Set()): Promise<Candidate[]> {
  const own = identityKey(known);
  const candidates: Candidate[] = [];
  for (const locator of await page.locator(CANDIDATE_SELECTOR(attribute)).all()) {
    if (!(await locator.isVisible())) continue;
    if ((await locator.getAttribute(CLAIMED)) !== null) continue;
    const candidate = await fingerprint(locator, attribute);
    const key = identityKey(candidate);
    if (key !== own && baseline.has(key)) continue;
    candidates.push({ fingerprint: candidate, locator, score: score(known, candidate) });
  }
  return candidates.sort((a, b) => b.score - a.score);
}
