<!--
Review template (docs/REVIEWING.md, step 7). Copy to reports/reviews/pr-<N>-round-<k>.md, fill it in,
delete what doesn't apply and these comments. Plain words, short sentences. Few, targeted points.
-->

Thanks <name>. <One or two sentences on what the PR does well, specifically.>

**Review round <k> of 2.** I checked your head `<short sha>`, merged locally with today's `<target>` (`<short sha>`):
- Scope: `npm run check:scope` → must be undone <n> | needs OK <n> | outside the task's paths <n> | in scope <n>.
  <One line on the flags: all explained and fine / which ones need something.>
- `npm run check` (lint + tests + build): <passed / what failed>.
- Lighthouse (production build): <page: before → after for performance, accessibility, SEO>.
- Pages: <which pages and states you used; 320, 390 and 1440 px; keyboard>.
- Task: <acceptance points met: ✓ list, or which are missing>.

<Verdict, one line: ready to merge / a few things to change / finished in #M / please split.>

Things to change:
1. **<Short title>.** `<file>:<line>`: <what is wrong and why it matters>. <What to do instead.> <The test to add, if any.>
2. **<Short title>.** …

Answers to your questions:
- **<Question>:** <answer>.

Not for this PR (noted for later):
- <item>, <where it was noted: issue #, BACKLOG>.

<!-- Merge or finish: the squash commit ends with one line per contributor:
Co-authored-by: Name <id+login@users.noreply.github.com>
-->
