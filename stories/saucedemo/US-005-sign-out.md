---
id: US-005
title: Sign out of the shop
status: provisional
priority: medium
xray: ""
rules: [BR-015, BR-016]
pending:
  AC1: reserved for the first run of the automate pipeline, after a person approves the story
  AC2: reserved for the first run of the automate pipeline, after a person approves the story
  AC3: reserved for the first run of the automate pipeline, after a person approves the story
---

# US-005 Sign out of the shop

**As a** signed-in shopper,
**I want** to sign out,
**so that** nobody else can use my account on this device.

## Acceptance criteria

- **AC1**: The menu offers Logout.
- **AC2**: Choosing Logout returns to the sign-in page with an empty form.
- **AC3**: After signing out, opening the catalogue directly is refused: the sign-in page says the page needs sign-in.

## Notes

- Evidence: `menu-open`, `signed-out`, `inventory-after-sign-out`.
- Signing out in a test ends only that test's own copy of the session. The saved session stays valid for the other tests.
