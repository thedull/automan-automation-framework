---
id: US-001
title: Sign in to the shop
status: provisional
priority: high
xray: ""
rules: [BR-001, BR-002, BR-003, BR-004]
pending:
  AC6: needs the saved session and credentials file; not explored yet
  AC7: needs the credentials file; the locked-out message has not been observed yet
---

# US-001 Sign in to the shop

**As a** shopper,
**I want** to sign in with my username and password,
**so that** only I can use my account, and I am told clearly when sign-in is refused.

## Acceptance criteria

- **AC1**: The sign-in page offers a username field, a password field and a Login button.
- **AC2**: Submitting without a username is refused with the message "Username is required".
- **AC3**: Submitting a username without a password is refused with the message "Password is required".
- **AC4**: A username and password that do not match any account are refused with a message saying they do not match.
- **AC5**: A visitor who is not signed in and opens a shop page is returned to the sign-in page and told that the page needs sign-in.
- **AC6**: A valid username and password open the product catalogue.
- **AC7**: A locked-out account is refused with a message saying the user is locked out.

## Notes

- Evidence: `login`, `login-error-empty`, `login-error-password-missing`, `login-error-wrong-credentials`, `login-error-direct-access`.
- AC7 wording is assumed until the message is observed.
