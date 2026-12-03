# Contributing to eraaxis.com

Thanks for helping build the ERA AXIS website. This page is the agreement for everyone who changes the
code: people and their AI agents alike. Read it once fully; after that, the PR template reminds you of
the steps.

**Francis** (`@FranzAfun`, technical lead) assigns tasks, reviews and merges every pull request, and
is the only person who releases to `main` and publishes the site.

**This repository is public**, so anyone can read it. We only take work Francis has assigned through
an issue; other pull requests are closed with thanks. Found a problem on the site? Open an issue.

## 1. Before you start

1. **Set up** your computer: [docs/SETUP.md](docs/SETUP.md).
2. **Read the rules**: [AGENTS.md](AGENTS.md). It is written for agents but applies to people too:
   the page rules, the safety rules and what "done" means.
3. **Read your task**: a GitHub issue, and for bigger work a brief in [docs/tasks/](docs/tasks/). It
   says what to build, the **target branch**, the **paths you may change** (its scope) and how it
   will be checked. If anything in it is unclear or looks wrong, ask in the issue before you build.
   Don't guess.

## 2. Branches

```text
main      ← released code only. The live site is built from here. Francis only.
develop   ← where reviewed work comes together. Pull requests go here, unless the task says otherwise.
  feature/programmes-fit-check    ← your branch: one task, one pull request
```

- **Start from the latest target branch** (usually `develop`):
  ```powershell
  git switch develop
  git pull
  git switch -c feature/partners-logo-wall
  ```
- **Name:** `<type>/<area>-<short-description>`, lowercase with dashes, no people's or tools' names.

  | Type | For |
  | --- | --- |
  | `feature/` | new behaviour or a new page |
  | `fix/` | a bug |
  | `refactor/` | the same behaviour, better code |
  | `docs/` | documentation only |
  | `test/` | tests only |
  | `chore/` | tooling, packages, clean-ups |
  | `hotfix/` | an urgent fix for the live site (Francis only, from `main`) |
  | `finish/` | Francis finishing someone's PR (see §6) |

  Examples: `feature/insights-reading-time`, `fix/contact-chip-focus`, `docs/setup-node-version`.
- **One task = one branch = one pull request.** Something else you noticed goes in a new issue, not
  into this branch.
- **Never push to `main` or `develop`.** GitHub refuses it, and so does the push guard on your
  computer (installed by `npm ci`). Push your own branch: `git push -u origin HEAD`.
- **A merged branch is finished.** Delete it and start the next task from a fresh `develop`.

### Staying up to date

At least once a day while your branch is open, and always before you open or update a pull request:
```powershell
git fetch origin
git merge origin/develop        # or origin/<your target branch>
```
Use **merge, not rebase**: history that others already have is never rewritten. Conflicts: §7.

## 3. While you work

- **Do only your task.** Need to change something outside your task's paths? A small, necessary touch
  (an import, the route for your own page, a test) is fine: explain it in one line in the PR. Anything
  bigger, ask in the issue first.
- **Commits:** small, one logical step each, with [Conventional Commit](https://www.conventionalcommits.org/)
  messages: `feat: …`, `fix: …`, `refactor: …`, `docs: …`, `test: …`, `chore: …`. One push at the end
  is fine. Commit messages are public too.
- **Packages:** `npm ci` to install. Adding a package needs Francis's OK in the issue first (every
  package adds weight to every visitor's download).
- **Settings:** a new name goes into `.env.example` (empty or a safe value, with a comment) and into
  the PR's deploy steps. Never a real value: `VITE_` values are visible to every visitor anyway, and
  anything secret doesn't belong in a website.
- **Data:** made-up people only (Genny Amadapah, `genny@example.com`). Never submit a form, sign-up or
  payment to the live site or its API to test your work.
- **Work that needs EDOS** (a new form field, a new API call): say so in the issue. Francis splits it
  or does the EDOS side (AGENTS.md §8).
- **AI agents** follow [AGENTS.md](AGENTS.md); you are responsible for what your agent writes. Name the
  agent in your PR.

## 4. Scope: how out-of-scope work is caught (and how nobody is wrongly blamed)

Every task lists the paths it may change, in a `scope` block:
````markdown
```scope
src/pages/Partners.jsx
src/components/partners/
src/data/partners.js
tests/partners.test.js
```
````

`npm run check:scope -- --task docs/tasks/<task>.md` then compares your branch with the target branch
and sorts every changed file into one group:

| Group | Meaning | What you do |
| --- | --- | --- |
| **In scope** | Listed by the task (including protected paths the task allows) | Nothing |
| **Outside the task's paths** | Not listed | One line each in the PR: why it was needed |
| **Needs Francis's OK** | A protected path the task doesn't allow ([scripts/protected-paths.json](scripts/protected-paths.json)) | Ask in the issue before changing it; explain it in the PR |
| **Must be undone** | A settings file (`.env`) or build output (`dist/`) in the branch | Remove it; for a `.env`, tell Francis at once |

It also lists packages added or changed, a lock file changed on its own, new settings names missing
from `.env.example`, new images that aren't `.webp` or are too large, and a size warning for very
large branches.

**Fairness rules:**
- **A flag is a question, not a verdict.** Explained, necessary touches are fine.
- **You only answer for your own commits.** The report compares with the target branch freshly fetched,
  so work merged in from `develop` doesn't count, and it names whose commits changed each flagged file.
- **A wrong scope list is the task's fault, not yours.** If the task obviously needs a path it doesn't
  list, say so in the PR; Francis fixes the task.
- **Significant work outside the task isn't merged quietly.** It is moved into its own branch and
  issue: no blame, just one task per pull request.

Protected paths, in short: prices and payments, privacy and consent wording, the services that talk to
the EDOS API, hosting and security headers, link previews and search-engine files, colour tokens,
shared controls, header and footer, the motion system, brand assets and fonts, photos and stories of
real people, packages and build configuration, `.github/` and tooling, and the project's rules and
tasks. A task can allow any of them.

## 5. Pull requests

**Before you open one:**
1. Bring the target branch in (§2, "Staying up to date").
2. `npm run check` (lint + tests + build) passes.
3. `npm run check:scope -- --task …` run; every flag answered.
4. You used the pages you changed: at phone (320 and 390 px) and laptop widths, with the keyboard,
   and every state (loading, empty, error, full). After a colour change, `npm run check:contrast`.
5. Lighthouse on a production build (`npm run build`, then `npm run preview`) is no worse than on
   `develop` for the pages you changed.

**Open it** against the task's target branch (usually `develop`, **never `main`**) and fill in the
template completely: what, the task link, how to test, the checks you ran, the scope report and
answers, deploy steps (new settings, anything to do on Netlify) and the agent that helped. Open it as
a **draft** while you're still working; mark it **Ready for review** when the list above is done.

**After review:** fix things on the **same branch** and push; the PR updates itself. Reply to each
comment (done, or why not).

Nothing runs on GitHub for pull requests (no CI). The checks are the ones you run and report, and the
ones the reviewer runs again.

## 6. Review, merging and credit

Francis reviews every PR, often with his reviewing agent ([docs/REVIEWING.md](docs/REVIEWING.md)).

- **Two review rounds, then we finish it.** A PR gets at most two rounds of requested changes. If
  something is still missing after the second round, Francis (or his agent) finishes it: a
  `finish/<your-branch>` branch from your latest commit, fixes in small commits on top, a new PR
  "<your title> (finished)" saying "Finishes #N". Your PR is closed with "Finished in #M, thanks".
- **Your credit always stays.** Your commits stay in the history with your name. The merged commit
  carries a `Co-authored-by:` line for every person who wrote part of it, so GitHub shows you as an
  author, also when we fixed or finished it.
- **Nobody pushes to another person's branch.** Fixes from others come through a `finish/` branch.
- **Merging:** "Squash and merge" into the target branch, one commit per task, title
  `<type>: <summary> (#N)`, with the `Co-authored-by:` lines.
- **Rules freeze for open PRs.** Your PR is judged by the rules as they were when you opened it. A rule
  that changes later is applied by Francis when merging, not sent back to you. Exceptions: security,
  privacy, accessibility (AA) and anything that breaks the build.

## 7. Conflicts

They happen; they're nobody's fault. To keep them rare:
- small PRs, merged often; bring `develop` in daily;
- don't reformat or reorder code you aren't changing;
- leave shared files (routes in `App.jsx`, the footer list, shared components) to the smallest change.

When you merge `develop` and get a conflict:
- **Decide by the task and the existing behaviour, not by "mine wins" or "theirs wins".** Keep both
  sides' intent; never delete the other side's tests.
- **Lock files:** take `develop`'s `package-lock.json`, then run `npm ci` (or, if your task added a
  package, `npm install <that package>` once) and commit the result.
- **Protected files:** stop and ask Francis in the PR.
- Say in the PR which files conflicted and what you kept.

## 8. Releases and hotfixes (Francis)

- **Release:** after reviewing `develop` and checking it locally (pages, phone, Lighthouse on a
  production build),
  ```powershell
  git switch main; git pull
  git merge --ff-only develop
  $env:ALLOW_MAIN_PUSH = "1"; git push origin main; Remove-Item Env:ALLOW_MAIN_PUSH
  ```
  `main` then equals `develop`. The version is bumped first (fix releases bump the last number).
  Pushing `main` doesn't publish: automatic Netlify builds are off, and Francis starts the build when
  the release (and any EDOS release it depends on) is ready.
- **Hotfix:** `hotfix/<short>` from `main`, merged into `main`, then straight into `develop`:
  `git switch develop; git merge main`. `develop` always contains everything in `main`.
- **Before handing out a task:** make sure `develop` contains `main` and is pushed.
- In Bash the push is `ALLOW_MAIN_PUSH=1 git push origin main`. Only Francis uses the flag; it also
  allows pushing `develop`.

## 9. Never

- Push to `main` or `develop`, or to someone else's branch.
- Commit `.env` files, keys, tokens or real people's data, anywhere: code, tests, docs, screenshots,
  commit messages, PRs, issues, chats with AI tools.
- Commit a photo of a person without the task asking for it (consent comes first).
- Submit forms, sign-ups, payments or newsletter requests to the live site or its API to test.
- Change prices, the privacy policy or consent wording, add a package, or change a protected path,
  without Francis's OK. Bump versions (Francis does that at release).
