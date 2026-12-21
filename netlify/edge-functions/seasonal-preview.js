import { wantsPreview } from "../shared/linkPreview.js";
import { injectSeasonalPreview } from "../shared/seasonalPreview.js";
import { resolveSeason } from "../shared/season.js";

export default async (request, context) => {
  const response = await context.next();
  if (!wantsPreview(request.headers.get("user-agent"))) return response;
  if (!(response.headers.get("content-type") || "").toLowerCase().includes("text/html")) return response;
  try {
    const now = new Date();
    if (resolveSeason({ now }) !== "christmas") return response;
    const html = await response.clone().text();
    const updated = injectSeasonalPreview(html, { now, origin: new URL(request.url).origin });
    if (html === updated) return response;

    const headers = new Headers(response.headers);
    headers.delete("content-length");
    headers.delete("content-encoding");
    headers.delete("etag");
    headers.set("cache-control", "no-cache");
    headers.append("vary", "User-Agent");
    return new Response(updated, { status: response.status, statusText: response.statusText, headers });
  } catch {
    return response;
  }
};

// The dynamic previews own their routes, including their fallback cards.
// The seasonal function never reads their data or private links.
export const config = {
  path: "/*",
  excludedPath: [
    "/forms/*", "/insights/*", "/attendance/*", "/certificates/verify/*", "/payments/resume/*",
    "/api/*", "/assets/*", "/share/*", "/*.jpg", "/*.webp", "/*.png", "/*.svg", "/*.ico", "/*.txt", "/*.xml", "/*.woff2",
  ],
  method: "GET",
};
