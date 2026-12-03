<!-- CONTRIBUTING.md §5. Fill in every section; write "None" where nothing applies. Delete these comments.
     This pull request is public: no private details, real people's data or secrets in it. -->

## What
<!-- One or two sentences: what changes for visitors to eraaxis.com. -->

## Task
<!-- Closes #<issue>. Brief: docs/tasks/<file>.md. Target branch: develop (or the one the task names). -->

## How to test
<!-- Exact steps Francis can follow: the URL, what to do, what to see. One list per state you changed
     (loading, empty, error, full), at phone and laptop widths. Say whether EDOS must be running. -->

## Checks I ran
<!-- Paste the end lines. -->
- `npm run check` (lint + tests + build):
- Lighthouse on a production build (page: performance / accessibility / SEO, before → after):
- `npm run check:contrast` (only if colours changed):

## Scope report
<!-- Paste the full output of: npm run check:scope -- --task docs/tasks/<file>.md -->
```text

```

## Outside the task's scope
<!-- One line per flagged file: why it was needed. Protected files: say where Francis agreed (issue comment).
     "None" if the report flagged nothing. -->

## Deploy steps
<!-- What the release needs: new Netlify settings (names, never values), anything EDOS must ship first. -->

## Conflicts resolved
<!-- File, what you kept and why. "None" if there were none. -->

## Agent
<!-- Which AI agent helped, if any (e.g. "Codex", "Claude Code"), or "None". -->

## Screenshots (optional)
<!-- Made-up data only. -->

## Checklist
- [ ] Targets the task's branch (usually `develop`, never `main`) and has the latest of it merged in
- [ ] Only the task's work; every flag in the scope report answered above
- [ ] No new package without Francis's OK; `package-lock.json` changed only if a package did
- [ ] New settings are in `.env.example` and in Deploy steps
- [ ] No secrets, real people's data or unconsented photos (code, tests, screenshots, commits, this text)
- [ ] Images are `.webp`, sized, with real `alt` text
- [ ] Page rules from AGENTS.md (SelectField, BusyLabel / PageLoading, ConsentCheck, footer newsletter list)
- [ ] AA contrast measured; works at 320, 390 and 1440 px and with the keyboard
- [ ] Lighthouse not worse on a production build
- [ ] Tests added or updated for the behaviour
- [ ] Docs updated where behaviour changed (README, AGENTS.md)
