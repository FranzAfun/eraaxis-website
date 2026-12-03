# Reviewing a pull request

For Francis and his reviewing agent (Claude Code, Codex or another). Contributors don't need this page,
but are welcome to read it: it is exactly how their work is checked.

Nothing runs on GitHub (no CI), so the review **is** the check: the reviewer runs everything again on
their own computer and compares the result with the task, not only with the PR description.

## The reviewing agent's job, and its limits

- It reviews, runs checks and drafts the review using [docs/templates/review.md](templates/review.md).
- It **does not merge, approve, push or post** unless Francis says so for that PR. It hands Francis
  the draft and its recommendation (merge / changes / finish / split).
- It works on a clean checkout, never on top of uncommitted work.
- It never submits anything to the live site or its API.

## Steps

**1. Read the task first, then the PR.** The issue and its brief in `docs/tasks/`: what was asked,
target branch, scope block, acceptance points. Then the PR description.

**2. Check out the PR and bring the target branch in**, so you test what merging would give:
```powershell
gh pr checkout <N>
git rev-parse --short HEAD        # the head you reviewed: the review names it
git fetch origin
git merge origin/<target>         # local only: never pushed
```
Conflicts here mean the contributor must bring `<target>` in first (a change to request). When done,
drop the local copy: `git switch develop; git branch -D <their-branch>`.

**3. Scope report:**
```powershell
npm run check:scope -- --task docs/tasks/<task>.md
```
For each flag, read the PR's answer and decide: fine as explained, needs Francis, or must move to its
own PR. "Must be undone" items are always changes requested; a committed `.env` also means its values
are changed at once. Use the names in `[ ]`: only flag a person for files their own commits changed.

**4. Run the checks:**
```powershell
npm ci
npm run check
npm run check:contrast            # when colours changed
npm run build; npm run preview    # Lighthouse on the pages the PR touches, compared with develop
```

**5. Read the diff** against [AGENTS.md](../AGENTS.md) and the task. Look hardest at:
- anything that could publish something private: settings, keys, real names or photos, commit
  messages, screenshots in the PR;
- forms: consent tick where new people give their data, the invisible bot checks kept, nothing
  submitted on page load, errors shown in plain words;
- prices, the privacy policy and consent wording (protected; word for word as the task gives);
- links built from input (no `javascript:` URLs, `rel="noopener"` on new tabs), HTML from the API
  never inserted raw;
- images: `.webp`, sized, real `alt`; motion from the shared system with reduced motion respected;
- the page rules: SelectField, BusyLabel / PageLoading, the footer newsletter list, AA measured.

**6. Use the pages.** Every state the PR touches, at 320, 390 and 1440 px, with the keyboard.

**7. Write the review** with [docs/templates/review.md](templates/review.md): thanks and what's good,
round number, what was checked (commit, commands, scores), numbered changes (each with the file, the
problem, the fix, and a test where it fits), answers to the contributor's questions, and things for
later (not for this PR). Few, targeted comments: a risk, a rule or a clearly better approach, not
style nits on every file. Save the draft under `reports/reviews/pr-<N>-round-<k>.md` (ignored by Git).
Remember the review will be public: no private details in it.

**8. Francis decides.** Post it (`gh pr review <N> --request-changes --body-file …` or `--comment`),
or merge.

## Decisions

| Situation | Do |
| --- | --- |
| Checks pass, matches the task, flags explained | Merge (below) |
| Fixable problems, round 1 or 2 | Request changes, with the numbered list |
| Still gaps after round 2 | Finish it (below) |
| Significant work outside the task | Ask to move it to its own branch and issue; review the rest |
| Touches a protected path the task didn't allow, without asking | Stop; Francis decides before anything else |
| Adds secrets, real people's data or photos without consent | Changes requested, always, whatever the round; Francis decides whether the history must be cleaned |
| Unasked-for PR from someone without a task | Close with thanks (CONTRIBUTING.md) |

Rules freeze: judge the PR by the rules on its target branch when it was opened. A rule added later is
applied by us when merging or finishing, never sent back as a finding (except security, privacy, AA
and build breaks).

## Merging (keeps the contributor's credit)

On GitHub: **Squash and merge** into the target branch.
- Title: `<type>: <summary> (#N)`.
- The body ends with a `Co-authored-by:` line for **every person whose commits are in it** (GitHub
  usually adds them; check before confirming). Use their GitHub noreply email:
  `<id>+<login>@users.noreply.github.com`, where `gh api users/<login> --jq .id` gives the id.
- Delete the branch after merging.
- Deploy steps from the PR (Netlify settings and the like) go into Francis's release notes.

## Finishing a PR (after round 2)

```powershell
gh pr checkout <N>
git switch -c finish/<their-branch>
# fixes, in small commits
git push -u origin HEAD
gh pr create --base <target> --title "<their title> (finished)" --body "Finishes #<N>. ..."
gh pr close <N> --comment "Finished in #<M>, thanks!"
```
Their commits stay with their name; the squash commit carries `Co-authored-by:` for them. Never push to
their branch, never rewrite their commits.

## Releases

See CONTRIBUTING.md §8.
