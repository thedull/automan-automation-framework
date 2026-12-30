# Create the app pack and run its first test

> **Status:** `Working`
> **Audience:** QE and Developer
> **Time:** about 15 minutes (estimate). The scaffold and the first public test took under 2 seconds of machine time.

```mermaid
flowchart LR
  N["npm run new-app"] --> E["export APP"] --> P["fill app.profile.ts"] --> D["npm run doctor"] --> T["npm run test:public"]
```

**In short:** one command creates a small app pack that already works. Then you replace the guesses in the profile with facts.

## Purpose

Every application starts from the same files, so nobody copies another application's page objects or faults.

## Prerequisites

- The answers from [Before you start](01-before-you-start.md).
- Dependencies and the browser are installed ([Setup](../01-setup/02-clone-and-install.md)).

## Steps

1. Create the pack. The name uses lowercase letters, digits and hyphens, and starts with a letter.

   ```bash
   npm run new-app -- scratch-shop --base-url https://example.com
   ```

   **Expected:**

   ```text
   Creating app pack "scratch-shop"
     created knowledge/scratch-shop/app-tree.yaml
     ...
     created specs/scratch-shop/.gitkeep

   Next steps:
     1. Select the app in this terminal:  export APP=scratch-shop
     ...
   ```

   Options: `--test-id <attribute>` (default `data-testid`). Without `--base-url` the address is `https://example.com`.

2. Select the app for this terminal. Every later command needs it. Without it, commands use `defaultApp` in `automan.config.json`.

   ```bash
   export APP=scratch-shop
   ```

   **Expected:** no output.

3. Open `src/apps/scratch-shop/app.profile.ts` and fill in the fields. (Editing was not run while writing.)

   | Field | What it is for |
   |---|---|
   | `name` | The folder name of the pack. Do not change it |
   | `displayName` | The name shown in reports |
   | `baseURL` | The test environment. Tests open paths relative to it |
   | `allowedHosts` | The only hosts the browser may call. Must include the host of `baseURL` |
   | `testIdAttribute` | The attribute that `getByTestId` reads |
   | `defaultUser` | The user most tests run as. Must be a key of `users` |
   | `signedInPath` | A page only a signed-in user sees. Sign-in uses it to prove success |
   | `sessionMaxAgeMinutes` | How long a saved session stays valid. Optional. Set it a little below the real lifetime; tools sign in again when the saved file is older |
   | `redactTestIds` | Elements whose text must not be stored in evidence (credentials, personal data) |
   | `users` | User types. Each has a `description`, `usernameEnv` or `username`, `passwordEnv`, and optionally `canSignIn: false` |
   | `faults` | Faulty user types, if the application ships them. Usually empty |

4. Add the variable names, with no values, to `.env.example`. (Not run while writing.)

5. Check the machine and the app.

   ```bash
   npm run doctor
   ```

   **Expected** (before any credentials exist; the home folder is shown as `~`):

   ```text
   Doctor for app "scratch-shop"

     [ok  ] Node.js: v26.10.0
     [ok  ] Dependencies: node_modules
     [ok  ] Browser: Chromium for Playwright
     [ok  ] git: git version 2.54.0 (Apple Git-157)
     [ok  ] GitHub CLI: gh signed in
     [todo] Credentials file: ~/.config/automan/.env not found
            fix: Create it from .env.example (docs/01-setup/03-credentials.md).
     [todo] Credentials: standard: SCRATCH_SHOP_USERNAME length 0, SCRATCH_SHOP_PASSWORD length 0
            fix: Set SCRATCH_SHOP_USERNAME, SCRATCH_SHOP_PASSWORD in ~/.config/automan/.env
     [todo] Saved session: playwright/.auth/scratch-shop-standard.json
            fix: Run: npm test (signs in and saves the session)

   Ready for public tests. 3 item(s) still needed for signed-in tests.
   ```

6. Run the first test. It opens `/` and checks that the application answers.

   ```bash
   npm run test:public
   ```

   **Expected:**

   ```text
   Running 1 test using 1 worker
     ✓  1 [public] › tests/scratch-shop/home.public.spec.ts:5:3 › Seed › the start page responds @seed (377ms)
     1 passed (636ms)
   ```

## Check

```bash
npm run typecheck
```

**Expected:** no error lines. `npm run knowledge:check` still fails until you [explore](04-explore-and-map.md).

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| `new-app: "Bad" is not a valid name: ...` | Capital letters or other characters | Use lowercase letters, digits and hyphens |
| `new-app: the name "home" already appears in src/core/config/env.ts, so shell:check would fail. ...` | The shell text already contains that name. `new-app` refuses it even inside a longer word; `npm run shell:check` itself matches whole names only | Choose a more specific name |
| `new-app: src/apps/scratch-shop already exists` | A pack with this name exists | Use another name. The tool never overwrites |
| `BASE_URL host "other.example.org" is not in allowedHosts of app "scratch-shop". Add it to the app profile first.` | The `BASE_URL` variable points elsewhere | Unset it, or add the host to `allowedHosts` |
| The page does not load, or parts are missing | A redirect or an asset uses a host that is not allowed | Add the host to `allowedHosts`. The test report attaches `blocked-hosts` |

## Done when

- `npm run doctor` says `Ready for public tests.`
- `npm run test:public` passes.
- No line marked `TODO` in the profile is still a guess.
