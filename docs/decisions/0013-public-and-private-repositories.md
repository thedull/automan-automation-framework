# 0013: Public repository for the practice app, private for a real app

**Status:** Accepted. The private repository is Planned.

## Context

The shell and practice tests can be shown to anyone. Facts about a real application cannot.

## Options considered

| Option | Good | Bad |
|---|---|---|
| Public practice repository, private repository per real app | Easy to share and learn; real facts stay private. | Shell fixes must be moved between repositories. |
| Everything private | Safest. | Harder to share; CI minutes cost money. |
| One public repository for all | One place. | Would expose a real application. |

## Decision

This repository is public and holds practice-app content only. A real application gets a private repository that starts from a tagged release of this one.

## Consequences

- No secrets, personal data or real application facts may be committed here.
- Reports and logs from CI in a public repository can be seen by others.

## How we will know it was wrong

- Real application content or a secret appears in the public repository.
- Keeping the two repositories in step takes too much work.
