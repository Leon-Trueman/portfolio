# CLAUDE.md

## Project
- Personal portfolio of **Leon Trueman Tambunan**, Web Developer (Laravel/PHP/MySQL), S1 Sistem Informasi graduate, Universitas Gunadarma 2026.
- Live: https://leon-trueman.vercel.app · Repo: `Leon-Trueman/portfolio` · Legacy snapshot: tag `v1-legacy`.
- Stack: Next.js 15 App Router, React 19, JavaScript (`.jsx`, no TypeScript, no `src/`), Tailwind CSS v4, GSAP 3 + ScrollTrigger and Lenis (reskin "poster series", pinned exact versions).
- Deploy: Vercel, auto-deploy from GitHub. Branch `revamp` gets a preview URL automatically.
- Commands: `npm run dev`, `npm run build`, `npm run start`.
- Path alias: `@/*` → repo root (`jsconfig.json`).
- CSS: `app/globals.css` only — palette + semantic `@theme` tokens, poster theme classes (`.theme-cream` / `-navy` / `-glacier` / `-orange`), `font-poster` + `px-safe` utilities, Lenis CSS, scroll-motion hooks (`data-reveal`, `data-mask`, `data-wave`, `.poster-inner`). No CSS smooth scrolling (Lenis does it; keyboard/anchor jumps stay instant). No legacy CSS, no `tailwind.config.js`.
- Components:
  - `components/layout/`: `Container` (max 1536px), `Grid`, `GridOverlay` (dev only, press G), `Poster` (one numbered full-width poster: `theme`, `specs`, giant title from `t.chapters`, focusable for drawer navigation; `PosterHead` for posters that draw their own frame). The outer `<section>` is never transformed; motion moves `.poster-inner` only.
  - `components/home/`: `HeroPoster` (01), `WorkPoster` (02), `StackPoster` (03), `TimelinePoster` (04), `GitHubPoster` (05), `ContactPoster` (06).
  - `components/motion/`: `gsap.js` (registers ScrollTrigger, `MOTION_OK`), `SmoothScroll` (Lenis on the GSAP ticker, only without reduced motion), `PosterStack` (stacking blocks, ≥ 768px, rendered last in `app/page.jsx`).
  - `lib/scroll.js`: Lenis registry, `lockScroll`/`unlockScroll` (drawer + dialogs), `scrollToY`, `scrollToElement`, `scrollToSlot` (WorkPoster registers the pinned-track mapping).
  - `components/ui/`: `SpecLabels` (corner spec boxes; navy boxes on cream/glacier/orange, cream boxes on navy), `LocalClock` (live HH:MM:SS in `site.timeZone`, placeholder on the server).
  - `components/nav/`: `TopBar` (`data-topbar`; skip link, name, availability dot, EN | ID, menu button), `Drawer` (slide-over, focus trap), `StatusPanel` (calls `/api/status`), `useActiveChapter` (IntersectionObserver).
  - `components/ui/`: `styles.js` (shared class strings: `btn`, `chip`, `monoLabel`; never placed directly on orange), `CvModal`, `CopyButton` (`className` prop), `StatusDot` (square, `graphic` tone = orange).
  - `LangProvider` (`useLang()` → `{ lang, t: copy[lang], setLang }`), `LangSelect`, `Footer`, `Icons`.
  - `components/stack/`: `ServerRack` (default `laravel` + `mysql`; intersection of published projects; related training; `aria-pressed`, `aria-live`), `GitHubTelemetry` (stats, 2D grid / 3D isometric SVG toggle, fallback card when data is `null`).
    - Decided (Phase 4): **Reset returns the rack to the default `laravel` + `mysql`** (never empty; disabled while already default). **GitHubTelemetry opens in 2D by default**; the 3D button stays.
  - `components/home/LivePreview.jsx` (Phase 4): click-to-load iframe in slot `#neverbux`. Phases idle → checking (`/api/frame-check`) → loading → ready | error (10 s timeout) | blocked (frame-check `false`). `sandbox="allow-scripts allow-same-origin"` only (no forms/popups/top-navigation, so no checkout or payment from inside the portfolio), `loading="lazy"`, `referrerPolicy="no-referrer"`. Desktop/Mobile toggle (`aria-pressed`; desktop 16:10 full width, mobile 390×700 centered; below 640px always mobile via CSS (no post-hydration shift) and the toggle is hidden). "Open in new tab" always visible. `livePreview.enabled: false` → small card with "Open site" only (no iframe, no frame-check).
    - Decided (Phase 5): **no overlay over the iframe** (visitors can scroll and follow plain links inside; forms/popups stay blocked by the sandbox). A small muted note under the load button says the site may set its own cookies (`copy.*.preview.cookieNote`).
  - `components/home/CaseStudyModal.jsx` (Phase 5): "Read case study" button + native `<dialog>` (`role="dialog"`, `aria-modal`, `aria-labelledby`, Tab focus trap, Esc/backdrop close, focus back to the trigger, body scroll locked, scroll position restored on close). Sections: Context, Problem, My part (reuses `project.myPart`), Stack (module chips), Payment flow (`SnapSequence`), Security, Status, "Open neverbux.com". Desktop panel max 900px; full screen below `sm`.
  - `components/home/SnapSequence.jsx` (Phase 5): hand-made SVG sequence diagram from `caseStudy.lifelines` + `caseStudy.flow` (3 lifelines, 7 steps; `reply: true` = dashed, `accent: true` = webhook in accent). Colors via `currentColor`/token classes only. `role="img"` + `<title>`/`<desc>` per language, visible `<ol>` of the steps; hover/focus on a step highlights its arrow (200ms). Scrolls horizontally inside its own box on small screens (`min-width: 640px`).
  - `components/home/useHashDialog.js` + `components/ui/DocDialog.jsx` (Phase 6): shared hash-modal behaviour (pushState/back, deep link → replaceState, popstate/hashchange, focus trap, scroll lock + restore, focus back to trigger) and dialog shell. Used by `CaseStudyModal` and `ThesisDocModal`. `SnapSequence` takes optional `title` / `desc` / `stepsLabel` props (default: the NeverBux case-study copy).
  - `components/home/ThesisDocModal.jsx` (Phase 6): slot #05 "Read technical doc" → `#case-thesis`. Sections: Problem, Architecture flow (`SnapSequence` with `thesis.architecture`, 4 lifelines, 8 steps), Rules first match (table with `<caption>` + `th scope`), Input facts & formulas (table) + class constants, Stack + one testing line. Copy: `copy.*.thesisDoc`.
  - `WorkPoster` (reskin): a cover panel ("Projects →") + one panel per **published** slot in slot order (unpublished slots are not shown; they appear once `published: true`). Panel = outlined number + giant title, spec boxes (ROLE / STATUS / YEAR / STACK), cream card (summary, module chips, buttons Live / Case study or Technical doc / Code), and `LivePreview` (`fit`) or, for the thesis, the 7-rule order. Horizontal pinned scroll only with `(prefers-reduced-motion: no-preference) and (min-width: 1024px) and (min-height: 680px)`; otherwise panels stack. The pin uses its own `pinSpacer` (already its parent) so GSAP never moves it in the DOM (an open `<dialog>` would leave the top layer). In the pinned track a slot sits at `st.start + panel.offsetLeft`: in-page links / hashes to a slot, `scrollToSlot`, and keyboard focus inside an off-screen panel all scroll there. `copy.*.preview.cookieNote` is a `{host}` template.
  - `ServerRack` offers only modules with a visible source (a published project or a training); modules used only by unpublished slots appear automatically when the slot is published.
- `html { scrollbar-gutter: stable }` keeps the layout from shifting when the drawer/modals lock body scroll. Dialogs and the drawer carry `data-lenis-prevent`.
- Fonts are self-hosted: `app/fonts/archivo-latin-variable.woff2` (wght 100–900, wdth 62–125) and `jetbrains-mono-latin-variable.woff2` via `next/font/local` (OFL licenses next to them). Latin subset only.
- `site.heroPhoto`: `null` (typography only) or `{ src: "/photos/leon-hero.png", width, height, alt: { en, id } }` → shown in the hero with parallax; check:content fails if the file is missing. Folder `public/photos/` is ready.
- `app/api/frame-check/route.js`: `GET ?slug=<slug>` → `{ embeddable: true | false | null, reason }`. Whitelist: only `livePreview.url` of an enabled project (unknown slug or free URL → 404). 5 s timeout, upstream fetch cached 1 h (`s-maxage=3600`). `false` when X-Frame-Options is DENY/SAMEORIGIN/ALLOW-FROM or CSP `frame-ancestors` allows neither `*` nor the portfolio origin (`site.url`); `null` on error/timeout. Parsing lives in `lib/frame-policy.js` (pure).
  - Top bar has an `EN | ID` toggle (`aria-pressed`, labels `copy.*.nav.langCodes`); the drawer keeps `LangSelect`.
- **`GITHUB_TOKEN` (env):** fine-grained, read-only, in `.env.local` (git-ignored via `.env*.local` / `.env`) and in Vercel env vars. Read ONLY in `lib/github.js` (server), called from `app/page.jsx` with `next: { revalidate: 21600 }` (page is ISR, 6 h). Never `NEXT_PUBLIC_`, never logged, never passed to the client — only the computed summary (`total`, `longestStreak`, `currentStreak`, `mostActiveWeekday`, `weekdayTotals`, `maxDay`, `weeks`) is. Missing token / API error → `null` → fallback card. Leak check: `grep` `.next/static` for `GITHUB_TOKEN` and `github_pat_` must be empty.
- `site.availableFrom`: ISO month or `null` (= "Immediately" / "Segera").
- `app/api/status/route.js`: server-side check of `site.statusTargets` (5 s timeout, `revalidate = 300`). Response `{ targets: [{ id, state, httpStatus, latencyMs, checkedAt }] }`; state `online` (2xx/3xx < 3000 ms) / `degraded` (slow or 4xx/5xx) / `unknown` (error/timeout). Never throws.
- Dev-only test page: `/_dev/grid` lives in `app/%5Fdev/grid/` (folders starting with `_` are private in Next.js; `%5F` = `_`). Returns 404 in production.
- `package.json` has `"type": "module"` (so Node scripts can import `data/`). `overrides.postcss` pins Next's bundled postcss to the patched version.

## Content model (Phase 2)
- Import from `@/data` (`data/index.js`): `site`, `copy` (`copy.en` / `copy.id`), `projects`, `thesis`, `modules`, `trainings`, `education`, `languages`, `defaultLang`.
  - `site.js`: untranslated facts (contact, links, `githubUsername`, `cvFile`, `cvPreview`, `availability` (+ `short` label), `statusTargets`, hero: `posterName`, `city`, `timeZone`, `utcOffset`, `heroPhoto`).
  - `copy/en.js` + `copy/id.js`: all UI labels; keys must be identical.
  - `projects.js`: Work slots 1–5 (`kind`, `published`, `status` code, ISO `period`, `liveUrl`, `livePreview: { enabled, url }` (url must be https when enabled; doc slots have none), `modules`, NeverBux `caseStudy.paymentFlow`).
  - `thesis.js`: thesis tech doc (problem, architecture lifelines/flow, facts + formulas, class constants, 7 rules, internal design notes, data model). Follows the code (StockAnalysisService).
  - `modules.js`: 20 rack modules (categories incl. `tooling`) with honest `projects` / `trainings` sources (kept in sync with `projects[].modules`).
  - `trainings.js`, `education.js`.
- Shape rules: translated field = `{ en, id }` read with `tr(field, lang)`; no functions in data (templates like `"{n} courses"` + `format()`); dates are ISO, shown with `formatMonth()` / `formatPeriod()`; status is a fixed code (`live` / `thesis` / `planned`) with labels in `copy.*.work.status`. Helpers in `lib/i18n.js`.
- Validation: `npm run check:content` (`scripts/check-content.mjs`) runs automatically as `prebuild` and fails the build on: empty `en`/`id`, en/id copy key mismatch, duplicate slot/slug, live-case slot without a complete bilingual `caseStudy` (context, problem, status, security, lifelines, flow with label + detail and valid lifeline refs), `livePreview.url` not https when enabled, published live slot without an https `liveUrl`, published slot with status `planned`, `repoUrl` not https, unknown or one-sided module ↔ project/training references, "Duitku" anywhere in `data/`, thesis rules ≠ 7 or not in StockAnalysisService order (or missing condition/recommendation/message), thesis tech doc incomplete (problem, facts, architecture lifelines/flow), functions in data, non-ISO dates.

## Locked design decisions
- **Concept: "Leon, a poster series"** (replaces the Phase 1 "Dark only" telemetry theme). Light page, every section is a full-width numbered poster (01–06) on a solid color block, with small spec boxes in a corner (ROLE / STACK / STATUS / YEAR …, values from data), a giant title, sharp corners and thin/solid lines. No soft shadows, no large radii, no purple gradients, no glassmorphism.
- Palette (hex ONLY in `app/globals.css`): Midnight Navy `#0B2639` (text, dark blocks) · Blaze Orange `#F24E24` (accent, giant type, big blocks) · Glacier Blue `#AACFDF` (secondary blocks) · Vintage Cream `#F0EEDF` (main background) · dark orange `#B83A12` (`ember`: small text/links in orange on cream, 4.9:1). Components use semantic tokens (`bg`, `surface`, `text`, `muted`, `line`, `line-strong`, `accent`, `graphic`, `focus` …) switched by `.theme-*` classes.
- Contrast rules: Blaze Orange on cream/navy only for text ≥ 24px bold or graphics. **Navy on orange is 4.4:1** → directly on an orange poster only giant/≥ 24px bold type and graphics; small text, buttons and chips sit on a cream or navy panel. Muted text: navy 76% on cream (≈ 6:1), glacier on navy (9.4:1), navy 82% on glacier (≈ 5.8:1).
- Fonts: Archivo (display: weight 850, `font-stretch` 112%, tracking −0.055em, uppercase via `font-poster`; body: Archivo 400) + JetBrains Mono (labels, numbers, `tabular-nums`). Self-hosted.
- All colors, spacing, and fonts MUST go through Tailwind design tokens (`@theme`). No hardcoded hex in components (exception: `viewport.themeColor` in `app/layout.jsx`, which cannot read CSS variables).
- Motion: GSAP + ScrollTrigger + Lenis are allowed, **all off with `prefers-reduced-motion: reduce`** (no Lenis, no pin, no stacking, no reveals; content fully visible). Scroll motion only where it earns its place: hero name shrinks/slides; projects pinned horizontal track; timeline line draws + items reveal once; GitHub cells appear as a wave once; contact email mask reveal once; poster blocks stack up between sections (≥ 768px). Paragraph text and the footer never move. Reveals ≤ 700ms. UI feedback motion (2D/3D toggle, drawer, modal, rack module slot-in) stays **≤ 250ms**. The System Boot Preloader (Phase 8) is still planned.

## Language
- EN/ID are both REQUIRED. All user-visible text comes from `data/` via `useLang()`. No hardcoded copy in components.
- Every new piece of content is written in `en` and `id` at the same time.

## Page structure (6 posters)
- 01 Hero (navy) `#intro` — giant "LEON / TRUEMAN" (h1 with the full name for screen readers), headline, Depok + live GMT+7 clock, Available · Immediately (from data), CTAs, optional photo slot.
- 02 Projects (orange) `#work` — cover + panels: Slot #01 NeverBux (live preview + case study `#case-neverbux`), #02 Mission Menu, #03 Messi Tribute (live preview + code), #05 thesis (official title, "Thesis · Grade A · 2026", one sentence, rule order, "Read technical doc" → `#case-thesis`). #04 Signal Lab is unpublished and not shown.
- 03 Stack (cream) `#stack` — Architecture Server Rack.
- 04 Timeline (glacier) `#timeline` — NeverBux freelance period, Universitas Gunadarma (GPA, thesis grade, graduation date), LEPKOM courses; newest first, only data that exists.
- 05 GitHub (navy) `#github` — telemetry (fallback card without token).
- 06 Contact (orange) `#contact` — giant email (mailto) + copy, GitHub, LinkedIn, Download CV, View CV. (The Phase 3 mailto/WhatsApp form and phone row were removed in the reskin.)

## Routing (implemented in Phase 3)
- `/` = single page with posters 01–06, anchors `#intro`, `#work`, `#stack`, `#timeline`, `#github`, `#contact`. Slots have their slug as id (`#neverbux`, `#mission-menu`, `#messi-tribute`, `#planet-cellular`); in the pinned horizontal track they are reached through `scrollToSlot` (see `WorkPoster`).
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
- [ ] Reskin: `/about` still redirects to `/#stack`; education now lives in `#timeline`. Switch if Leon wants.
- [ ] Reskin: contact form (mailto/WhatsApp) and phone/WhatsApp row were dropped to match the poster spec (email, copy, GitHub, LinkedIn, CV). Restore WhatsApp if Leon wants it.
- [ ] Reskin: Signal Lab (slot #04, unpublished) is hidden instead of an "In development" panel.
- [ ] Reskin: hero photo `public/photos/leon-hero.png` not supplied yet (`site.heroPhoto: null`).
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
Adapt only the interaction patterns to the poster-series theme. Do not copy the reference visuals (no LEGO/toy style). All visible text comes from `data/` in EN and ID.

### 1. System Boot Preloader (Phase 8)
- Short telemetry boot sequence: mono log lines appearing one after another (e.g. `init kernel... ok`, `mount /work... ok`), total < 1.2 s, then reveals the Hero.
- Page content is ALWAYS rendered in the DOM behind the overlay (must not block LCP/SEO). The preloader is only an overlay.
- Shown once per session (`sessionStorage`); skippable by click, any key, or Esc.
- `prefers-reduced-motion: reduce` → preloader is not shown at all.
- Log lines come from data (EN/ID).

### 2. Slide-Over Navigation Drawer (Phase 3)
- Drawer slides in from the right; numbered items `01 // INTRO`, `02 // WORK`, `03 // STACK`, `04 // CONTACT` (labels from data EN/ID), linking to the chapter anchors.
- Contains: download button for `CV_Leon_Trueman_Tambunan.pdf`, language selector, and a status panel:
  - Availability status from data (e.g. "Available for work" / "Terbuka untuk bekerja").
  - neverbux.com status: checked on the server by a Next.js route handler (`app/api/status/route.js`), cached 5–10 min, shown as `ONLINE` / `DEGRADED` / `UNKNOWN`. Never fetch from the browser (CORS). If the check fails, show `UNKNOWN`, never an error.
- Accessibility: focus trap, Esc closes, focus returns to the trigger button, `aria-expanded`, `aria-controls`, body scroll locked while open.

### 3. Interactive "Architecture Server Rack" — poster 03 (Phase 3B; reskin: modules look like plug-in parts with connector pins, installed units slide into a navy chassis with rails, ≤ 220ms)
- Replaces the static skills list. Skill modules can be clicked to be installed (equipped) into the rack, shown as telemetry-style rack slots.
- Modules: `Laravel`, `MySQL`, `Midtrans Snap (QRIS)`, `Roblox API`, `Alpine.js`, `UML / Rule-Based System`, `Go-Lang`, `C# ASP.NET` (more can be added from data).
- Every module has an honest source in data: a `projects` list (slugs of projects that really use it) and/or `trainings` (LEPKOM courses). `Midtrans Snap (QRIS)` → project `neverbux`. `Go-Lang` and `C# ASP.NET` currently come ONLY from training; never link them to a project.
- When modules are equipped, the result panel shows projects that use ALL equipped modules (intersection), plus related training under a distinct label. If no project matches, show a clear empty message, never a fake project.
- Keyboard operable (buttons with `aria-pressed`), has a reset button; state is not persisted.

### 4. GitHub Telemetry with 2D / 3D Isometric toggle (Phase 3B; poster 05 since the reskin)
- Contribution data for `Leon-Trueman` from the GitHub GraphQL API (`contributionsCollection.contributionCalendar`), fetched on the server at build time with revalidate ≈ 6 h. Token in Vercel env var `GITHUB_TOKEN` (fine-grained, read-only). The token NEVER reaches the client.
- Toggle 2D Grid ↔ 3D Isometric Elevation (SVG or CSS 3D; no Three.js). Bar height = contributions per day. Colors from tokens (`--color-line` → `--color-graphic`, i.e. Blaze Orange on the navy poster). Cells appear as a wave the first time the chart scrolls into view (motion OK only), then stay still.
- Summary stats: total contributions over 12 months, longest streak, most active day.
- Fallback: if the API fails or the token is missing, show a link to the GitHub profile, never an error.
- `prefers-reduced-motion` → 2D/3D switch without animation.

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
- [ ] 8 — Motion: only the System Boot Preloader is left (scroll motion came with the reskin)
- [ ] 9 — QA & release
