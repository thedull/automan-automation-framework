# 0008: A host allow-list guard in every test

**Status:** Accepted. Built, with limits.

## Context

Tests must not depend on third parties. A test run must not send application data to places the team has not approved. A **host** is the server name in a web address.

## Options considered

| Option | Good | Bad |
|---|---|---|
| Allow-list in the test fixtures | Works on every machine; listed per app. | Covers only what goes through the test browser. |
| Network firewall on the runner | Covers all traffic. | Needs control of the runner; hard on a laptop. |
| Trust the tests | No work. | No protection. |

## Decision

The base fixture aborts each HTTP or HTTPS request to a host that is not in the profile's `allowedHosts`. Blocked hosts are attached to the test result. See [`host-guard.ts`](../../src/core/guards/host-guard.ts).

## Consequences

- The Sauce Demo profile allows only the Sauce Demo host.
- Limits: the guard does not cover WebSockets, requests made with Playwright's API request client, or browsers started by other tools (for example interactive exploration by agents). The repository's [explorer script](../../tools/explore.ts) installs the same guard.
- The `BASE_URL` variable can point the tests at another environment, only if its host is in the list. The explorer and healer read it too.
- The list is set in each app profile. Changing a profile changes what is allowed, so profile changes need review.

## How we will know it was wrong

- A test run is found to have contacted a host outside the list.
- The list must be widened so often that it no longer protects anything.
