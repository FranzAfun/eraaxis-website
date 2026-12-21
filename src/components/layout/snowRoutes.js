import { pageSeo } from "../../data/seo.js";

export function isSnowPage(pathname) {
  const path = pathname.toLowerCase().replace(/\/+$/, "") || "/";
  // Only public content pages get snow. The other routes are dedicated forms,
  // private tasks or the catch-all page.
  if (path === "/contact" || path === "/programs/era-digital-skills" || /^\/payments(\/|$)/.test(path)) return false;
  return Object.hasOwn(pageSeo, path) || /^\/insights\/[^/]+$/.test(path);
}
