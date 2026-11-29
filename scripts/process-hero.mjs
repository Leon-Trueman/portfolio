// Builds the hero portrait and the contact avatar from public/photos/leon-hero.png (git-ignored original).
// Steps: background → alpha (flood fill of the flat background from the borders, feathered, choked 1px),
// blue-fringe despill near the edge, resize, levels, then a navy → orange duotone with a subtle halftone
// screen. Pixels are only recolored, never moved: the face keeps its exact shape.
// Output (committed): public/photos/leon-hero-{1200,720}.{avif,webp}, public/photos/leon-avatar-320.{avif,webp}.
// Dev tool only: sharp is NOT a project dependency. Install it in a separate folder:
//   mkdir ../img-tools && cd ../img-tools && npm init -y && npm i sharp
//   TOOLS_DIR=../img-tools node scripts/process-hero.mjs
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const sharp = createRequire(join(resolve(process.env.TOOLS_DIR || "."), "package.json"))("sharp");
const SRC = join(root, "public/photos/leon-hero.png");
const OUT = (name) => join(root, "public/photos", name);

// Same values as --color-navy / --color-blaze in app/globals.css.
const NAVY = [0x0b, 0x26, 0x39];
const ORANGE = [0xf2, 0x4e, 0x24];
const BG_MAX = 4; // background pixels: every channel ≤ this (flat black after the original cut-out)
const HALFTONE_CELL = 6; // px at 1200 wide
const HALFTONE_MIX = 0.2; // 0 = continuous tone, 1 = pure dots

const { data: rgb, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width;
const H = info.height;
const N = W * H;

// 1. Background = flat dark pixels connected to the border (the black tie inside is never reached).
const bg = new Uint8Array(N);
const stack = [];
const isFlat = (i) => rgb[i * 3] <= BG_MAX && rgb[i * 3 + 1] <= BG_MAX && rgb[i * 3 + 2] <= BG_MAX;
const seed = (i) => {
  if (!bg[i] && isFlat(i)) {
    bg[i] = 1;
    stack.push(i);
  }
};
for (let x = 0; x < W; x++) {
  seed(x);
  seed((H - 1) * W + x);
}
for (let y = 0; y < H; y++) {
  seed(y * W);
  seed(y * W + W - 1);
}
while (stack.length) {
  const i = stack.pop();
  const x = i % W;
  if (x > 0) seed(i - 1);
  if (x < W - 1) seed(i + 1);
  if (i >= W) seed(i - W);
  if (i < N - W) seed(i + W);
}

// 2. Feathered alpha, choked by ~1px so no dark rim remains.
const fg = Buffer.alloc(N);
for (let i = 0; i < N; i++) fg[i] = bg[i] ? 0 : 255;
const soft = await sharp(fg, { raw: { width: W, height: H, channels: 1 } }).blur(1.6).extractChannel(0).raw().toBuffer();
// Distance-to-edge proxy for the despill: a wider blur of the background mask.
const near = await sharp(fg, { raw: { width: W, height: H, channels: 1 } }).blur(6).extractChannel(0).raw().toBuffer();

const rgba = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  let r = rgb[i * 3];
  let g = rgb[i * 3 + 1];
  let b = rgb[i * 3 + 2];
  // 3. Despill: the old blue backdrop left a bluish fringe on the hair; clamp blue near the edge.
  if (near[i] < 250 && b > Math.max(r, g)) b = Math.max(r, g);
  const a = Math.max(0, Math.min(1, (soft[i] / 255 - 0.4) / 0.6));
  rgba[i * 4] = r;
  rgba[i * 4 + 1] = g;
  rgba[i * 4 + 2] = b;
  rgba[i * 4 + 3] = Math.round(a * 255);
}

async function duotone(width) {
  const { data, info: o } = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } })
    .resize({ width, kernel: "lanczos3" })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const n = o.width * o.height;
  // Rim light: a thin orange edge just inside the silhouette, so the dark hair stays readable on navy.
  const alphaOnly = Buffer.alloc(n);
  for (let i = 0; i < n; i++) alphaOnly[i] = data[i * 4 + 3];
  const wide = await sharp(alphaOnly, { raw: { width: o.width, height: o.height, channels: 1 } })
    .blur(Math.max(1, 2.2 * (o.width / 1200)))
    .extractChannel(0)
    .raw()
    .toBuffer();
  // Levels from the subject only (2nd / 98th percentile of luminance).
  const lum = new Float32Array(n);
  const hist = new Uint32Array(256);
  for (let i = 0; i < n; i++) {
    const l = 0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2];
    lum[i] = l;
    if (data[i * 4 + 3] > 128) hist[Math.min(255, Math.round(l))]++;
  }
  const total = hist.reduce((a, b) => a + b, 0);
  const pct = (p) => {
    let acc = 0;
    for (let v = 0; v < 256; v++) if ((acc += hist[v]) >= total * p) return v;
    return 255;
  };
  const lo = pct(0.02);
  const hi = pct(0.98);
  const cell = HALFTONE_CELL * (o.width / 1200);
  const cos = Math.SQRT1_2;
  const out = Buffer.alloc(n * 4);
  for (let y = 0; y < o.height; y++) {
    for (let x = 0; x < o.width; x++) {
      const i = y * o.width + x;
      let t = Math.max(0, Math.min(1, (lum[i] - lo) / Math.max(1, hi - lo)));
      t = Math.pow(t, 0.8); // lift the mid-tones a little (face reads orange, not muddy)
      const rim = data[i * 4 + 3] > 128 ? Math.max(0, Math.min(1, (0.97 - wide[i] / 255) / 0.35)) : 0;
      // Halftone screen at 45°: navy dots grow in the shadows (anti-aliased over 1px).
      const u = ((x + y) * cos) / cell;
      const v = ((x - y) * cos) / cell;
      const du = (u - Math.floor(u) - 0.5) * cell;
      const dv = (v - Math.floor(v) - 0.5) * cell;
      const d = Math.hypot(du, dv);
      const radius = cell * 0.62 * Math.sqrt(1 - t);
      const dot = Math.max(0, Math.min(1, d - radius + 0.5)); // 0 inside a dot (navy), 1 outside (orange)
      let k = t * (1 - HALFTONE_MIX) + dot * HALFTONE_MIX;
      k = k + (1 - k) * rim * 0.85;
      out[i * 4] = Math.round(NAVY[0] + (ORANGE[0] - NAVY[0]) * k);
      out[i * 4 + 1] = Math.round(NAVY[1] + (ORANGE[1] - NAVY[1]) * k);
      out[i * 4 + 2] = Math.round(NAVY[2] + (ORANGE[2] - NAVY[2]) * k);
      out[i * 4 + 3] = data[i * 4 + 3];
    }
  }
  return { buf: out, width: o.width, height: o.height };
}

const save = async ({ buf, width, height }, name, extract) => {
  let img = sharp(buf, { raw: { width, height, channels: 4 } });
  if (extract) img = img.extract(extract.box).resize(extract.size, extract.size);
  await img.clone().avif({ quality: 58, effort: 6 }).toFile(OUT(`${name}.avif`));
  await img.clone().webp({ quality: 82, alphaQuality: 90 }).toFile(OUT(`${name}.webp`));
  console.log(`✓ public/photos/${name}.avif/.webp`);
};

const big = await duotone(1200);
await save(big, "leon-hero-1200");
await save(await duotone(720), "leon-hero-720");
// Avatar: square around the face (head + collar), from the 1200 render.
const side = Math.round(big.width * 0.62);
const cx = Math.round(big.width * 0.49);
const cy = Math.round(big.height * 0.43);
await save(big, "leon-avatar-320", { box: { left: cx - side / 2, top: cy - side / 2, width: side, height: side }, size: 320 });
console.log(`hero size: ${big.width}×${big.height}`);
