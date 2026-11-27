// Can the live-preview URL of a project be shown in an iframe on the portfolio?
// GET /api/frame-check?slug=neverbux → { embeddable: true | false | null, reason }
// Whitelist: only `livePreview.url` of an enabled project in data/projects.js; free URLs are never fetched.
// Upstream response cached 1 h. Never throws: errors return embeddable null.
import { projects, site } from "@/data";
import { framePolicy } from "@/lib/frame-policy";

const TIMEOUT_MS = 5000;
const REVALIDATE = 3600;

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
    return json(framePolicy(res.headers, site.url));
  } catch (e) {
    return json({ embeddable: null, reason: e?.name === "AbortError" ? "timeout" : "fetch-error" });
  } finally {
    clearTimeout(timer);
  }
}
