# AGENTS.md: rules for every agent (Claude Code, Codex, others) and every contributor

eraaxis.com is ERA AXIS's public website: React 19 + Vite 8 + Tailwind 4, hosted on Netlify. It is a
backend-driven front end: programmes, insights, the gallery, forms, sign-ups, payments and
certificate checks come from the **EDOS** API (`/api/website`), a separate private repository. These
rules apply to people too.

**This repository is public.** Everything in it, including its history, can be read by anyone and
stays readable even after it is deleted.

**Start every task by reading:** your task brief (`docs/tasks/`) and its issue, [CONTRIBUTING.md](CONTRIBUTING.md),
then the code you will change and the code next to it. If the task, the code and these rules
disagree, stop and ask in the issue or PR; don't invent an answer.

## 0. Talking to Francis

- **Concise but clear and effective.** Lead with the result. Short bullets, plain words, no preamble.
- Straight talk: if something is wrong (in the task too), say so with the reason.
- Never guess. Unclear → ask before building. Flag contradictions and risks as soon as you see them.
- Details go in files (code, PR description), not in long chat replies.
- Every report of work ends with: what changed (files), **how to test** (exact steps), what's next.

## 1. Working on a task

- Work only on your assigned branch, never on `main` or `develop` (CONTRIBUTING.md §2). Never push to
  them; never push to someone else's branch.
- Do only the task. Stay inside its `scope` paths; anything else needs a one-line reason in the PR,
  and anything protected needs Francis's OK first (CONTRIBUTING.md §4).
- Small commits with Conventional Commit messages (`feat:`, `fix:`, `refactor:`, `docs:`, `test:`,
  `chore:`).
- Before you report done: `npm run check` (lint + tests + build) and
  `npm run check:scope -- --task docs/tasks/<task>.md`. Fix what fails; never silence a lint rule or
  skip a test to get green. Then use the pages you changed.
- Fill the PR template completely, including the scope report and the agent's name.
- Stop any dev server or watcher you started. Delete your own temporary files and logs.

## 2. The non-negotiables

### Public repository, safety and data
1. **No secrets, ever.** Never commit `.env`, keys, tokens or passwords. Settings names go in
   `.env.example` with an empty or safe value. Every `VITE_` value ends up in the visitors' browser,
   so only public values may be `VITE_` settings.
2. **No real people** in code, tests, fixtures, docs, screenshots, PRs or issues. Made-up people only:
   **Genny Amadapah**, `genny@example.com`, `024 123 4567` (others: Ama …). Synthetic learners use
   `@example.invalid` addresses.
3. **Photos of people** go on the site only with their consent (a parent's for under-18s), and only
   when the task asks. Prefer photos uploaded through EDOS (they can be taken down fully); a photo
   committed here stays in the public history for good.
4. **Never send data to production from local work.** Sign-ups, payments, forms, contact and newsletter
   go to the EDOS API, which stores people and sends real email. Locally, `/api` goes to EDOS on your
   own computer (`vite.config.js`); never point it at the live API.
5. **Bot protection stays on the server.** The newsletter and forms carry invisible checks (a trap
   field and a timed form token checked by EDOS). Keep them when you touch those forms; never add a
   CAPTCHA or a visible extra step.
6. **Money and legal text:** prices and fees (`src/data/payments.js`), the privacy policy and consent
   wording change only when the task says so, word for word as given.

### Pages
7. **Images are `.webp`**, sized to the largest width they are shown at, with real `alt` text (empty
   `alt` only for decoration). Originals stay out of the repository. Share images (`public/share/`) are
   the only `.jpg` files.
8. Dropdowns: **`SelectField`** (`src/components/ui/`). Never a browser `<select>`; if it doesn't fit,
   fix the container.
9. Busy buttons and waiting text use the small thinking orbs (`BusyLabel`); one-task pages load with
   `PageLoading`. Never a full-page overlay.
10. **Forms that collect data from new people** end with `ConsentCheck` ("I agree to the Privacy &
    Cookie Policy"); the button stays disabled until it is ticked, with no error message. Not on
    newsletter boxes, and not for people who already agreed (returning members, continue a payment).
11. **Footer newsletter:** a new page that is a single task, has its own email form, or has its own
    newsletter box gets a line in `NO_FOOTER_NEWSLETTER` (`src/components/layout/Footer.jsx`) in the
    same change.
12. **Colour:** tokens only (`src/styles/theme.css`), no hex values in components. Every pair of text
    and background passes **WCAG AA, measured** (4.5:1 text, 3:1 large text and graphics) on every
    surface it can land on; text on dark sections never goes below `text-white/60`. New colours are
    Francis's to add (`docs/brand-colours.md`, `npm run check:contrast`).
13. **Motion** comes from the shared system (`src/components/motion`: `Reveal`, `PickerTabs`,
    `ScrollStack`, GSAP scenes through `data-scene`), never home-made. GSAP loads lazily; respect
    `prefers-reduced-motion`; no live backdrop blur on touch screens (it flickers).
14. **Speed and reach are a rule:** Lighthouse accessibility 100 and SEO 100 stay at 100, and
    performance doesn't drop. Measure on a production build (`npm run build` then `npm run preview`),
    never on the dev server.
15. **Plain words.** Short sentences, every button says what it does, every page's words turn into an
    action. Match the page's mood: light touch on Contact, Insights and About.
16. Every page works from 320 px phones to wide screens, with keyboard and screen reader, and shows
    loading, empty and error states for anything it fetches.
17. Each page sets its title, description and share image (`SEO`); a new public page is added to the
    SEO data and the sitemap (protected: ask in the task).

## 3. Where the truth lives

| Need | Read |
| --- | --- |
| What the site is, pages, structure | [README.md](README.md) |
| Set-up on your computer | [docs/SETUP.md](docs/SETUP.md) |
| Branches, scope, PRs, credit, conflicts | [CONTRIBUTING.md](CONTRIBUTING.md) |
| Your task | `docs/tasks/<task>.md` and its issue |
| How PRs are reviewed | [docs/REVIEWING.md](docs/REVIEWING.md) |
| Protected paths | [scripts/protected-paths.json](scripts/protected-paths.json) |
| Brand colours and their measured contrast | [docs/brand-colours.md](docs/brand-colours.md) |
| The certificate API both repositories share | [docs/certificates/API_CONTRACT.md](docs/certificates/API_CONTRACT.md) |
| Settings names | `.env.example` |

## 4. Architecture in one breath

Routes are in `src/App.jsx`; pages in `src/pages/`, built from `src/components/` (`ui` for shared
controls, `layout` for header and footer, `motion` for animation, `forms`, `programme`, `home`,
`sections`). Static content (FAQs, programmes, prices, SEO text) is in `src/data/`. Data from EDOS goes
page → `src/services/*.js` → `/api/website/...` on the API set by `VITE_API_URL`. Shared links get their
preview card from `netlify/edge-functions/`. After every build, `scripts/prerender-seo.js` writes each
page's title and share tags. Tests are `node:test` in `tests/`.

## 5. Commands

```bash
npm ci                          # install exactly the lock file (also installs the push guard)
npm run dev                     # http://localhost:5174 (the EDOS API on :5000 for live data)
npm run check                   # lint + tests + build: must pass
npm run check:scope -- --task docs/tasks/<task>.md
npm run check:contrast          # after any colour change
npm run build && npm run preview   # production build, for Lighthouse
```

## 6. Done means

Matches the task's "Done when"; rules 1-17; `npm run check` clean; scope report answered; pages used
in the browser at phone and laptop widths; Lighthouse not worse; docs updated where behaviour
changed (README, this file).

## 7. When asked to review a pull request

Follow [docs/REVIEWING.md](docs/REVIEWING.md) and its template. Don't merge, approve, push or post
unless Francis says so for that PR.

## 8. Work that needs EDOS too

Some website work needs a matching change in EDOS (a new form field, a new API call, the certificate
contract). Contributors don't have EDOS access by default: say so in the issue, and Francis splits the
work or does the EDOS side. Francis's own agents keep their working notes in EDOS (private), not here.
