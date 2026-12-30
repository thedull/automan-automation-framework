# 0002: Shell and app pack, joined by an app profile

**Status:** Accepted. Partly built.

## Context

The product is a framework that can be moved to another application. Tests for the practice app alone have little value. Application facts that leak into the framework make a move expensive.

The **shell** is the reusable part. An **app pack** is everything made for one application. The **app profile** is one file, `app.profile.ts`, that holds the facts the shell needs.

## Options considered

| Option | Good | Bad |
|---|---|---|
| Shell plus app packs in one repository | One place to work. A check can enforce the border. | Needs discipline and tooling. |
| Shell as a separately published package | Very strong border. | Release overhead before the design is stable. |
| Copy the whole repository for each app | Easy at first. | Fixes do not flow back. |

## Decision

- Shell: `src/core`, `tools`, `.github`, the Playwright and lint configuration.
- App pack: `src/apps/<app>`, `knowledge/<app>`, `stories/<app>`, `specs/<app>`, `tests/<app>`.
- The profile holds base URL, allowed hosts, test-id attribute, users, default user, signed-in path and faults. The contract is [`app-profile.ts`](../../src/core/app-profile.ts).
- [`automan.config.json`](../../automan.config.json) or the `APP` environment variable selects the app.

## Consequences

- Built: `npm run shell:check` fails if shell files name an app, and lint stops `src/core` importing from app packs.
- Built: the Sauce Demo pack has a profile, fixtures, one page object and first tests. `knowledge` holds an exploration plan and first evidence. `stories` and `specs` are still empty.
- Planned: `npm run new-app` to create an empty app pack, and a rehearsal on a second application.
- One current exception: the CI workflow uses secret names that belong to the practice app (`SAUCE_...`). The shell check looks for the app name only, so it does not catch this.

## How we will know it was wrong

- The second application needs many changes in shell files. The target is none.
