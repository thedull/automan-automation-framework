import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import type { AppProfile, UserProfile } from '../app-profile.ts';

const repoRoot = path.resolve(import.meta.dirname, '../../..');

/**
 * Load credentials from env files without overriding variables already set
 * (so CI secrets win). Order: repo `.env`, then `~/.config/automan/.env`.
 */
export function loadEnvFiles(): string[] {
  const candidates = [path.join(repoRoot, '.env'), path.join(homedir(), '.config', 'automan', '.env')];
  const loaded: string[] = [];
  for (const file of candidates) {
    if (!existsSync(file)) continue;
    for (const line of readFileSync(file, 'utf8').split('\n')) {
      const match = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/.exec(line);
      if (!match) continue;
      const [, key, raw] = match;
      if (key === undefined || raw === undefined) continue;
      process.env[key] ??= raw.replace(/^(['"])(.*)\1$/, '$2');
    }
    loaded.push(file);
  }
  return loaded;
}

/** Name of the app pack to run: `APP` env var, else `defaultApp` in automan.config.json. */
export function activeAppName(): string {
  if (process.env.APP) return process.env.APP;
  const config = JSON.parse(readFileSync(path.join(repoRoot, 'automan.config.json'), 'utf8')) as {
    defaultApp: string;
  };
  return config.defaultApp;
}

export async function loadProfile(appName = activeAppName()): Promise<AppProfile> {
  const file = path.join(repoRoot, 'src', 'apps', appName, 'app.profile.ts');
  if (!existsSync(file)) throw new Error(`No app pack "${appName}": ${file} not found`);
  const module = (await import(file)) as { default: AppProfile };
  return module.default;
}

export interface Credentials {
  username: string;
  password: string;
}

export class MissingCredentialsError extends Error {}

/** Names of env vars a user needs that are not set. Empty means ready. */
export function missingEnvFor(user: UserProfile): string[] {
  const names = [user.usernameEnv, user.passwordEnv].filter((n): n is string => Boolean(n));
  return names.filter((name) => !process.env[name]);
}

/** Resolve a user's credentials from the environment. Never log the result. */
export function credentialsFor(profile: AppProfile, userKey: string): Credentials {
  const user = profile.users[userKey];
  if (!user) throw new Error(`Unknown user "${userKey}" for app "${profile.name}"`);
  const missing = missingEnvFor(user);
  if (missing.length > 0) {
    throw new MissingCredentialsError(
      `Missing environment variable(s) ${missing.join(', ')} for user "${userKey}". ` +
        `Create ~/.config/automan/.env from .env.example (see docs/01-setup).`,
    );
  }
  const username = user.username ?? process.env[user.usernameEnv ?? ''];
  const password = process.env[user.passwordEnv];
  if (!username || !password) throw new MissingCredentialsError(`Incomplete credentials for "${userKey}"`);
  return { username, password };
}

export function authFile(appName: string, userKey: string): string {
  return path.join(repoRoot, 'playwright', '.auth', `${appName}-${userKey}.json`);
}

export { repoRoot };
