/**
 * Deterministic repair of a broken locator. No AI involved.
 *
 * Given the fingerprint recorded while the locator worked, rank every element
 * on the current page and accept the best one only when it is clearly the same
 * element: a high score AND a clear lead over the runner-up. Otherwise refuse,
 * because a missing element is more likely a product bug than a renamed one.
 */
import type { Locator, Page } from '@playwright/test';
import { CLAIMED, rankCandidates, type Candidate, type Fingerprint } from './fingerprint.ts';

export const ACCEPT_SCORE = 0.6;
export const ACCEPT_MARGIN = 0.15;

export type HealResult =
  | { outcome: 'healed'; method: 'similarity' | 'elimination'; expression: string; score: number; margin: number; found: Fingerprint; reason: string }
  | { outcome: 'refused'; score: number; margin: number; reason: string };

const quote = (value: string): string => `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

/** The most user-facing locator that finds exactly this element. */
async function bestExpression(page: Page, found: Fingerprint, preferTestId: boolean): Promise<string | undefined> {
  const byRole = async (): Promise<string | undefined> => {
    if (!found.role || !found.name) return undefined;
    const count = await page.getByRole(found.role as Parameters<Page['getByRole']>[0], { name: found.name, exact: true }).count();
    return count === 1 ? `page.getByRole(${quote(found.role)}, { name: ${quote(found.name)} })` : undefined;
  };
  const byTestId = async (): Promise<string | undefined> => {
    if (!found.testId) return undefined;
    return (await page.getByTestId(found.testId).count()) === 1 ? `page.getByTestId(${quote(found.testId)})` : undefined;
  };
  const order = preferTestId ? [byTestId, byRole] : [byRole, byTestId];
  for (const attempt of order) {
    const expression = await attempt();
    if (expression) return expression;
  }
  return undefined;
}

const describeChange = (known: Fingerprint, found: Fingerprint): string => {
  const changed = (['testId', 'name', 'role', 'tag', 'parent'] as const)
    .filter((key) => known[key] !== found[key])
    .map((key) => `${key}: "${known[key]}" -> "${found[key]}"`);
  return changed.length > 0 ? changed.join('; ') : 'element unchanged; locator expression was wrong';
};

const sameControl = (a: Fingerprint, b: Fingerprint): boolean => a.role === b.role && a.name === b.name && a.testId === b.testId;

/**
 * @param claimed Other locators of the same page that still work. Their elements are
 *   excluded, which is what makes "the only one left" a safe conclusion.
 */
export async function heal(page: Page, known: Fingerprint, attribute: string, preferTestId: boolean, claimed: Locator[] = []): Promise<HealResult> {
  for (const locator of claimed) {
    await locator.evaluate((node, attr) => {
      node.setAttribute(attr, '1');
    }, CLAIMED);
  }
  const ranked = await rankCandidates(page, known, attribute);
  const best = ranked[0];
  const bestScore = best?.score ?? 0;
  // Nested wrappers of one control score alike; compare with the best element that is a different control.
  const runnerUp = best ? ranked.find((c, i) => i > 0 && !sameControl(c.fingerprint, best.fingerprint)) : undefined;
  const margin = bestScore - (runnerUp?.score ?? 0);

  if (!best || bestScore < ACCEPT_SCORE) {
    // Second chance, by elimination: exactly one unclaimed element of the same kind is left.
    const sameKind = (c: Candidate): boolean => c.fingerprint.role === known.role && c.fingerprint.tag === known.tag && c.fingerprint.type === known.type;
    const left = ranked.filter(sameKind);
    const only = left[0];
    if (claimed.length > 0 && left.length === 1 && only) {
      const expression = await bestExpression(page, only.fingerprint, preferTestId);
      if (expression) {
        return {
          outcome: 'healed',
          method: 'elimination',
          expression,
          score: only.score,
          margin,
          found: only.fingerprint,
          reason: `Found by elimination: the only ${known.role || known.tag} on the page that no other locator accounts for. ${describeChange(known, only.fingerprint)}. Low confidence: a person must confirm.`,
        };
      }
    }
    return {
      outcome: 'refused',
      score: bestScore,
      margin,
      reason: `No element is similar enough (best ${bestScore.toFixed(2)}, need ${ACCEPT_SCORE}). The element may have been removed: treat as a possible product bug.`,
    };
  }
  if (margin < ACCEPT_MARGIN) {
    return { outcome: 'refused', score: bestScore, margin, reason: `Two elements are similarly close (lead ${margin.toFixed(2)}, need ${ACCEPT_MARGIN}). A person must choose.` };
  }
  const expression = await bestExpression(page, best.fingerprint, preferTestId);
  if (!expression) {
    return { outcome: 'refused', score: bestScore, margin, reason: 'The matching element has no unique role-and-name or test id to locate it by.' };
  }
  return { outcome: 'healed', method: 'similarity', expression, score: bestScore, margin, found: best.fingerprint, reason: describeChange(known, best.fingerprint) };
}
