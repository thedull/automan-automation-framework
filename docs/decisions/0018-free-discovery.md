# 0018: Free discovery is our own crawler, with no AI in it

**Status:** Accepted. Built.

## Context

The explorer only visits the states listed in `explore.plan.yaml`. A person or an agent writes that list, so the map is only as complete as its author. A less experienced tester leaves gaps, and nothing shows them. We wanted a tool that uses the application on its own and says what the map is missing. Before building one we looked at what exists (30 December 2026).

## Options considered

| Option | Good | Bad |
|---|---|---|
| [Crawljax](https://github.com/crawljax/crawljax) | The reference method: a graph of states and actions, rules for what to click, form inputs, limits. Apache-2.0. | Java and Selenium, a second technology stack. Last change in 2023. Does not write our knowledge files. |
| [TESTAR](https://github.com/TESTARtool/TESTAR_dev) | Active. Infers a state model, with an abstract and an exact view of each state. BSD-3. | Java, needs its own database, made for desktop applications first. |
| [Explorbot](https://github.com/testomatio/explorbot) | TypeScript and Playwright, active. Explores with AI and writes tests. | Every step calls an AI provider, so runs differ and page content leaves the machine. Elastic License 2.0, which is not open source. Produces tests, not a map. |
| Our own crawler on Playwright, following Crawljax's method | Same stack. Repeatable. Nothing leaves the machine. Writes straight into our knowledge checks. About 450 lines. | We maintain it. No AI judgement about what a page means. |

## Decision

We built [`tools/discover.ts`](../../tools/discover.ts). We adopted ideas, not code:

- From Crawljax: the state-flow graph, rules for what is never clicked, sample values for forms, limits on states and depth.
- From TESTAR: two views of a state. The **signature** (address plus the set of controls, headings and alerts) says which state it is. The **content** (the whole accessibility snapshot) says whether an action changed anything.
- Our own: a menu or dialog that opens over a page is explored once, not again over every page. A page that says it is busy is not recorded until it is done.

No AI takes part in the crawl. Judgement comes after it: a person or an agent reads the findings and either records them or accepts them with a reason.

## Consequences

- `npm run knowledge:check` reports every finding that is neither recorded nor accepted.
- The first run on the practice app found 3 pages, 6 states and 6 results that the agent-written map did not have. All are now in the map.
- The crawler uses what it finds. On an application with real data, every control that must not be used has to be listed in `discovery.avoid` first.
- It cannot reach what needs knowledge: a valid coupon code, a second user, a file to upload. Those states still come from the explore plan.
- It reads controls from the accessibility tree. A control drawn only as a picture is invisible to it. A visual check is planned for that gap.

## How we will know it was wrong

- Two runs on an unchanged application give different files.
- On a second application it reports so many findings that nobody reads them.
- It uses a control that changes data it should not have changed.
