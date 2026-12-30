# Application tree: saucedemo

> **Generated** from `knowledge/saucedemo/app-tree.yaml` by `npm run diagrams`. Do not edit by hand.

## Pages, states and transitions

```mermaid
flowchart LR
  subgraph login_g["login  /"]
    login["login"]
    login_error_empty(["login-error-empty"])
    login_error_password_missing(["login-error-password-missing"])
    login_error_wrong_credentials(["login-error-wrong-credentials"])
    login_error_direct_access(["login-error-direct-access"])
  end
  login -->|"Submit the form with no username"| login_error_empty
  login -->|"Submit a username with no password"| login_error_password_missing
  login -->|"Submit a username and password that match no account"| login_error_wrong_credentials
  login -->|"Open a shop page without signing in"| login_error_direct_access
```

Boxes are pages, rounded boxes are states of a page. Dotted arrows are assumed, not yet observed.

## Page: login

Sign in to the shop. The only page a signed-out visitor can see.

- Path: `/`  Sign-in: none  Evidence: `login`

| Element | Kind | Role and name | Test id | Purpose |
|---|---|---|---|---|
| username | input | textbox "Username" | `username` | Username field |
| password | input | textbox "Password" | `password` | Password field |
| login-button | button | button "Login" | `login-button` | Submit the sign-in form |
| accepted-usernames | text | - | `login-credentials` | Demo-only list of user names that exist |
| shared-password | text | - | `login-password` | Demo-only display of the shared password. Redacted in evidence. |

| State | Description | Evidence |
|---|---|---|
| login-error-empty | Form submitted empty. An error says the username is required. | `login-error-empty` |
| login-error-password-missing | Username given without a password. An error says the password is required. | `login-error-password-missing` |
| login-error-wrong-credentials | Username and password match no account. An error says they do not match. | `login-error-wrong-credentials` |
| login-error-direct-access | A signed-out visitor opened a shop page directly and was sent back here with an error. | `login-error-direct-access` |
