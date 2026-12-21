import test from "node:test";
import assert from "node:assert/strict";
import { injectSeasonalPreview } from "../netlify/shared/seasonalPreview.js";
import seasonalPreview, { config } from "../netlify/edge-functions/seasonal-preview.js";

const christmas = new Date("2026-12-25T12:00:00Z");
const summer = new Date("2026-07-01T12:00:00Z");
const shell = (image) => `<html><head><title>ERA AXIS</title>
<meta property="og:image" content="${image}" />
<meta name="twitter:image" content="${image}" />
<meta property="og:image:alt" content="The ERA AXIS E mark" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" /></head>
<body>eraaxis.com</body></html>`;

test("replace both default image URLs and append to the existing alt text during Christmas", () => {
  for (const image of ["/og-card-2026.jpg", "https://eraaxis.com/og-card-2026.jpg"]) {
    const original = shell(image);
    const expected = original.replaceAll("/og-card-2026.jpg", "/og-card-christmas-2026.jpg")
      .replace("The ERA AXIS E mark", "The ERA AXIS E mark, wearing a Santa hat, with snowflakes");
    assert.equal(injectSeasonalPreview(original, { now: christmas }), expected);
  }
});

test("preserve a page's own card, or any card outside the season", () => {
  for (const image of ["/share/programmes.jpg", "https://example.invalid/og-card-2026.jpg", "http://["]) {
    const original = shell(image);
    assert.equal(injectSeasonalPreview(original, { now: christmas }), original);
  }
  const original = shell("https://eraaxis.com/og-card-2026.jpg");
  assert.equal(injectSeasonalPreview(original, { now: summer }), original);
});

test("the edge function leaves browser and non-HTML responses untouched", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: christmas });
  const original = shell("https://eraaxis.com/og-card-2026.jpg");
  const respond = (type) => new Response(original, { headers: { "content-type": type } });
  const browser = new Request("https://eraaxis.com/?season=christmas", { headers: { "user-agent": "Mozilla/5.0 Chrome/131.0" } });
  const bot = new Request("https://eraaxis.com/?season=off", { headers: { "user-agent": "Twitterbot/1.0" } });
  const html = respond("text/html"), other = respond("application/json");
  assert.equal(await seasonalPreview(browser, { next: async () => html }), html);
  assert.equal(await seasonalPreview(bot, { next: async () => other }), other);
  const updated = await seasonalPreview(bot, { next: async () => html });
  assert.match(await updated.text(), /og-card-christmas-2026\.jpg/);
  assert.match(updated.headers.get("vary"), /User-Agent/i);
  assert.equal(await html.text(), original);
});

test("dynamic preview routes are excluded from the seasonal edge function", () => {
  for (const path of ["/forms/*", "/insights/*", "/attendance/*", "/certificates/verify/*", "/payments/resume/*"]) {
    assert.ok(config.excludedPath.includes(path), path);
  }
});
