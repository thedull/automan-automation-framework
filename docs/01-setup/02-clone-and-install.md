# Clone the repository and install it

> **Status:** `Working`
> **Audience:** Everyone
> **Time:** about 10 minutes

```mermaid
flowchart LR
  C["Clone"] --> D["Go into folder"] --> I["npm ci"] --> B["Install browser"] --> K["npm run check"]
```

**In short:** copy the repository, install its packages and the test browser, then run the static checks.

## Purpose

Get a working copy on your machine.

## Prerequisites

- The tools from [Set up your machine](01-machine.md).
- An internet connection. The repository is [public](https://github.com/thedull/automan-automation-framework), so you do not need to sign in to GitHub to clone it.

## Steps

1. Clone the repository.

   ```bash
   git clone https://github.com/thedull/automan-automation-framework.git
   ```

   **Expected:** a new folder `automan-automation-framework`. (Output not recorded while writing.) If you prefer the GitHub CLI, `gh repo clone thedull/automan-automation-framework` is an optional alternative; it needs a sign-in.

2. Go into the folder. Run all later commands here.

   ```bash
   cd automan-automation-framework
   ```

   **Expected:** no output.

3. If you use nvm, select the right Node version. The file `.nvmrc` names it.

   ```bash
   nvm use
   ```

   **Expected:** a line saying it is using a version that is `v22.18` or newer (`.nvmrc` says `24`). If nvm says that this version is not installed, run `nvm install`, then `nvm use`.

   Check the version that is active:

   ```bash
   node --version
   ```

   **Expected:** `v22.18` or newer. If it is older, run `nvm install` in this folder, then `nvm use`, and check again. Without nvm, install a newer Node.js ([machine setup](01-machine.md)).

4. Install the packages. `npm ci` installs the exact versions in `package-lock.json`.

   ```bash
   npm ci
   ```

   **Expected:** ends without any line starting `npm error`. (Output not recorded while writing.)

5. Download the browser for the tests.

   ```bash
   npx playwright install chromium
   ```

   **Expected:** ends without an error. It may print download progress. (Output not recorded while writing.)

6. Run the static checks.

   ```bash
   npm run check
   ```

   **Expected:** no errors. The last lines are:

   ```text
   Knowledge check for "saucedemo": 5 recorded state(s), test id coverage 100% (43/43).
   Knowledge check passed.
   ```

   Lines that start with `strict mode:` may appear above them. They are warnings, not a failure. The counts change as the knowledge files grow.

## Check

```bash
npx playwright --version
```

**Expected:** `Version 1.66.1`.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| `This project needs Node.js 22.18 or newer. You have X.` | Node is too old | `nvm install`, then `nvm use` ([troubleshooting](05-troubleshooting.md#machine-and-setup)) |
| `npm ci` reports that `package.json` and `package-lock.json` are not in sync | Someone changed one without the other | Ask the author of the change; do not edit the lock file by hand |
| `git clone` says the repository was not found | The address is mistyped | Copy the command in step 1 again |

## Done when

- `npm run check` passes.
- Next, with no credentials yet (the usual case for a new learner): [First green test](04-first-green-test.md). The public tests need none.
- If you already have the test credentials: [Credentials](03-credentials.md), then [First green test](04-first-green-test.md).
