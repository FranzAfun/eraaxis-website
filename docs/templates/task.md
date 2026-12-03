<!--
Task brief template (docs/tasks/README.md). Copy to docs/tasks/<area>-<short-name>.md, fill it in and
delete these comments. The "Target branch" line and the scope block are read by npm run check:scope.
This repository is public: no private details in a brief.
-->

# <Task title>

**Target branch:** `develop`
**Branch to create:** `feature/<area>-<short-description>`
**Issue:** #<N>
**Assigned to:** <name> · **Reviewer:** Francis
**Needs EDOS:** <no / yes: what Francis does on the EDOS side>

## Why
<One paragraph: the problem, who has it (visitors, parents, schools, partners), what changes for them.>

## What to build
<Numbered list of behaviour, page by page. Plain words. Exact wording where the words matter.>

## Scope: the paths you may change
Anything else is "outside the task's paths" in the scope report: fine with a one-line reason, or ask
first if it's more than a small touch. Protected paths listed here are allowed for this task.

```scope
src/pages/<Page>.jsx
src/components/<area>/
tests/<area>.test.js
```

## Out of bounds
<What this task must NOT change, even if it looks related. E.g. "the payment forms", "prices".>

## Rules that matter most here
<Links to the AGENTS.md rules and existing pages to copy patterns from.>

## Done when (acceptance)
- [ ] <Observable behaviour 1>
- [ ] <States: loading, empty, error, full; 320, 390 and 1440 px; keyboard>
- [ ] AA contrast measured; Lighthouse not worse on a production build
- [ ] Tests: <what must be covered>
- [ ] Deploy steps written in the PR (Netlify settings, anything EDOS must ship first)

## Questions and answers
<Filled in as they come up, so the next person reads the decision.>
