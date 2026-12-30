/**
 * Refuse to publish test artifacts that contain a secret.
 *
 * Scans reports, traces and results for the value of every password variable
 * named in the app profile. Zip files (traces) are searched inside.
 * On a hit, the artifact folders are deleted and the command exits 1.
 *
 * Run: npm run scan:artifacts
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';
import { loadEnvFiles, loadProfile, repoRoot } from '../src/core/config/env.ts';

loadEnvFiles();
const profile = await loadProfile();
const secrets = [...new Set(Object.values(profile.users).map((u) => process.env[u.passwordEnv]).filter((v): v is string => Boolean(v)))];
const folders = ['playwright-report', 'test-results', 'blob-report'].map((f) => path.join(repoRoot, f)).filter((f) => existsSync(f));

if (secrets.length === 0) {
  console.log('Artifact scan: no password variables are set, so nothing can have leaked.');
  process.exit(0);
}

function* walk(dir: string): Generator<string> {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) yield* walk(full);
    else yield full;
  }
}

function contains(buffer: Buffer): boolean {
  return secrets.some((secret) => buffer.includes(secret) || buffer.includes(Buffer.from(secret).toString('base64')));
}

const hits: string[] = [];
let scanned = 0;
for (const folder of folders) {
  for (const file of walk(folder)) {
    scanned += 1;
    const data = file.endsWith('.zip')
      ? execFileSync('unzip', ['-p', file], { maxBuffer: 1024 * 1024 * 1024 })
      : readFileSync(file);
    if (contains(data)) hits.push(path.relative(repoRoot, file));
    // The HTML report embeds a base64 zip of its data.
    if (file.endsWith('.html')) {
      const match = /window\.playwrightReportBase64\s*=\s*"data:application\/zip;base64,([^"]+)"/.exec(data.toString('utf8'));
      if (match?.[1]) {
        const all = execFileSync('python3', ['-c', 'import sys,zipfile,io;z=zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read()));[sys.stdout.buffer.write(z.read(n)) for n in z.namelist()]'], {
          input: Buffer.from(match[1], 'base64'),
          maxBuffer: 1024 * 1024 * 1024,
        });
        if (contains(all)) hits.push(`${path.relative(repoRoot, file)} (embedded report data)`);
      }
    }
  }
}

if (hits.length > 0) {
  for (const folder of folders) rmSync(folder, { recursive: true, force: true });
  console.error(`Artifact scan FAILED: a secret value was found in ${hits.length} file(s):\n` + hits.map((h) => `  ${h}`).join('\n'));
  console.error('The artifact folders were deleted so they cannot be uploaded. Use fillSecret() for secret fields.');
  process.exit(1);
}
console.log(`Artifact scan passed: ${scanned} file(s) checked, no secret values found.`);
