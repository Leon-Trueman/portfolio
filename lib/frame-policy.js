// Decide whether a page may be framed by the portfolio, from its response headers.
// Pure function (no network) so it can be unit-tested.

const DEFAULT_PORT = { "http:": "80", "https:": "443" };

/** Does one CSP source expression allow `origin` (e.g. "https://leon-trueman.vercel.app")?
 *  Host-sources compare the host name (with "*." wildcards) and the port: an explicit port must match,
 *  no port means the scheme's default port. */
function sourceAllows(src, origin) {
  const s = src.trim().toLowerCase();
  if (!s) return false;
  if (s === "*") return true;
  if (s === "'none'" || s === "'self'") return false;
  const { protocol, hostname, port } = new URL(origin);
  if (s === protocol) return true; // scheme-only, e.g. "https:"
  const m = s.match(/^(?:(https?):\/\/)?([^/:]+)(?::(\d+|\*))?\/?$/);
  if (!m) return false;
  const [, scheme, pattern, srcPort] = m;
  if (scheme && `${scheme}:` !== protocol) return false;
  const originPort = port || DEFAULT_PORT[protocol];
  if (srcPort !== "*" && (srcPort || DEFAULT_PORT[scheme ? `${scheme}:` : protocol]) !== originPort) return false;
  if (pattern.startsWith("*.")) return hostname.endsWith(pattern.slice(1)) && hostname !== pattern.slice(2);
  return hostname === pattern;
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
