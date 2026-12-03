# Tasks

Each piece of work given to a contributor has:
- a **GitHub issue** (short: what, who, target branch, link to the brief), and
- for anything bigger than a small fix, a **brief** here: `docs/tasks/<area>-<short-name>.md`, made from
  [../templates/task.md](../templates/task.md).

The brief is the source of truth for the task: what to build, the target branch, the paths that may
change (its `scope` block, read by `npm run check:scope`), what is out of bounds, and when it is done.
Small tasks can keep the same sections in the issue itself and run the scope report with `--allow`.

Francis writes and changes briefs (they are protected paths). Questions go in the issue; the answer is
then written into the brief's "Questions and answers" so it stays with the task.

A brief stays here after its work is merged, as the record of what was asked. This repository is
public, so briefs never hold private details: anything private stays in Francis's own notes.
