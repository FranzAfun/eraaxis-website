# Setting up the website on your computer

About 15 minutes. Windows commands are shown (PowerShell); macOS and Linux are the same unless noted.
If a step fails, look in "Problems" at the end before trying anything else.

## 1. Install the tools

| Tool | Version | Where | Check |
| --- | --- | --- | --- |
| Node.js (npm comes with it) | **24 LTS** | [nodejs.org](https://nodejs.org/) | `node -v` shows `v24.…` |
| Git | latest | [git-scm.com](https://git-scm.com/) | `git --version` |
| GitHub CLI (optional, helps agents open PRs) | latest | [cli.github.com](https://cli.github.com/) | `gh --version`, then `gh auth login` |
| A code editor | any | VS Code is what we use | |

You also need a GitHub account that Francis has added to the repository. That lets you push your own
branches; `main` and `develop` stay closed to direct pushes.

## 2. Get the code

```powershell
git clone https://github.com/FranzAfun/eraaxis-website.git
Set-Location eraaxis-website
git switch develop
```

## 3. Install

```powershell
npm ci
git config core.hooksPath
```
`npm ci` installs exactly what the lock file lists (never `npm install` unless your task adds a
package), and also installs the push guard. The second command must print `.githooks`.

## 4. Settings

```powershell
Copy-Item .env.example .env
```
Leave the values as they are. `VITE_API_URL=/api/website` sends API calls through the dev server to
EDOS on your own computer (step 6). The three Google values stay empty: the "Choose from Google Drive"
button is then hidden, which is fine for local work. Never put a real secret in `.env`, and never
commit it (Git ignores it).

## 5. Run it

```powershell
npm run dev
```
Open http://localhost:5174. The port is fixed on purpose (certificate QR codes point at it); if it is
busy, close whatever uses it.

**On a phone:** connect it to the same Wi-Fi and open `http://<your computer's IP>:5174` (the
terminal shows it as "Network").

## 6. Live data (only if your task needs it)

Most of the site's content and every form come from the **EDOS** API, a separate private project.
Without it running on your computer:
- pages built from the site's own data work: home, about, programmes, FAQ, the contact page itself;
- pages and parts that load from EDOS (insights, gallery, forms, sign-ups, payments, certificate
  checks) show their loading, error or empty state. That is expected, not a bug in your branch.

If your task needs live data, Francis gives you access to EDOS and its own set-up guide; the dev
server then reaches it on `http://localhost:5000`, with its email cut off. **Never point the site at
the live API** to get data: every form, sign-up and payment there reaches real people.

## 7. Before every pull request

```powershell
npm run check                                      # lint + tests + build
npm run check:scope -- --task docs/tasks/<task>.md # what your branch changed, against the task
npm run check:contrast                             # only after a colour change
npm run build; npm run preview                     # production build: run Lighthouse here, never on the dev server
```

## Problems

| What you see | Why | Do |
| --- | --- | --- |
| `Port 5174 is already in use` | Another dev server (or another program) is on it | Close it, or stop the old `npm run dev` (Ctrl+C) |
| `npm ci` says the lock file and package.json don't match | `package.json` was changed by hand or by `npm install` | `git checkout -- package.json package-lock.json`, then `npm ci` again |
| `git config core.hooksPath` prints nothing | The guard didn't install (Git missing when you ran `npm ci`) | `npm run prepare`, then check again |
| Push refused: "develop only changes through a reviewed pull request" | You tried to push `develop` or `main` | `git switch -c <type>/<area>-<short>`, then `git push -u origin HEAD` |
| `remote: Permission to … denied` | Your GitHub account isn't on the repository yet | Ask Francis to add you |
| Insights, gallery or forms say they couldn't load | EDOS isn't running on your computer | Expected (step 6). Ask if your task needs them |
| `npm run dev` shows a blank page | An error in the browser console | Open DevTools (F12) → Console; fix the first red line |
| Lighthouse scores in the 40s | It ran on the dev server | Use `npm run build` then `npm run preview` |
| `check:scope` says it can't find the target branch | Your clone hasn't fetched it | `git fetch origin`, then run it again |
