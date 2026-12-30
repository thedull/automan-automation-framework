# Best practices: how tests in this repository are written

> **Status:** `Working` (the rules apply now; parts marked "Planned" do not exist yet)
> **Audience:** Everyone
> **Time:** about 5 minutes for this page

```mermaid
flowchart LR
  Test["Test: says what to check, with expect"] -->|"asks for"| Fx["Fixtures"]
  Fx -->|"create"| PO["Page objects: locators and actions"]
  PO -->|"act on"| App["Application in the browser"]
  Test -->|"asserts on locators and page"| App
  Guard["Host guard (auto fixture)"] -.->|"blocks other hosts"| App
```

**In short:** tests say **what** should happen. Page objects say **how** to do it on the page. Fixtures connect the two.

## Pages

| Page | Main rule |
|---|---|
| [Locators](locators.md) | Find elements the way a user does |
| [Page objects](page-objects.md) | Locators and actions, no assertions |
| [Assertions and waiting](assertions-and-waiting.md) | Web-first assertions, no fixed waits |
| [Test isolation and data](test-isolation-and-data.md) | Every test works alone, in any order |
| [Fixtures](fixtures.md) | Ask for what you need by name |
| [Sign-in](sign-in.md) | Sign in once, save the session |
| [Writing stories and Gherkin](writing-stories-and-gherkin.md) | One behaviour per scenario |
| [Reviewing a pull request](reviewing-a-pull-request.md) | Judge from evidence |

## How rules are enforced

Lint rules are in `eslint.config.mjs` and run with `npm run check`. Where a page names a rule, lint stops the mistake. Where it says "review only", a person or agent must look.

`Good` examples follow these rules. `Bad` examples break them on purpose. Some examples are illustrations; where an example names a file, that file exists.
