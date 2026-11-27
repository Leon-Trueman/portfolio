// Server-side uptime check for site.statusTargets (used by the drawer status panel).
// Cached for 300 s. Never throws to the client: failures become state "unknown".
import { site } from "@/data";

export const revalidate = 300;

const TIMEOUT_MS = 5000;
const SLOW_MS = 3000;

async function check({ id, url }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const started = Date.now();
  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "manual",
      signal: controller.signal,
      headers: { "user-agent": "portfolio-status-check" },
    });
    const latencyMs = Date.now() - started;
    const ok = res.status >= 200 && res.status < 400;
    return {
      id,
      state: ok && latencyMs < SLOW_MS ? "online" : "degraded",
      httpStatus: res.status,
      latencyMs,
      checkedAt: new Date().toISOString(),
    };
  } catch {
    return { id, state: "unknown", httpStatus: null, latencyMs: null, checkedAt: new Date().toISOString() };
  } finally {
    clearTimeout(timer);
  }
}

export async function GET() {
  const targets = await Promise.all(site.statusTargets.map(check));
  return Response.json({ targets });
}
