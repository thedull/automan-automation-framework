# 0012: Data boundary for a real application

**Status:** PENDING. The owner has not decided. This record does not recommend an option.

## Context

The **data boundary** is the line that application data and screens may not cross. A cloud model is an AI model that runs on another company's servers. The decision affects which tools may see a real application.

## Options considered

| Option | What leaves our control | Good | Bad |
|---|---|---|---|
| A. Synthetic-data test environment, visible to a cloud model | Screens and page content of a test system holding only made-up data | Most automation with least setup | Screen design and business rules are still visible to the provider |
| B. Cloud model writes code but never sees screens | Source code of tests and the descriptions we give it | Screens and data stay inside | Someone or something local must describe the pages; less automation |
| C. Everything local | Nothing | Strongest boundary | Needs own hardware; local models may be weaker |

## Decision

None yet. Until it is made, only the practice application is used. The [host guard](0008-host-allow-list-guard.md) limits each test run to the hosts in the app profile, and only the practice app has a profile.

## Consequences

- No real application is explored or automated by agents before the decision.
- A one-page brief on what data goes where in each option is Planned.

## How we will know it was wrong

To be filled in when the decision is recorded.
