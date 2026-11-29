// Builds the site icons from the SOLID LT monogram (lib/logo.js): navy logo on a cream rounded square,
// so it stays visible on light and dark browser tabs.
// Output (committed): app/icon.svg, app/favicon.ico (16/32/48 PNG entries), app/apple-icon.png (180×180).
// Next.js picks these files up automatically (app router file conventions).
// Dev tool only: sharp is NOT a project dependency → TOOLS_DIR=../img-tools node scripts/build-icons.mjs
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const sharp = createRequire(join(resolve(process.env.TOOLS_DIR || "."), "package.json"))("sharp");
const { LOGO_L, LOGO_T_SOLID } = await import(pathToFileURL(join(root, "lib/logo.js")).href);

// Same values as --color-navy / --color-cream in app/globals.css.
const NAVY = "#0B2639";
const CREAM = "#F0EEDF";

// `pad`: logo inset inside the square (the apple icon gets more room; iOS rounds the corners itself).
const svg = ({ radius = 14, pad = 4 } = {}) => {
  const s = (64 - pad * 2) / 64;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${radius}" fill="${CREAM}"/><g transform="translate(${pad} ${pad}) scale(${s})" fill="${NAVY}"><path d="${LOGO_L}"/>${LOGO_T_SOLID.map((d) => `<path d="${d}"/>`).join("")}</g></svg>`;
};

writeFileSync(join(root, "app/icon.svg"), svg());

// favicon.ico: ICO container with PNG entries.
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((n) => sharp(Buffer.from(svg({ pad: 2 }))).resize(n, n).png().toBuffer()));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((n, i) => {
  const e = 6 + i * 16;
  header.writeUInt8(n, e);
  header.writeUInt8(n, e + 1);
  header.writeUInt16LE(1, e + 4); // color planes
  header.writeUInt16LE(32, e + 6); // bits per pixel
  header.writeUInt32LE(pngs[i].length, e + 8);
  header.writeUInt32LE(offset, e + 12);
  offset += pngs[i].length;
});
writeFileSync(join(root, "app/favicon.ico"), Buffer.concat([header, ...pngs]));

await sharp(Buffer.from(svg({ radius: 0, pad: 10 }))).resize(180, 180).png().toFile(join(root, "app/apple-icon.png"));
console.log("✓ app/icon.svg, app/favicon.ico (16/32/48), app/apple-icon.png (180)");
