# CLAUDE.md

## Project
- Personal portfolio of **Leon Trueman Tambunan**, Web Developer (Laravel/PHP/MySQL), S1 Sistem Informasi graduate, Universitas Gunadarma 2026.
- Live: https://leon-trueman.vercel.app · Repo: `Leon-Trueman/portfolio` · Legacy snapshot: tag `v1-legacy`.
- Stack: Next.js 15 App Router, React 19, JavaScript (`.jsx`, no TypeScript, no `src/`), Tailwind CSS v4, GSAP 3 (ScrollTrigger, SplitText, ScrambleText — all free since 3.13, no extra package) and Lenis (pinned exact versions). Technical reference for the motion: public repo `Leon-Trueman/messi-tribute` (horizontal pinned scroll, GSAP + Lenis).
- Deploy: Vercel, auto-deploy from GitHub. Branch `revamp` (poster series) and branch **`v3`** (current redesign, "type in motion") get preview URLs automatically. `main` is not touched until Leon decides.
- Commands: `npm run dev`, `npm run build`, `npm run start`, `npm run check:content`.
- Path alias: `@/*` → repo root (`jsconfig.json`).
- CSS: `app/globals.css` only — palette + semantic `@theme` tokens, section themes (`.theme-cream` / `-navy` / `-glacier`), registered custom properties `--wght` / `--wdth` / `--fill` (`@property`, so they transition/tween), utilities `vf` (variable axes from `--wght`/`--wdth`), `font-display-xl`, `text-outline`, `px-safe`, components `.fill-wipe` (outline → solid), `.split-mask`, `.boot-overlay`, GitHub wave, signature drawing, `overlay-in` keyframes, Lenis CSS. No CSS smooth scrolling. No `tailwind.config.js`.
- Components (v3, all visual components rebuilt from scratch):
  - `components/sections/`: `Hero` (01), `About` (02), `Work` (03) + `ProjectOverlay`, `Thesis` (04), `Stack` (05), `Journey` (06), `GitHub` (07), `Contact` (08) + `Signature`. Every section has `id`, `tabIndex={-1}` (menu focus target) and `data-theme` (the top bar reads it to pick its colors).
  - `components/motion/`: `gsap.js` (registers ScrollTrigger, SplitText, ScrambleText; `MOTION_OK`, `FINE_POINTER`, `motionOk()`), `SmoothScroll` (Lenis on the GSAP ticker, motion OK only), `Type.jsx` (primitives: `SplitReveal`, `FillWipe`, `Scramble`, `useMarquee` / `Marquee`, `Magnetic`, `CountUp`, `splitKeywords` for `*keyword*` copy), `Preloader` (+ `bootScript` inlined in `<head>`).
  - `components/nav/`: `TopBar` (fixed, transparent; skip link, name, EN | ID, round magnetic orange menu button; colors follow the `data-theme` under it), `Menu` (full-screen navy menu, giant text links, language, CV, `StatusPanel`; focus trap, Esc, focus back to the button, scroll lock), `Curtain` (`playCurtain(label, jump)`: labelled transition curtain "• Work"), `StatusPanel` (calls `/api/status`), `useActiveChapter`.
  - `components/ui/`: `styles.js` (`btn.*` = text actions with hair-line underline, `btn.icon` = round; `chip` = mono text with `/` separators; `monoLabel`), `RoundButton` (big orange magnetic circle), `Shot` (`<picture>` AVIF + WebP), `Portrait` (hero photo duotone or abstract silhouette; `crop="avatar"`), `LocalClock`, `CvModal`, `DocDialog`, `StatusDot`.
  - `components/home/` (behaviour kept from earlier phases): `CaseStudyModal` (`hideTrigger` in v3), `ThesisDocModal` (`triggerClassName`, custom label), `SnapSequence`, `LivePreview`, `useHashDialog` (optional external `triggerRef`).
  - `lib/rack.js`: stack filter logic (former Architecture Server Rack): `indexModules` (only modules with a visible source), `projectsUsingAll` (intersection), `projectsUsing`, `trainingsFor`, `DEFAULT_SELECTED` (`laravel` + `mysql`; Reset returns there, disabled while default).
  - `LangProvider` (`useLang()` → `{ lang, t: copy[lang], setLang }`), `Footer`, `Icons` (`CloseIcon`, `ExternalIcon`), `layout/Container` + `Grid` + `GridOverlay` (dev only, press G).
  - `components/home/LivePreview.jsx` (Phase 4): click-to-load iframe, shown in the project overlay of every live project. Phases idle → checking (`/api/frame-check`) → loading → ready | error (10 s timeout) | blocked (frame-check `false`). `sandbox="allow-scripts allow-same-origin"` only, `loading="lazy"`, `referrerPolicy="no-referrer"`. Desktop/Mobile toggle (`aria-pressed`, hidden below 640px). "Open in new tab" always visible. `livePreview.enabled: false` → "Open site" only. No overlay over the iframe (Phase 5); cookie note `copy.*.preview.cookieNote` (`{host}` template).
  - `components/home/CaseStudyModal.jsx` (Phase 5): native `<dialog>` at `#case-neverbux` (Context, Problem, My part, Stack, Payment flow `SnapSequence`, Security, Status, "Open neverbux.com"). v3: no trigger of its own; the project overlay links to `#case-neverbux`.
  - `components/home/useHashDialog.js` + `components/ui/DocDialog.jsx` (Phase 6): shared hash-modal behaviour (pushState/back, deep link → replaceState, popstate/hashchange, focus trap, scroll lock + restore, focus back to trigger). Used by `ProjectOverlay`, `CaseStudyModal`, `ThesisDocModal`.
  - `components/home/ThesisDocModal.jsx` (Phase 6): `#case-thesis` (Problem, Architecture flow, Rules first match table, Input facts & formulas + constants, Stack + testing line).
- `html { scrollbar-gutter: stable }` keeps the layout from shifting when the menu/dialogs lock body scroll. Dialogs and the menu carry `data-lenis-prevent`.
- Fonts are self-hosted: `app/fonts/archivo-latin-variable.woff2` (wght 100–900, wdth 62–125) and `jetbrains-mono-latin-variable.woff2` via `next/font/local` (OFL licenses next to them). Latin subset only.
- `site.heroPhoto`: `{ base: "/photos/leon-hero", sources: [720, 1200], width, height, alt, avatar: { base, size } }` (or `null` = abstract silhouette). Files are generated by `scripts/process-hero.mjs` (sharp from `TOOLS_DIR`) from the **git-ignored** original `public/photos/leon-hero.png`: background → alpha (flood fill of the flat black background from the borders, feathered, 1px choke), blue-fringe despill, levels, navy → orange duotone with a subtle 45° halftone and a thin orange rim light (pixels are recolored only; the face is never reshaped). Output `leon-hero-{720,1200}.{avif,webp}` (transparent) + `leon-avatar-320.{avif,webp}`. `Portrait` renders a `<picture>` (AVIF + WebP, `HERO_SIZES` / `heroSrcSet` from `lib/hero.js`); the shoulders fade out at the left/right photo edges (CSS mask). `app/page.jsx` preloads the hero AVIF (`react-dom` `preload`, same srcset/sizes, `fetchPriority: high`). Alt: "Leon Trueman Tambunan". Hero layout: the marquee band sits low so the face is always in front of the letters and only the lower ~30% of the letters crosses in front of the shirt (`top-[71%]` mobile / `sm:top-[44%]`, front clip `inset(70% 0 0 0)`).
- Screenshots: `public/projects/<slug>-1440x900.(avif|webp)` and `<slug>-390x844.(avif|webp)` (mobile stored at 2×), captured by `scripts/capture-shots.mjs` (Playwright + sharp from a separate `TOOLS_DIR`, not project dependencies). Paths in `projects[].shots`; check:content fails if a file is missing.
- Signature: `data/signature.js` (one potrace path, viewBox 1224×761) generated by `scripts/vectorize-signature.mjs` (potrace + sharp from `TOOLS_DIR`) from the **git-ignored** `public/photos/leon-signature.jpeg` (also accepts .jpg/.png): flatten → grayscale → light blur (JPEG noise) → normalize → threshold → trim → trace. Contact renders it orange, aria-hidden; the outline draws itself over 2.5 s once in view, then fills (stroke width = viewBox width / 150 so it is ≈ 1.5px on screen); reduced motion: complete.
- `app/api/frame-check/route.js`: `GET ?slug=<slug>` → `{ embeddable: true | false | null, reason }`. Whitelist: only `livePreview.url` of an enabled project (unknown slug or free URL → 404). 5 s timeout, upstream fetch cached 1 h (`s-maxage=3600`). `false` when X-Frame-Options is DENY/SAMEORIGIN/ALLOW-FROM or CSP `frame-ancestors` allows neither `*` nor the portfolio origin (`site.url`); `null` on error/timeout. Parsing lives in `lib/frame-policy.js` (pure).
- **`GITHUB_TOKEN` (env):** fine-grained, read-only, in `.env.local` (git-ignored via `.env*.local` / `.env`) and in Vercel env vars. Read ONLY in `lib/github.js` (server), called from `app/page.jsx` with `next: { revalidate: 21600 }` (page is ISR, 6 h). Never `NEXT_PUBLIC_`, never logged, never passed to the client — only the computed summary (`total`, `longestStreak`, `currentStreak`, `mostActiveWeekday`, `weekdayTotals`, `maxDay`, `weeks`) is. Missing token / API error → `null` → fallback. Leak check: `grep` `.next/static` for `GITHUB_TOKEN` and `github_pat_` must be empty.
- `site.availableFrom`: ISO month or `null` (= "Immediately" / "Segera").
- `app/api/status/route.js`: server-side check of `site.statusTargets` (5 s timeout, `revalidate = 300`). Response `{ targets: [{ id, state, httpStatus, latencyMs, checkedAt }] }`; state `online` / `degraded` / `unknown`. Never throws.
- Dev-only test page: `/_dev/grid` lives in `app/%5Fdev/grid/` (tokens + the GitHub section with mock data). Returns 404 in production.
- `package.json` has `"type": "module"` (so Node scripts can import `data/`). `overrides.postcss` pins Next's bundled postcss to the patched version.

## Content model (Phase 2)
- Import from `@/data` (`data/index.js`): `site`, `copy` (`copy.en` / `copy.id`), `projects`, `thesis`, `modules`, `trainings`, `education`, `languages`, `defaultLang`.
  - `site.js`: untranslated facts (contact, links, `githubUsername`, `cvFile`, `cvPreview`, `availability` (+ `short` label), `statusTargets`, hero: `marqueeName`, `city`, `timeZone`, `utcOffset`, `heroPhoto`).
  - `copy/en.js` + `copy/id.js`: all UI labels; keys must be identical.
  - `projects.js`: Work slots 1–5 (`kind`, `published`, `status` code, ISO `period`, `liveUrl`, `livePreview: { enabled, url }` (url must be https when enabled; doc slots have none), `modules`, NeverBux `caseStudy.paymentFlow`).
  - `thesis.js`: thesis tech doc (problem, architecture lifelines/flow, facts + formulas, class constants, 7 rules, internal design notes, data model). Follows the code (StockAnalysisService).
  - `modules.js`: 20 rack modules (categories incl. `tooling`) with honest `projects` / `trainings` sources (kept in sync with `projects[].modules`).
  - `trainings.js`, `education.js`, `signature.js` (v3, `null` or `{ viewBox, paths }`).
  - v3 project fields: `oneLiner` (`{ en, id }`, one sentence for the work panel) and `shots` (`{ desktop, mobile }` base paths in `public/projects/`). Unpublished slots are not shown at all.
- Shape rules: translated field = `{ en, id }` read with `tr(field, lang)`; no functions in data (templates like `"{n} courses"` + `format()`); dates are ISO, shown with `formatMonth()` / `formatPeriod()`; status is a fixed code (`live` / `thesis` / `planned`) with labels in `copy.*.work.status`. Helpers in `lib/i18n.js`.
- Validation: `npm run check:content` (`scripts/check-content.mjs`) runs automatically as `prebuild` and fails the build on: empty `en`/`id`, en/id copy key mismatch, duplicate slot/slug, live-case slot without a complete bilingual `caseStudy` (context, problem, status, security, lifelines, flow with label + detail and valid lifeline refs), `livePreview.url` not https when enabled, published live slot without an https `liveUrl`, published slot with status `planned`, `repoUrl` not https, unknown or one-sided module ↔ project/training references, "Duitku" anywhere in `data/`, thesis rules ≠ 7 or not in StockAnalysisService order (or missing condition/recommendation/message), thesis tech doc incomplete (problem, facts, architecture lifelines/flow), functions in data, non-ISO dates; v3: published live slot without a bilingual `oneLiner` or without its four screenshot files, malformed `signature`, the work-mode words (on-site/hybrid/remote) anywhere in copy.

## Locked design decisions
- **Concept v3: "Type in motion"** (branch `v3`; replaces the "poster series" reskin). Goal: sell Leon's design skill through TYPOGRAPHY and TYPE ANIMATION. **Forbidden:** bordered cards/boxes, bordered chips, grids of identical cards, thick square buttons. Use type, hair-lines (1px `line`), empty space and overlap instead. Actions are text links (hair-line underline, heavier weight on hover) or big round orange buttons.
- Palette (hex ONLY in `app/globals.css`): Navy `#0B2639` · Orange `#F24E24` (`blaze`) · Glacier `#AACFDF` · Cream `#F0EEDF` · dark orange `#B83A12` (`ember`, small orange text on cream, 4.9:1). Bright orange only for large type and graphics.
- Proportions: Cream ≈ 50% (main background: about, work, thesis, stack) · Navy ≈ 30% (text; hero, GitHub, contact, menu) · Orange ≈ 15% (round buttons, keywords, hover, numbers, project panels, curtain) · Glacier ≈ 5% (only the Journey section). Sections are NOT alternating full color blocks.
- Contrast rules: blaze on cream is 3.05:1 and on navy 4.4:1 → only ≥ 24px bold type or graphics. Navy on blaze (round buttons) is 4.4:1 → labels bold ≥ 19px (WCAG large text). Small text: navy/cream, `muted` (navy 76% on cream ≈ 6:1, glacier on navy 9.4:1, navy 82% on glacier ≈ 5.8:1), `accent` (ember on cream, glacier on navy).
- Fonts: Archivo VARIABLE (wght 100–900 + wdth 62–125) for display and body; JetBrains Mono for labels/numbers. Self-hosted. Display = `font-display-xl` (wght 820, wdth 112, tracking −0.05em, uppercase).
- All colors, spacing, and fonts MUST go through Tailwind design tokens (`@theme`). No hardcoded hex in components (exception: `viewport.themeColor` in `app/layout.jsx`).
- Type animation (ALL off with `prefers-reduced-motion: reduce`: no Lenis, no pin, no marquee, no splits, no preloader/curtain; text fully visible, work panels stack vertically): split reveal per char/word (`SplitReveal`, sr-only copy + aria-hidden animated copy); variable-font motion (wght/wdth follow scroll and hover); outline → solid fill on entering the view (`FillWipe`, `.fill-wipe`); scramble for mono labels (`Scramble`); giant marquees that follow scroll direction and speed (`useMarquee`); hero letters react to the cursor (desktop, fine pointer only); magnetic round buttons; GitHub total counts up.
- Motion budgets: preloader ≤ 1.2 s; curtain ≈ 1.05 s (navigation transition); UI feedback (menu clip, project overlay slide, 2D/3D, hover weights) ≤ 250–350ms. Paragraph text never moves.
- Removed for good: the "Mode: on-site / hybrid / remote" line (check:content fails if it comes back in copy).

## Page structure (v3, 8 sections)
- 01 Hero (navy) `#intro` — marquee "LEON TRUEMAN —" in two synced layers (behind and in front of the portrait: sandwich), portrait duotone navy/orange (`site.heroPhoto`, else abstract silhouette), availability top left, "Web Developer · Depok" + live GMT+7 clock at the bottom. `h1` = full name + role (sr-only). Reduced motion: static two-line name.
- 02 About (cream) `#about` — one big sentence (`copy.about.statement`, `*keywords*` in orange): words rise once, weight follows scroll; intro paragraph; round magnetic orange "About me / Tentang saya" → `#journey`.
- 03 Work (cream) `#work` — giant outline marquee "Selected work", then a horizontal PINNED track (≥ 1024 × 600, motion OK) with one panel per published live project in slot order: NeverBux, Mission Menu, Messi Tribute. Panel = giant outline number cut by the edge (fills orange as it arrives), giant name (wdth widens with the track, wght on hover), one sentence (`oneLiner`), tilted screenshot on an orange panel with parallax, progress "01/03". Below 1024px: native swipe row with snap; reduced motion: stacked. Keyboard: the title button of every panel is in the Tab order and focusing it moves the track there.
  - Clicking the screenshot or the title opens `ProjectOverlay` (slides in from the right, `#project-<slug>`): status, role, year, technologies (text with `/`), summary (with the base-code credits), "Visit site ↗", "Case study" (NeverBux → `#case-neverbux`), "Code ↗", live preview.
- 04 Thesis (cream) `#thesis` (article `#planet-cellular`) — giant "Thesis / Skripsi" (outline → solid), "Rule-Based Expert System · Grade A", official title, the 7 rule codes in order, "Read technical doc →" (`#case-thesis`).
- 05 Stack (cream) `#stack` — giant typographic index by category; hover/focus a name → heavier weight, its projects appear in the side panel, a screenshot thumbnail follows the mouse. Names are toggle buttons (`aria-pressed`): projects using ALL selected names + related training (`aria-live`), Reset to `laravel` + `mysql`.
- 06 Journey (glacier) `#journey` — per year: giant outline year sticky on the left (fills in), text items with hair-lines on the right: NeverBux freelance, graduation (GPA, thesis grade), LEPKOM courses, study start. Only data that exists.
- 07 GitHub (navy) `#github` — giant total (count-up), streaks + most active day as text, contribution chart without frame (2D default, 3D toggle), busiest day, profile link. Fallback without data.
- 08 Contact (navy, curved top edge overlapping GitHub) `#contact` — round avatar (hero photo crop or silhouette), "Let's work together" split reveal, giant magnetic orange circle "Get in touch" (mailto), email in giant type (click = copy, `aria-live` feedback), GitHub, LinkedIn, Download CV, View CV, local clock, signature slot (`data/signature.js`; draws itself ≈ 2.5 s once, orange, aria-hidden; reduced motion: complete).
- Menu: round magnetic orange button (top right) → full-screen navy menu with giant text links 01–08; a link plays the labelled curtain ("• Work") while the page jumps; focus moves to the section.
- Preloader: "Halo · Hello" alternating (≈ 1.17 s), then the curtain rises; once per session (`sessionStorage` key `leon-boot`, decided by an inline `<head>` script before first paint), skippable by click or any key, never with reduced motion. The page is always rendered behind it.

## Language
- EN/ID are both REQUIRED. All user-visible text comes from `data/` via `useLang()`. No hardcoded copy in components.
- Every new piece of content is written in `en` and `id` at the same time.

## Routing (implemented in Phase 3)
- `/` = single page with sections 01–08, anchors `#intro`, `#about`, `#work`, `#thesis`, `#stack`, `#journey`, `#github`, `#contact`. Work panels have their slug as id (`#neverbux`, `#mission-menu`, `#messi-tribute`); the thesis article is `#planet-cellular`. In the pinned horizontal track panels are reached through `scrollToSlot` (registered by `sections/Work`).
- **`/#project-<slug>` opens that project's overlay** (same Back-button rules as below; Close on a deep link → `replaceState(#<slug>)`). "Case study" in the NeverBux overlay is a link to `#case-neverbux`: the overlay closes, the case study opens, closing it goes Back to `#project-neverbux` (overlay again).
- NeverBux case study = modal on `/`. **`/#case-neverbux` opens it** after hydration (scrolls the slot into place behind it). **`/#neverbux` only scrolls to the slot** and never opens the modal.
- Back button (Phase 5b): opening with the button → `history.pushState(#case-neverbux)`; Close/Esc on that entry → `history.back()` (the `popstate` handler closes the dialog). Opened by a deep link (or the redirect) → Close/Esc → `history.replaceState(#neverbux)` so the visitor never leaves the site. `popstate`/`hashchange` to any other hash closes the modal; Forward to `#case-neverbux` reopens it. Scroll position is restored exactly and focus returns to the trigger.
- Thesis technical doc = modal on `/` (Phase 6): **`/#case-thesis` opens it**, `/#planet-cellular` only scrolls; same Back-button rules as the NeverBux modal (Close on a deep link → `replaceState(#planet-cellular)`).
- **No `/work/planet-cellular` page.**
- Legacy routes redirect via `next.config.mjs` (307 until Phase 9, then permanent):
  - `/about` → `/#stack`
  - `/contact` → `/#contact`
  - `/projects` → `/#work`
  - `/projects/neverbux` → `/#case-neverbux` (opens the case study; the old URL was the case-study page)
  - `/projects/planet-cellular` → `/#work`
- Verified in Phase 3: the hash survives the 307 in the browser and lands on the target (scroll-margin offsets the sticky top bar), so no client-side `?to=` fallback is needed.

## Planned upkeep
- Phase 1: update `next` to the latest 15.x patch, run `npm audit`, report results. Never run `npm audit fix --force`.

## Pending (needs Leon)
- [ ] `/projects/planet-cellular` still redirects to `/#work`; could point to `/#case-thesis` (like the NeverBux redirect) if Leon wants.
- [ ] Thesis repo `web-celullar-new`: `AIStockMonitoringService.php` is unused (dead code) and `RunAIAnalysis` is not queued; the thesis appendix (L-10/L-11) describes them differently. Leon decides whether to clean up the repo; the portfolio documents what runs.
- [ ] Izin klien untuk embed NeverBux: belum dikonfirmasi Leon. Kalau tidak diizinkan, set `livePreview.enabled: false` di `data/projects.js`.
- [ ] v3: `/about` still redirects to `/#stack`; v3 has an `#about` section (and education in `#journey`). Switch if Leon wants.
- [ ] Reskin: contact form (mailto/WhatsApp) and phone/WhatsApp row were dropped to match the poster spec (email, copy, GitHub, LinkedIn, CV). Restore WhatsApp if Leon wants it.
- [ ] Signal Lab (slot #04, unpublished) is hidden; it joins the work track once published (needs `oneLiner` + screenshots).
- [x] v3: hero photo processed and live (duotone + halftone, avatar crop).
- [x] v3: signature vectorized and live (draw-on in Contact).
- [ ] v3: the NeverBux screenshot in `public/projects/` shows the client's live site; same pending client permission as the embed.
- [ ] Messi Tribute live headers could not be fetched from the build sandbox (proxy); the repo's `vercel.json` allows the portfolio origin. Check `/api/frame-check?slug=messi-tribute` on production.

## Content facts (do not change without Leon's permission)
- **NeverBux** (https://neverbux.com): Robux top-up website for a client, freelance since Sep 2026. **The client's location is NOT shown anywhere on the web** (Leon's decision, Phase 5b). Stack: Laravel, Blade, Alpine.js, MySQL, Midtrans Snap (QRIS), Roblox Public API. Payment gateway: Midtrans Payment Gateway (QRIS via Snap API) — Production Approved & Live. Features: Roblox account lookup; server-side pricing + 0.9% platform fee + time-limited promo codes; QRIS payment via Midtrans Snap; payment notification (webhook) with signature_key verification + idempotent processing; order tracking; role-based admin panel (Owner/Admin) with revenue dashboard. **Do NOT write that this project was built solo** (not confirmed).
- **NeverBux payment flow** (source for the Phase 5 case study modal and its SVG sequence diagram):
  1. Checkout → NeverBux server creates the transaction via Snap API → receives `snap_token`.
  2. Browser opens the Snap popup (`snap.pay(token)`) → customer pays with QRIS.
  3. Midtrans sends an HTTP Notification (webhook) to the server's notification URL.
  4. Server verifies `signature_key` = SHA512(`order_id` + `status_code` + `gross_amount` + ServerKey); on mismatch the request is rejected.
  5. Server reads `transaction_status` (`settlement` / `pending` / `expire` / `cancel` / `deny`) and updates the order idempotently (a duplicate notification never processes an order twice).
  - Diagram (Phase 5, decided by Leon): 3 lifelines — Browser, Laravel Server, Midtrans — and 7 steps: 1 Browser→Server checkout/create order · 2 Server→Midtrans create transaction (Snap API) · 3 Midtrans→Server `snap_token` · 4 Server→Browser `snap_token` · 5 Browser→Midtrans `snap.pay(token)`, pay with QRIS · 6 Midtrans→Server HTTP Notification (webhook, accent) · 7 Server self: verify `signature_key`, idempotent status update. Data: `projects.neverbux.caseStudy.lifelines` / `.flow`.
  - Case study security points: Server Key only on the server; `signature_key` verification; idempotent `transaction_status` handling; order status changes only from a verified notification, never from a browser redirect. Status: EN "Midtrans Production Approved & Live" / ID "Midtrans Production sudah disetujui & aktif".
- Official thesis title: "Penerapan Rule-Based Expert System pada Sistem Informasi Penjualan dan Stok Barang Berbasis Web di Planet Cellular" (Universitas Gunadarma, 2026, grade A).
- **The portfolio documents the code that RUNS** (Leon's decision, Phase 6), verified in `github.com/Leon-Trueman/web-celullar-new` (main): the rule engine is `StockAnalysisService` (`app/Services/StockAnalysisService.php`). `AIStockMonitoringService` exists in the repo but nothing calls it; it is not shown on the web.
- Thesis flow (from the code): `TransactionController::store()` saves the sale in `DB::transaction()` (`lockForUpdate`, stock check, `stok` decrement) → `event(new TransactionCreated)` (also `ShouldBroadcast` on private channel `owner-dashboard`) → listener `RunAIAnalysis` (**not** `ShouldQueue`; runs in the request; `.env.example` has `QUEUE_CONNECTION=sync`) → `StockAnalysisService::analyze()` for each product in that transaction → saves `last_sold_at`, `total_sold`, `ai_status`, `ai_message` (`saveQuietly`) → `logAnalysis()` inserts `ai_logs` (`product_id`, `status_ai`, `recommendation`, `description`; there is NO `event_type` column) → if status ≠ normal: `AIAnalysisCompleted` → `SendOwnerNotification` notifies owners. Admin/owner AI pages call `analyzeAll()`.
- Facts (`buildContext()`): `stok`; `product_age_days` = `created_at` → now (0 if empty); `total_sold` = SUM(`transaction_details.qty`); `last_sold_at` = latest `transactions.tanggal`; `sales_last_30_days` = SUM(`qty`) with `tanggal >= now − 30 days`; `avg_daily_sales` = `sales_last_30_days / 30`; `days_until_out_of_stock` = `max(1, ceil(stok / avg_daily_sales))` (null without sales or stock). Constants: NEW_PRODUCT_DAYS 30, DEAD_STOCK_DAYS 60, SLOW_MOVING_DAYS 30, LOW_STOCK_THRESHOLD 10, LOW_STOCK_PREDICTION_DAYS 7, FAST_SELLING_MIN_SALES 20.
- 7 rules, `resolveStatus()` order, first match: 1 OUT_OF_STOCK (`stok <= 0`) → 2 NEW_PRODUCT (`product_age_days < 30 && total_sold === 0`) → 3 DEAD_STOCK (`total_sold === 0 && product_age_days > 60`) → 4 SLOW_MOVING (never sold, or last sale > 30 days ago) → 5 LOW_STOCK (`stok <= 10 || days_until_out_of_stock < 7`) → 6 FAST_SELLING (`sales_last_30_days >= 20`) → 7 NORMAL. Same as Table 3.1 of the manuscript. The validator enforces this order.

## UX & interaction spec
All visible text comes from `data/` in EN and ID. Do not copy third-party visuals.

### 1. Preloader (v3, done)
- "Halo · Hello" alternate, ≤ 1.2 s total, then the curtain rises and the hero letters rise in. Words from `copy.*.preloader.words`.
- Page content is ALWAYS rendered in the DOM behind the overlay (must not block LCP/SEO). The preloader is only an overlay.
- Shown once per session; skippable by click or any key. `prefers-reduced-motion: reduce` → not shown at all.

### 2. Menu (v3, replaces the Phase 3 slide-over drawer)
- Round magnetic menu button → full-screen navy menu (clip-path circle from the button, 250ms). Numbered giant links `01 Home … 08 Contact` (`copy.*.chapters`), `aria-current="location"` for the section in view.
- Contains: language buttons, "Download CV (PDF)" (`CV_Leon_Trueman_Tambunan.pdf`), status panel (availability from data + neverbux.com status from `/api/status`: `ONLINE` / `DEGRADED` / `UNKNOWN`, never an error, never fetched from the browser directly).
- Accessibility: `role="dialog"` + `aria-modal`, focus trap, Esc closes, focus returns to the button, `aria-expanded`, `aria-controls`, page scroll locked while open.

### 3. Stack index (v3, replaces the Architecture Server Rack visual; same logic in `lib/rack.js`)
- Every module has an honest source in data: a `projects` list (slugs of projects that really use it) and/or `trainings` (LEPKOM courses). `Midtrans Snap (QRIS)` → project `neverbux`. `Go-Lang` and `C# ASP.NET` come ONLY from training; never link them to a project.
- Only modules with a visible source are listed (a published project or a training).
- Selected names → projects that use ALL of them (intersection) + related training under a distinct label. No match → a clear empty message, never a fake project.
- Keyboard operable (buttons with `aria-pressed`), each name has an sr-only "Used in: …" description; Reset returns to the default `laravel` + `mysql`; state is not persisted.

### 4. GitHub contributions (Phase 3B; section 07 in v3)
- Contribution data for `Leon-Trueman` from the GitHub GraphQL API, fetched on the server with revalidate ≈ 6 h. Token in `GITHUB_TOKEN` (fine-grained, read-only). The token NEVER reaches the client.
- Toggle 2D grid ↔ 3D isometric SVG (opens in 2D). Colors from tokens (`--color-line` → `--color-graphic`). Cells appear as a wave once (motion OK).
- Fallback: if the API fails or the token is missing, show a link to the GitHub profile, never an error.

## Working rules
- Work phase by phase. When a phase is done: run `npm run build`, commit as `phase-N: <summary>`, then STOP and report. Do not start the next phase without Leon's instruction.
- Do not add dependencies outside the plan without explaining why.
- Accessibility: visible keyboard focus, WCAG AA contrast minimum, `alt` on images, semantic HTML.
- Live preview iframes: always click-to-load, `sandbox` attribute, `loading="lazy"`, and an "Open in new tab" button.

## Phase status
- [x] 0 — Preparation (tag `v1-legacy`, branch `revamp`, CLAUDE.md)
- [x] 1 — Foundation (Tailwind v4 + tokens, `next/font`, remove theme toggle/script)
- [x] 2 — Content model (must include, EN/ID: rack module data with `projects`/`trainings` sources, GitHub username, availability status, drawer labels, preloader log lines)
- [x] 3 — Page skeleton + Slide-Over Drawer + `app/api/status/route.js` + redirects (legacy pages removed)
- [x] 3B — Architecture Server Rack + GitHub Telemetry (Chapter 03) + top bar EN | ID toggle
- [x] 4 — Live Preview (NeverBux click-to-load iframe, frame-check route)
- [x] 5 — NeverBux case study (modal, Snap sequence diagram, deep link `#case-neverbux`; 5b: Back button, redirect to the modal, copy fixes)
- [x] 6 — Thesis technical doc (`#case-thesis`, verified against the thesis code) + slots #02–#04 as "In development" cards
- [ ] 7 — Creative Coding, separate repos. Interactive full-viewport (100vh) pieces with no form inputs: #02 Mission Menu (live); #03 Messi Tribute (live); #04 Signal Lab — Web Audio / shader (`published: false`, no modules yet; add real modules on both sides when publishing).
  - **Slot #03 = Messi Tribute (live, 2026-11):** unofficial interactive fan tribute (stats shown only when two independent sources agree, scroll animation, Three.js ball, illustrative Canvas shot map), https://lionel-messi-10-chi.vercel.app, repo `Leon-Trueman/messi-tribute` (Vite + React 18 + JavaScript + Tailwind 4, GSAP/ScrollTrigger, Lenis, Framer Motion, Three.js). Built on FerrelHD/leclerc-redline base code **with permission**; design and content fully replaced. Modules: `react`, `javascript`, `tailwind`, `vite`, `gsap`, `lenis`, `framer-motion`, `threejs`, `canvas`, `git-github` (both sides; category `motion` added). Its `vercel.json` sends CSP `frame-ancestors 'self' https://leon-trueman.vercel.app http://localhost:3000` → frame-check `true` for `site.url` (Vercel preview URLs of the portfolio are not in the list, so the iframe is refused there). Summary must keep the "base code from FerrelHD/leclerc-redline, with permission" credit and shows no trophy numbers.
  - Replaced: System Architecture Flow (planned slot #03, never published) was removed from the data for Messi Tribute.
  - **Slot #02 = Mission Menu (live, 2026-11):** game-menu style interactive portfolio (Missions, Skills, About, Comms), https://mission-menu.vercel.app, repo `Leon-Trueman/mission-menu` (Vite + React 18 + TypeScript + Tailwind 3, synthesized Web Audio sounds). Built on FerrelHD/Persona base code **with the owner's permission**; all third-party assets (art, video, audio, commercial fonts, names) removed and absent from git history; design, content, and audio fully replaced. No license set (base code by FerrelHD). Modules: `react`, `typescript`, `tailwind`, `web-audio`, `vite`, `git-github` (both sides). CSP `frame-ancestors` allows the portfolio origin; `/api/frame-check?slug=mission-menu` → embeddable. Summary must keep the "base code from FerrelHD/Persona, with permission" credit.
  - Archived: Ledger Stream (both the v1 double-entry feed, repo `Leon-Trueman/ledger-stream`, and the planned webhook/idempotency concept). Not shown on the web.
  - Replaced: Swiss Grid Poster Engine (7.1/7.1b) — repo `Leon-Trueman/swiss-grid-poster` and https://swiss-grid-poster-one.vercel.app stay online, but the slot was removed from the portfolio (slot #03 is now System Architecture Flow). Its modules `javascript` / `svg` / `vite` were removed from the rack (no source left); `vite` is back as a Mission Menu module.
- [x] Reskin "Leon, a poster series" (between 7 and 8): light palette, six posters, GSAP/ScrollTrigger + Lenis scroll motion, self-hosted Archivo + JetBrains Mono.
- [x] v3 "Type in motion" (branch `v3`): all visual components rebuilt, typographic motion, preloader "Halo · Hello", full-screen menu + curtain, project overlay, screenshots.
- [x] 8 — Motion (the preloader came with v3)
- [ ] 9 — QA & release
