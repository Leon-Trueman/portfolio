import { site } from "@/data";

// /robots.txt: everything public is crawlable; /_dev is a dev-only page (404 in production anyway).
export default function robots() {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/_dev/", "/api/"] }],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
