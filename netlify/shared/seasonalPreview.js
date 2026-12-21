import { resolveSeason } from "./season.js";

const DEFAULT_CARD = "/og-card-2026.jpg";
const CHRISTMAS_CARD = "/og-card-christmas-2026.jpg";
const ALT_SUFFIX = ", wearing a Santa hat, with snowflakes";
const OG_IMAGE = /(<meta\s+property="og:image"\s+content=")([^"]*)(")/i;
const TWITTER_IMAGE = /(<meta\s+name="twitter:image"\s+content=")([^"]*)(")/i;
const IMAGE_ALT = /(<meta\s+property="og:image:alt"\s+content=")([^"]*)(")/i;

export function injectSeasonalPreview(html, { now, origin = "https://eraaxis.com" } = {}) {
  if (resolveSeason({ now }) !== "christmas") return html;

  return html.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i, (head) => {
    const image = head.match(OG_IMAGE)?.[2];
    if (!image) return head;
    let url;
    try { url = new URL(image, origin); }
    catch { return head; }
    if ((url.origin !== origin && url.origin !== "https://eraaxis.com") ||
        url.pathname !== DEFAULT_CARD || url.search || url.hash) return head;

    const christmas = image.replace(/og-card-2026\.jpg$/, CHRISTMAS_CARD.slice(1));
    return head
      .replace(OG_IMAGE, (_, before, _content, after) => before + christmas + after)
      .replace(TWITTER_IMAGE, (_, before, _content, after) => before + christmas + after)
      .replace(IMAGE_ALT, (_, before, content, after) => before + content + ALT_SUFFIX + after);
  });
}
