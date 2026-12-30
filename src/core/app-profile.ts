/**
 * The contract between the shell and an app pack.
 *
 * Everything the shell needs to know about one application lives in that
 * app's `app.profile.ts`. The shell never names an application.
 */

/** A user type the tests can sign in as. Values are never stored here, only env var names. */
export interface UserProfile {
  /** Short description shown in reports and docs. */
  description: string;
  /** Literal username, for public demo personas. Use `usernameEnv` for anything private. */
  username?: string;
  /** Name of the environment variable holding the username. */
  usernameEnv?: string;
  /** Name of the environment variable holding the password. */
  passwordEnv: string;
  /** False for users that must not be able to sign in (negative tests). Default true. */
  canSignIn?: boolean;
}

/** A known, deliberate defect source used to prove that tests can fail. */
export interface FaultProfile {
  id: string;
  description: string;
  /** Sign in as this user to trigger the fault, if the app ships faulty personas. */
  user?: string;
}

export interface AppProfile {
  /** Folder name of the app pack, e.g. the `x` in `src/apps/x`. */
  name: string;
  displayName: string;
  baseURL: string;
  /**
   * Hosts the browser may talk to. Requests to any other host are aborted,
   * so tests cannot leak data to or depend on third parties.
   */
  allowedHosts: string[];
  /** Attribute used by `getByTestId`. */
  testIdAttribute: string;
  /** User types, keyed by a short role name. */
  users: Record<string, UserProfile>;
  /** The user most tests run as. Must be a key of `users`. */
  defaultUser: string;
  /** Path that shows a signed-in page, used to confirm sign-in worked. */
  signedInPath: string;
  /**
   * How long a saved session stays valid, in minutes. Tools that reuse the saved
   * session sign in again when it is older than this. Leave out when sessions do
   * not expire within a working day.
   */
  sessionMaxAgeMinutes?: number;
  faults: FaultProfile[];
  /**
   * Test ids of elements whose own text must never be stored in evidence,
   * for example a panel that displays credentials or personal data.
   * Values of password environment variables are always redacted as well.
   */
  redactTestIds?: string[];
  /** Limits and safety rules for free discovery (`npm run discover`). */
  discovery?: DiscoveryProfile;
}

export interface DiscoveryProfile {
  /**
   * Regular expressions matched against an action's label, for example
   * `button "Delete account"`. Matching controls are listed but never used.
   * Put every control here that changes data you cannot afford to change.
   */
  avoid?: string[];
  /** Stop after this many distinct states. Default 60. */
  maxStates?: number;
  /** Stop following a route after this many actions. Default 8. */
  maxDepth?: number;
  /**
   * A menu or dialog with at least this many controls is explored once, not again on every page it opens over.
   * Default 3, so that two-button confirmation dialogs are always explored where they appear.
   */
  sharedOverlayMinControls?: number;
  /** Values typed into fields, keyed by a regular expression on the field's name. Never put a real credential here. */
  sampleValues?: Record<string, string>;
}

export function defineProfile(profile: AppProfile): AppProfile {
  if (!(profile.defaultUser in profile.users)) {
    throw new Error(`defaultUser "${profile.defaultUser}" is not in users of app "${profile.name}"`);
  }
  const baseHost = new URL(profile.baseURL).host;
  if (!profile.allowedHosts.includes(baseHost)) {
    throw new Error(`allowedHosts of app "${profile.name}" must include its own host ${baseHost}`);
  }
  return profile;
}
