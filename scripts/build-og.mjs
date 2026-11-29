// Builds the social preview image app/opengraph-image.png (1200×630) + app/opengraph-image.alt.txt.
// Rendered from HTML with the site's own fonts, hero portrait and LT logo, so it matches the page.
// Dev tool only: Playwright is NOT a project dependency → TOOLS_DIR=../shot-tools node scripts/build-og.mjs
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const { chromium } = createRequire(join(resolve(process.env.TOOLS_DIR || "."), "package.json"))("playwright");
const { site, copy } = await import(pathToFileURL(join(root, "data/index.js")).href);
const { LOGO_L, LOGO_T_ELEGANT } = await import(pathToFileURL(join(root, "lib/logo.js")).href);

const b64 = (p) => readFileSync(join(root, p)).toString("base64");
// Same values as the palette in app/globals.css.
const C = { navy: "#0B2639", blaze: "#F24E24", cream: "#F0EEDF", glacier: "#AACFDF" };
const photo = site.heroPhoto ? `data:image/webp;base64,${b64(`public${site.heroPhoto.base}-1200.webp`)}` : null;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:A;src:url(data:font/woff2;base64,${b64("app/fonts/archivo-latin-variable.woff2")}) format("woff2");font-weight:100 900;font-stretch:62% 125%}
@font-face{font-family:M;src:url(data:font/woff2;base64,${b64("app/fonts/jetbrains-mono-latin-variable.woff2")}) format("woff2");font-weight:100 800}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;background:${C.navy};color:${C.cream};font-family:A;position:relative}
.name{position:absolute;left:64px;top:150px;font-weight:850;font-stretch:112%;letter-spacing:-.05em;text-transform:uppercase;font-size:118px;line-height:.84;z-index:1}
.name span{display:block}
.role{position:absolute;left:68px;bottom:70px;font-size:34px;font-weight:650;letter-spacing:-.02em;z-index:3}
.role b{color:${C.blaze};font-weight:650}
.meta{position:absolute;left:68px;bottom:40px;font-family:M;font-size:16px;letter-spacing:.12em;text-transform:uppercase;color:${C.glacier};z-index:3}
.logo{position:absolute;left:64px;top:52px;width:64px;height:64px}
.photo{position:absolute;right:40px;bottom:0;height:560px;z-index:2;-webkit-mask-image:linear-gradient(to right,transparent,#000 12%,#000 88%,transparent)}
.rule{position:absolute;left:68px;right:68px;bottom:122px;height:1px;background:rgba(240,238,223,.25);z-index:3}
</style></head><body>
<svg class="logo" viewBox="0 0 64 64"><path d="${LOGO_L}" fill="${C.cream}"/>${LOGO_T_ELEGANT.map((d) => `<path d="${d}" fill="${C.blaze}"/>`).join("")}</svg>
<p class="name">${site.marqueeName.split(" ").map((w) => `<span>${w}</span>`).join("")}<span>${site.name.split(" ").slice(2).join(" ")}</span></p>
${photo ? `<img class="photo" src="${photo}">` : ""}
<div class="rule"></div>
<p class="role">${copy.en.role} <b>·</b> Laravel <b>·</b> Motion</p>
<p class="meta">${site.city}, ${site.utcOffset} · leon-trueman.vercel.app</p>
</body></html>`;

const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
writeFileSync(join(root, "app/opengraph-image.png"), await page.screenshot({ type: "png" }));
await browser.close();
writeFileSync(join(root, "app/opengraph-image.alt.txt"), `${site.name}, ${copy.en.role}, ${site.city}`);
console.log("✓ app/opengraph-image.png (1200×630) + alt text");
