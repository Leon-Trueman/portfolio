// Decide whether a page may be framed by the portfolio, from its response headers.
// Pure function (no network) so it can be unit-tested.

/** Does one CSP source expression allow `origin` (e.g. "https://leon-trueman.vercel.app")? */
function sourceAllows(src, origin) {
  const s = src.trim().toLowerCase();
  if (!s) return false;
  if (s === "*") return true;
  if (s === "'none'" || s === "'self'") return false;
  const { protocol, host } = new URL(origin);
  if (s === protocol) return true; // scheme-only, e.g. "https:"
  const m = s.match(/^(?:(https?):\/\/)?([^/:]+)(?::\d+)?\/?$/);
  if (!m) return false;
  const [, scheme, pattern] = m;
  if (scheme && `${scheme}:` !== protocol) return false;
  if (pattern.startsWith("*.")) return host.endsWith(pattern.slice(1)) && host !== pattern.slice(2);
  return host === pattern;
}

/**
 * @param {Headers} headers response headers of the framed page
 * @param {string} origin the portfolio origin
 * @returns {{ embeddable: boolean, reason: string }}
 */
export function framePolicy(headers, origin) {
  const xfo = (headers.get("x-frame-options") || "").trim().toUpperCase();
  const csp = headers.get("content-security-policy") || "";
  const directive = csp
    .split(/[;,]/)
    .map((d) => d.trim())
    .find((d) => d.toLowerCase().startsWith("frame-ancestors"));

  // frame-ancestors overrides X-Frame-Options in modern browsers, so check it first.
  if (directive) {
    const sources = directive.split(/\s+/).slice(1);
    return sources.some((src) => sourceAllows(src, origin))
      ? { embeddable: true, reason: "csp-frame-ancestors-allows" }
      : { embeddable: false, reason: "csp-frame-ancestors" };
  }
  if (xfo === "DENY" || xfo === "SAMEORIGIN" || xfo.startsWith("ALLOW-FROM")) {
    return { embeddable: false, reason: `x-frame-options-${xfo.split(" ")[0].toLowerCase()}` };
  }
  return { embeddable: true, reason: "no-frame-restrictions" };
}
