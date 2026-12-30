/**
 * CI helper: pass the active app's test credentials from repository secrets
 * to later steps, without the workflow naming any app-specific variable.
 *
 * Reads SECRETS_JSON (the `toJSON(secrets)` of the workflow), keeps only the
 * variables named in the app profile, masks them in logs, and writes them to
 * $GITHUB_ENV. Sets the step output `ready` to true when none are missing.
 */
import { appendFileSync } from 'node:fs';
import { loadProfile } from '../src/core/config/env.ts';

const profile = await loadProfile();
const secrets = JSON.parse(process.env.SECRETS_JSON ?? '{}') as Record<string, string>;
const names = new Set<string>();
for (const user of Object.values(profile.users)) {
  if (user.usernameEnv) names.add(user.usernameEnv);
  names.add(user.passwordEnv);
}
const missing = [...names].filter((name) => !secrets[name]);
const envFile = process.env.GITHUB_ENV;
const outputFile = process.env.GITHUB_OUTPUT;
if (!envFile || !outputFile) throw new Error('This tool only runs inside GitHub Actions.');
for (const name of names) {
  const value = secrets[name];
  if (!value) continue;
  console.log(`::add-mask::${value}`);
  appendFileSync(envFile, `${name}=${value}\n`);
}
appendFileSync(outputFile, `ready=${String(missing.length === 0)}\n`);
if (missing.length > 0) {
  console.log(`::warning title=Signed-in tests will not run::Repository secrets not set: ${missing.join(', ')}. Only the public tests run.`);
} else {
  console.log(`Credentials ready for app "${profile.name}": ${[...names].join(', ')}`);
}
