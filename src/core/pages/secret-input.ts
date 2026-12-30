import type { Locator } from '@playwright/test';

/**
 * Type a secret into a field without the value appearing in reports.
 *
 * Why not `locator.fill`: Playwright puts the typed value in the step title
 * (`Fill "value"`), which ends up in HTML reports and CI logs.
 * This sets the value inside the page and fires the same events a user's
 * typing fires, so frameworks such as React and Angular see the change.
 * The step is reported as "Evaluate", with no value.
 *
 * Traces still record call arguments, so `tools/scan-artifacts.ts` checks
 * every report and trace for secret values before CI uploads them.
 */
export async function fillSecret(field: Locator, secret: string): Promise<void> {
  await field.focus();
  await field.evaluate((node, value) => {
    const input = node as HTMLInputElement;
    // Use the element's native setter, so frameworks that wrap `value` still see the change.
    const descriptor = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input) as object, 'value');
    if (descriptor) Reflect.set(Object.getPrototypeOf(input) as object, 'value', value, input);
    else input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }, secret);
}
