# Store test credentials safely, on your machine and in GitHub

**No credentials yet? Skip to [04-first-green-test](04-first-green-test.md); public tests need none.**

> **Status:** `Working` (the file loading is in `src/core/config/env.ts`; signing in with the practice credentials has been run)
> **Audience:** QE and Developer
> **Time:** about 10 minutes

```mermaid
flowchart LR
  Ex[".env.example: names only"] --> F["~/.config/automan/.env: your values, mode 600"]
  F -->|"read by tests"| T["Local test run"]
  F -->|"gh secret set TEST_ENV"| S["One GitHub secret: TEST_ENV"] --> CI["CI run"]
```

**In short:** credentials live in one private file outside the repository. You type them there yourself. They never go into git, a chat, or an agent prompt.

## Purpose

Signed-in tests need a user name and password. The repository lists only the variable names.

## Prerequisites

- A cloned repository ([Clone and install](02-clone-and-install.md)).
- The test credentials. For Sauce Demo they are shown on its login page; use the standard user.

## Rules

- Never commit credentials. `.env` files are ignored by git, but check before you commit.
- Never paste a credential into a chat or give it to an agent. Edit the file yourself.
- Keep **one** file. A `.env` file in the repository folder is read first. Even an empty line such as `SAUCE_PASSWORD=` there hides the value in your home folder.
- A variable already set in your terminal wins over both files. This is how CI secrets work.
- Write `NAME=value` with no `export` and no spaces after the value (trailing spaces become part of it).

## Steps

1. Create the private folder and file from the example. The `-n` option never overwrites an existing file.

   ```bash
   mkdir -p ~/.config/automan && cp -n .env.example ~/.config/automan/.env
   ```

   **Expected:** no output.

2. Make the file readable only by you.

   ```bash
   chmod 600 ~/.config/automan/.env
   ```

   **Expected:** no output.

3. Open the file and fill in the two values. Save and close.

   ```bash
   open -e ~/.config/automan/.env
   ```

   **Expected:** TextEdit opens with `SAUCE_USERNAME=` and `SAUCE_PASSWORD=`.

4. Check the permission.

   ```bash
   stat -f '%Lp' ~/.config/automan/.env
   ```

   **Expected:** `600`

5. Check the content without showing values. This prints only names and lengths.

   ```bash
   awk -F= '/^[A-Za-z_]/ {print $1, "length=" length(substr($0, length($1) + 2))}' ~/.config/automan/.env
   ```

   **Expected:** two lines such as `SAUCE_USERNAME length=N` and `SAUCE_PASSWORD length=N`, with `N` greater than 0.

6. For CI, store the whole file as one GitHub repository secret named `TEST_ENV`. The workflow then needs no app-specific names. You need permission to manage the repository's secrets. Run this inside your clone.

   ```bash
   gh secret set TEST_ENV < ~/.config/automan/.env
   ```

   **Expected:** one confirmation line for `TEST_ENV`. (Not run while writing.)

7. Confirm the names are stored. GitHub never shows the values.

   ```bash
   gh secret list
   ```

   **Expected:** `TEST_ENV` in the list. (Not run while writing.)

## Check

Run `npm test` as described in [First green test](04-first-green-test.md). The sign-in tests pass.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| `Missing environment variable(s) SAUCE_USERNAME, SAUCE_PASSWORD for user "standard". Create ~/.config/automan/.env from .env.example (see docs/01-setup).` | The file is missing, in the wrong place, or has empty values | Repeat steps 1 to 5. Look for a `.env` file in the repository folder that hides it |
| `gh secret set` reports a permission error | You may not manage this repository's secrets | Ask the repository owner to run it |
| CI warns `Signed-in tests will not run` | The `TEST_ENV` secret is missing or lacks a value | Do step 6 |

## Done when

- The file has mode `600` and both names have a length above 0.
- The repository has the `TEST_ENV` secret, if you maintain CI.

**Before you share a report** from a signed-in run, read [this risk](../04-best-practices/sign-in.md#known-risk-the-password-can-reach-the-report). Use only practice passwords.
