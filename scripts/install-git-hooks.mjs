// Points this clone's Git hooks at .githooks (the push guard in CONTRIBUTING.md).
// Runs from `npm install` / `npm ci` through the "prepare" script. It never fails
// an install: on Netlify, in CI, without Git or outside a clone it does nothing.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

try {
  const skip =
    process.env.CI ||
    process.env.NETLIFY ||
    !existsSync(path.join(root, '.git')) ||
    !existsSync(path.join(root, '.githooks'));
  if (!skip) {
    execFileSync('git', ['config', 'core.hooksPath', '.githooks'], { cwd: root, stdio: 'ignore' });
  }
} catch {
  // No Git on this machine: nothing to install.
}
