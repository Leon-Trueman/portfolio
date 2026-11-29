// FALLBACK only: automatic captures (public/projects/<slug>-<w>x<h>.avif / .webp) used by scripts/process-shots.mjs
// when a manual capture (<slug>-desktop.png / <slug>-mobile.png) is missing.
// Dev tool only: Playwright and sharp are NOT project dependencies. Install them in a separate folder
// and point TOOLS_DIR at it:
//   mkdir ../shot-tools && cd ../shot-tools && npm init -y && npm i playwright sharp && npx playwright install chromium
//   TOOLS_DIR=../shot-tools node scripts/capture-shots.mjs            (all published live projects)
//   TOOLS_DIR=../shot-tools node scripts/capture-shots.mjs neverbux   (one project)
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const toolsDir = resolve(process.env.TOOLS_DIR || ".");
const req = createRequire(join(toolsDir, "package.json"));
const { chromium } = req("playwright");
const sharp = req("sharp");
const { projects } = await import(pathToFileURL(join(root, "data/index.js")).href);

const VIEWPORTS = [
  { key: "desktop", width: 1440, height: 900, scale: 1, mobile: false },
  { key: "mobile", width: 390, height: 844, scale: 2, mobile: true },
];
const only = process.argv.slice(2);
const targets = projects.filter((p) => p.published && p.kind !== "doc" && p.shots && (!only.length || only.includes(p.slug)));
mkdirSync(join(root, "public/projects"), { recursive: true });

// PW_CHANNEL=chromium uses the full Chromium build (new headless) instead of the headless shell.
const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
for (const p of targets) {
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: vp.scale,
      isMobile: vp.mobile,
      hasTouch: vp.mobile,
      reducedMotion: "no-preference",
      colorScheme: "light",
    });
    const page = await ctx.newPage();
    await page.goto(p.liveUrl, { waitUntil: "networkidle", timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(4000); // intro animations / preloaders settle
    const png = await page.screenshot({ type: "png" });
    await ctx.close();
    const base = join(root, "public", `${p.shots[vp.key]}`);
    // Stored at 1× CSS size for desktop, 2× for mobile (sharp phones); quality tuned for screenshots.
    const img = sharp(png).resize({ width: vp.width * (vp.mobile ? 2 : 1) });
    await img.clone().avif({ quality: 55, effort: 6 }).toFile(`${base}.avif`);
    await img.clone().webp({ quality: 78 }).toFile(`${base}.webp`);
    console.log(`✓ ${p.slug} ${vp.key} → ${p.shots[vp.key]}.avif/.webp`);
  }
}
await browser.close();
