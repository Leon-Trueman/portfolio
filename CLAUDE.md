# CLAUDE.md

## Project
- Personal portfolio of **Leon Trueman Tambunan**, Web Developer (Laravel/PHP/MySQL), S1 Sistem Informasi graduate, Universitas Gunadarma 2026.
- Live: https://leon-trueman.vercel.app · Repo: `Leon-Trueman/portfolio` · Legacy snapshot: tag `v1-legacy`.
- Stack: Next.js 15 App Router, React 19, JavaScript (`.jsx`, no TypeScript, no `src/`), Tailwind CSS v4 (from Phase 1), GSAP (from Phase 8).
- Deploy: Vercel, auto-deploy from GitHub. Branch `revamp` gets a preview URL automatically.
- Commands: `npm run dev`, `npm run build`, `npm run start`.
- Path alias: `@/*` → repo root (`jsconfig.json`).
- CSS: `app/globals.css` holds the `@theme` tokens and base layer. `app/legacy.css` (old page styles, mapped to tokens) is imported into a `legacy` layer that sits between `base` and `utilities`, so Tailwind classes always win. Delete legacy rules as pages are rebuilt in Phase 3. No `tailwind.config.js`.
- Layout primitives: `components/layout/` (`Container`, `Grid`, `GridOverlay` (dev only, press G), `Chapter`). Chapter titles come from `t.chapters`.
- Dev-only test page: `/_dev/grid` lives in `app/%5Fdev/grid/` (folders starting with `_` are private in Next.js; `%5F` = `_`). Returns 404 in production.

## Locked design decisions
- **Dark only.** Background `#0B0D10`, accent `#10B981`. No light mode, no theme toggle.
- Style: Dark Swiss Grid / Financial Telemetry. 12-column grid, assertive typography, data shown like telemetry panels.
- Fonts: Space Grotesk (display & body) + JetBrains Mono (data, numbers, telemetry labels), loaded via `next/font/google`.
- All colors, spacing, and fonts MUST go through Tailwind design tokens (`@theme`). No hardcoded hex in components.
- Only one main animation moment; always respect `prefers-reduced-motion`.

## Language
- EN/ID are both REQUIRED. All user-visible text comes from `data/` via `useLang()`. No hardcoded copy in components.
- Every new piece of content is written in `en` and `id` at the same time.

## Page structure (4 chapters)
- 01 Intro & Telemetry
- 02 Work — Slot #01 NeverBux (live preview + case study modal), Slots #02–#04 Creative Coding (live preview), Slot #05 thesis documentation (no live preview)
- 03 Stack & Training
- 04 Contact

## Routing (implemented in Phase 3)
- `/` = single page with Chapters 01–04, anchors `#intro`, `#work`, `#stack`, `#contact`.
- NeverBux case study = modal on `/`, deep-linkable via `/#neverbux`.
- Thesis documentation = page `/work/planet-cellular`.
- Legacy routes redirect via `next.config.mjs` (307 until Phase 9, then permanent):
  - `/about` → `/#stack`
  - `/contact` → `/#contact`
  - `/projects` → `/#work`
  - `/projects/neverbux` → `/#neverbux`
  - `/projects/planet-cellular` → `/work/planet-cellular`
- Verify the hash survives the redirect in the browser; if not, redirect to `/` and scroll via client code.

## Planned upkeep
- Phase 1: update `next` to the latest 15.x patch, run `npm audit`, report results. Never run `npm audit fix --force`.

## Content facts (do not change without Leon's permission)
- **NeverBux** (https://neverbux.com): Robux top-up website for a client, freelance since Sep 2026. Stack: Laravel, Blade, Alpine.js, MySQL, Midtrans Snap (QRIS), Roblox Public API. Payment gateway: Midtrans Payment Gateway (QRIS via Snap API) — Production Approved & Live. Features: Roblox account lookup; server-side pricing + 0.9% platform fee + time-limited promo codes; QRIS payment via Midtrans Snap; payment notification (webhook) with signature_key verification + idempotent processing; order tracking; role-based admin panel (Owner/Admin) with revenue dashboard. **Do NOT write that this project was built solo** (not confirmed).
- **NeverBux payment flow** (source for the Phase 5 case study modal and its SVG sequence diagram):
  1. Checkout → NeverBux server creates the transaction via Snap API → receives `snap_token`.
  2. Browser opens the Snap popup (`snap.pay(token)`) → customer pays with QRIS.
  3. Midtrans sends an HTTP Notification (webhook) to the server's notification URL.
  4. Server verifies `signature_key` = SHA512(`order_id` + `status_code` + `gross_amount` + ServerKey); on mismatch the request is rejected.
  5. Server reads `transaction_status` (`settlement` / `pending` / `expire` / `cancel` / `deny`) and updates the order idempotently (a duplicate notification never processes an order twice).
  - Diagram actors: Customer, Browser (Snap popup), NeverBux Server (Laravel), Midtrans, Database.
- **Architecture Server Rack (Phase 3B)**: module "Midtrans Snap (QRIS)", source: project `neverbux`. (Full rack spec not yet written in this file.)
- Official thesis title: "Penerapan Rule-Based Expert System pada Sistem Informasi Penjualan dan Stok Barang Berbasis Web di Planet Cellular" (Universitas Gunadarma, 2026, grade A).
- Rule engine class name in all docs and diagrams: `AIStockMonitoringService`.
- Thesis flow: event `TransactionCreated` → listener `RunAIAnalysis` (`ShouldQueue`) → `AIStockMonitoringService::analyzeProductStock()` per product → results in `products.ai_status`, `products.ai_message`, and table `ai_logs` (`event_type = STOCK_ANALYSIS`). Rules are evaluated in priority order and stop at the first match.
- 7 rules (priority order): Out of Stock (stock = 0) → New Product (age < 30 days, never sold) → Dead Stock (never sold, age > 60 days) → Slow Moving (no sales > 30 days) → Low Stock (stock ≤ 10 or predicted to run out < 7 days) → Fast Selling (≥ 20 units in 30 days) → Normal.

## Working rules
- Work phase by phase. When a phase is done: run `npm run build`, commit as `phase-N: <summary>`, then STOP and report. Do not start the next phase without Leon's instruction.
- Do not add dependencies outside the plan without explaining why.
- Accessibility: visible keyboard focus, WCAG AA contrast minimum, `alt` on images, semantic HTML.
- Live preview iframes: always click-to-load, `sandbox` attribute, `loading="lazy"`, and an "Open in new tab" button.

## Phase status
- [x] 0 — Preparation (tag `v1-legacy`, branch `revamp`, CLAUDE.md)
- [x] 1 — Foundation (Tailwind v4 + tokens, `next/font`, remove theme toggle/script)
- [ ] 2 — Content model
- [ ] 3 — Page skeleton
- [ ] 4 — Live Preview
- [ ] 5 — NeverBux case study
- [ ] 6 — Thesis documentation
- [ ] 7 — Creative Coding (#03 Swiss Grid Poster Engine → #02 Ledger Stream → #04 Signal Lab, separate repos)
- [ ] 8 — Motion
- [ ] 9 — QA & release
