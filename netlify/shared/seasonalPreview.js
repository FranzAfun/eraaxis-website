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
    const url = new URL(image, origin);
    if ((url.origin !== origin && url.origin !== "https://eraaxis.com") ||
        url.pathname !== DEFAULT_CARD || url.search || url.hash) return head;

    const christmas = image.replace(DEFAULT_CARD, CHRISTMAS_CARD);
    return head
      .replace(OG_IMAGE, (_, before, _content, after) => before + christmas + after)
      .replace(TWITTER_IMAGE, (_, before, _content, after) => before + christmas + after)
      .replace(IMAGE_ALT, (_, before, content, after) => before + content + ALT_SUFFIX + after);
  });
}
