# Business domain: saucedemo

> **Generated** from `knowledge/saucedemo/ontology.yaml` by `npm run diagrams`. Do not edit by hand.

## Concepts and relations

```mermaid
flowchart LR
  visitor["Visitor"]
  user_account["User account"]
  sign_in_error["Sign-in error"]
  visitor -->|"signs in as (1 to 1)"| user_account
  visitor -->|"receives (0 or 1 at a time)"| sign_in_error
```

## Concepts

| Concept | Definition | Attributes | Grounding |
|---|---|---|---|
| **Visitor** (`visitor`) | A person using the shop who has not signed in. | - | observed: `login` |
| **User account** (`user-account`) | A named account that can sign in with a username and password. The demo publishes six account names. | username: text<br>password: secret | observed: `login` |
| **Sign-in error** (`sign-in-error`) | A message shown on the sign-in page when access is refused. It can be dismissed. | message: text | observed: `login-error-empty`, `login-error-password-missing`, `login-error-wrong-credentials`, `login-error-direct-access` |

## Business rules

| Rule | Statement | Applies to | Grounding |
|---|---|---|---|
| BR-001 | A username is required to sign in. | `user-account`, `sign-in-error` | observed: `login-error-empty` |
| BR-002 | A password is required to sign in. | `user-account`, `sign-in-error` | observed: `login-error-password-missing` |
| BR-003 | Shop pages can only be opened after signing in. A signed-out visitor is sent to the sign-in page and told which page needs sign-in. | `visitor`, `sign-in-error` | observed: `login-error-direct-access` |
| BR-004 | A username and password that match no account are refused, with a message that they do not match. | `user-account`, `sign-in-error` | observed: `login-error-wrong-credentials` |
