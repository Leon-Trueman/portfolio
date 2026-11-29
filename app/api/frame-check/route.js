// Can the live-preview URL of a project be shown in an iframe on the portfolio?
// GET /api/frame-check?slug=neverbux → { embeddable: true | false | null, reason }
// Whitelist: only `livePreview.url` of an enabled project in data/projects.js; free URLs are never fetched.
// The policy is checked against the origin that is serving this request (production, a Vercel preview, or
// localhost), falling back to site.url. Upstream response cached 1 h. Never throws: errors return embeddable null.
import { projects, site } from "@/data";
import { framePolicy } from "@/lib/frame-policy";

const TIMEOUT_MS = 5000;
const REVALIDATE = 3600;

/** Origin of the portfolio deployment that received the request (Vercel sets x-forwarded-*). */
function requestOrigin(request) {
  try {
    const url = new URL(request.url);
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || url.host;
    const proto = (request.headers.get("x-forwarded-proto") || url.protocol.replace(":", "")).split(",")[0].trim();
    return new URL(`${proto}://${host.split(",")[0].trim()}`).origin;
  } catch {
    return site.url;
  }
}

const json = (body, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": `public, s-maxage=${REVALIDATE}, stale-while-revalidate=600` },
  });

export async function GET(request) {
  const slug = new URL(request.url).searchParams.get("slug");
  const project = projects.find((p) => p.slug === slug && p.livePreview?.enabled);
  if (!project) return json({ embeddable: null, reason: "unknown-project" }, 404);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(project.livePreview.url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: { "user-agent": "portfolio-frame-check" },
      next: { revalidate: REVALIDATE },
    });
    res.body?.cancel().catch(() => {});
    const origin = requestOrigin(request);
    return json({ ...framePolicy(res.headers, origin), origin });
  } catch (e) {
    return json({ embeddable: null, reason: e?.name === "AbortError" ? "timeout" : "fetch-error" });
  } finally {
    clearTimeout(timer);
  }
}
