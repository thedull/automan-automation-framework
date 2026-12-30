# 0014: TypeScript pinned to 6.0

**Status:** Accepted. Built.

## Context

Lint rules that understand types come from `typescript-eslint`. The installed version (8.79.0) accepts TypeScript versions below 6.1.0 only. It does not support TypeScript 7.

## Options considered

| Option | Good | Bad |
|---|---|---|
| TypeScript 6.0 | All type-aware lint rules work. | Not the newest compiler. |
| TypeScript 7 without type-aware lint | Newest compiler. | Loses rules such as the check for forgotten `await`. |

## Decision

Pin `typescript` to 6.0.3.

## Consequences

- Upgrade when `typescript-eslint` states support for TypeScript 7.

## How we will know it was wrong

- A needed tool or library requires TypeScript 7 before the lint tools support it.
