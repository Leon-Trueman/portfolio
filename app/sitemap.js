import { site } from "@/data";

// /sitemap.xml: a single page (sections are anchors on /).
export default function sitemap() {
  return [{ url: site.url, changeFrequency: "monthly", priority: 1 }];
}
