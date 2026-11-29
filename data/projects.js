// Chapter 02 Work slots. `kind`: "live-case" (live preview + case study modal), "live" (live preview),
// "doc" (documentation page, no live preview). Entries with `published: false` are not shown (v3); they appear once published.
// Live slots (kind "live" / "live-case") form the horizontal work track; the "doc" slot is the thesis section.
// `status` is a fixed code ("live" | "thesis" | "planned"); its label comes from copy (`work.status`).

export const projects = [
  {
    slot: 1,
    slug: "neverbux",
    kind: "live-case",
    published: true,
    status: "live",
    period: { start: "2026-09", end: null },
    liveUrl: "https://neverbux.com",
    // Click-to-load iframe (Phase 4). Client permission to embed: not confirmed yet (see CLAUDE.md).
    livePreview: { enabled: true, url: "https://neverbux.com" },
    modules: ["laravel", "php", "blade", "alpinejs", "mysql", "midtrans-snap", "roblox-api", "git-github", "rest-webhooks", "prd"],
    title: { en: "NeverBux", id: "NeverBux" },
    // One sentence for the horizontal work panel (the full summary is in the project overlay).
    oneLiner: {
      en: "A Robux top-up store for a client with automatic QRIS payments, verified webhooks and a role-based admin panel.",
      id: "Toko top-up Robux untuk klien dengan pembayaran QRIS otomatis, webhook terverifikasi, dan panel admin berbasis peran.",
    },
    // Screenshots in public/projects/ (Playwright, 1440×900 and 390×844), each as .avif + .webp.
    shots: { desktop: "/projects/neverbux-1440x900", mobile: "/projects/neverbux-390x844" },
    summary: {
      en: "Robux top-up website built for a client, from requirements to hosting.",
      id: "Website top-up Robux untuk klien, dari analisis kebutuhan sampai hosting.",
    },
    role: { en: "Freelance full-stack developer", id: "Freelance full-stack developer" },
    overview: {
      en: "A mobile-first store where a customer types their Roblox username, confirms the account, picks an amount, and pays with dynamic QRIS. Payment is confirmed automatically, so the order moves on without anyone checking a bank app.",
      id: "Toko berbasis mobile tempat pelanggan memasukkan username Roblox, mengonfirmasi akunnya, memilih nominal, lalu membayar dengan QRIS dinamis. Pembayaran terkonfirmasi otomatis, jadi pesanan langsung diproses tanpa perlu cek mutasi bank.",
    },
    features: {
      en: [
        "Roblox account lookup with avatar, display name, and user ID, confirmed before checkout",
        "Server-side pricing with a 0.9% platform fee and time-limited referral and promo codes",
        "QRIS payment through the Midtrans payment gateway (Snap API), with a countdown before the code expires",
        "Payment notifications (webhooks) with signature verification and idempotent processing, so a payment is never counted twice",
        "Order tracking with an order number plus email or WhatsApp",
        "Role-based admin panel for Owner and Admin: products, order claiming, status history, admin accounts, and a revenue dashboard",
        "Terms, privacy, and refund pages",
      ],
      id: [
        "Pencarian akun Roblox (avatar, display name, User ID) dan konfirmasi sebelum checkout",
        "Harga dan biaya platform 0,9% dihitung di server, plus kode referral dan promo dengan masa berlaku",
        "Pembayaran QRIS melalui Midtrans (Snap API), dengan hitung mundur sebelum kode kedaluwarsa",
        "Notifikasi pembayaran (webhook) dengan verifikasi signature dan proses idempoten, sehingga satu pembayaran tidak tercatat dua kali",
        "Lacak pesanan dengan nomor order ditambah email atau WhatsApp",
        "Panel admin berbasis peran (Owner dan Admin): produk, klaim order, riwayat status, akun admin, dan dashboard pendapatan",
        "Halaman syarat & ketentuan, privasi, dan refund",
      ],
    },
    myPart: {
      en: [
        "Wrote the product requirements (PRD)",
        "Designed the database and the order status flow",
        "Integrated the Roblox API and the payment gateway",
        "Built the light-theme UI to match the client's brand",
        "Set up hosting and the domain",
      ],
      id: [
        "Menyusun dokumen kebutuhan produk (PRD)",
        "Merancang database dan alur status pesanan",
        "Mengintegrasikan API Roblox dan payment gateway",
        "Membangun UI light-theme sesuai brand klien",
        "Menyiapkan hosting dan domain",
      ],
    },
    stack: ["Laravel", "Blade", "Alpine.js", "MySQL", "Midtrans Snap (QRIS)", "Roblox Public API"],
    // Case study modal (Phase 5). myPart is reused from the project above, not repeated here.
    caseStudy: {
      context: {
        en: "Freelance project since September 2026 for a client: a website for topping up and buying Robux.",
        id: "Proyek freelance sejak September 2026 untuk klien: website top-up dan jual Robux.",
      },
      problem: {
        en: "The store needed automatic QRIS payments that are secure, and order statuses that are always accurate.",
        id: "Toko ini butuh pembayaran QRIS otomatis yang aman dan status order yang selalu akurat.",
      },
      status: {
        en: "Midtrans Production Approved & Live",
        id: "Midtrans Production sudah disetujui & aktif",
      },
      security: {
        en: [
          "The Midtrans Server Key stays on the server only; it is never sent to the browser.",
          "Every notification is checked: signature_key = SHA512(order_id + status_code + gross_amount + ServerKey).",
          "transaction_status (settlement / pending / expire / cancel / deny) is handled idempotently, so a repeated notification never processes an order twice.",
          "An order status only changes from a verified notification, never from a browser redirect.",
        ],
        id: [
          "Server Key Midtrans hanya ada di server dan tidak pernah dikirim ke browser.",
          "Setiap notifikasi dicek: signature_key = SHA512(order_id + status_code + gross_amount + ServerKey).",
          "transaction_status (settlement / pending / expire / cancel / deny) ditangani secara idempoten, sehingga notifikasi berulang tidak memproses order dua kali.",
          "Status order hanya berubah dari notifikasi yang terverifikasi, bukan dari redirect browser.",
        ],
      },
      // Sequence diagram: 3 lifelines, 7 steps (source: "NeverBux payment flow" in CLAUDE.md).
      lifelines: [
        { id: "browser", label: { en: "Browser", id: "Browser" } },
        { id: "server", label: { en: "Laravel Server", id: "Server Laravel" } },
        { id: "midtrans", label: { en: "Midtrans", id: "Midtrans" } },
      ],
      flow: [
        {
          step: 1, from: "browser", to: "server",
          label: { en: "Checkout / create order", id: "Checkout / buat order" },
          detail: { en: "The customer checks out and the Laravel server creates the order.", id: "Pelanggan checkout dan server Laravel membuat order." },
        },
        {
          step: 2, from: "server", to: "midtrans",
          label: { en: "Create transaction (Snap API)", id: "Buat transaksi (Snap API)" },
          detail: { en: "The server creates the transaction through the Midtrans Snap API.", id: "Server membuat transaksi lewat Midtrans Snap API." },
        },
        {
          step: 3, from: "midtrans", to: "server", reply: true,
          label: { en: "snap_token", id: "snap_token" },
          detail: { en: "Midtrans returns a snap_token.", id: "Midtrans mengembalikan snap_token." },
        },
        {
          step: 4, from: "server", to: "browser", reply: true,
          label: { en: "snap_token", id: "snap_token" },
          detail: { en: "The server passes the snap_token to the browser.", id: "Server meneruskan snap_token ke browser." },
        },
        {
          step: 5, from: "browser", to: "midtrans",
          label: { en: "snap.pay(token) · pay with QRIS", id: "snap.pay(token) · bayar QRIS" },
          detail: { en: "The browser opens the Snap popup with snap.pay(token) and the customer pays with QRIS.", id: "Browser membuka popup Snap dengan snap.pay(token) dan pelanggan membayar dengan QRIS." },
        },
        {
          step: 6, from: "midtrans", to: "server", accent: true,
          label: { en: "HTTP Notification (webhook)", id: "HTTP Notification (webhook)" },
          detail: { en: "Midtrans sends an HTTP Notification (webhook) to the server's notification URL.", id: "Midtrans mengirim HTTP Notification (webhook) ke notification URL server." },
        },
        {
          step: 7, from: "server", to: "server",
          label: { en: "Verify signature_key · idempotent update", id: "Verifikasi signature_key · update idempoten" },
          detail: { en: "The server verifies signature_key, then updates the order status idempotently.", id: "Server memverifikasi signature_key, lalu memperbarui status order secara idempoten." },
        },
      ],
    },
  },
  {
    slot: 2,
    slug: "mission-menu",
    kind: "live",
    published: true,
    status: "live",
    period: { start: "2026-11", end: null },
    liveUrl: "https://mission-menu.vercel.app",
    repoUrl: "https://github.com/Leon-Trueman/mission-menu",
    // Embeddable: the app sends CSP frame-ancestors for the portfolio origin (vercel.json in its repo).
    livePreview: { enabled: true, url: "https://mission-menu.vercel.app" },
    // Only what the mission-menu repo really uses (package.json + Web Audio in src/lib/sfx.ts).
    modules: ["react", "typescript", "tailwind", "web-audio", "vite", "git-github"],
    title: { en: "Mission Menu", id: "Mission Menu" },
    oneLiner: {
      en: "A portfolio you browse like a video game menu, with keyboard controls and synthesized sound.",
      id: "Portfolio yang dijelajahi seperti menu video game, dengan kontrol keyboard dan suara hasil sintesis.",
    },
    shots: { desktop: "/projects/mission-menu-1440x900", mobile: "/projects/mission-menu-390x844" },
    role: { en: "Creative coding, personal project", id: "Creative coding, proyek pribadi" },
    summary: {
      en: "Interactive portfolio styled like a video game menu (Missions, Skills, About, Comms) with keyboard controls, slash-wipe transitions, and synthesized UI sounds. Built on FerrelHD/Persona's base code with permission; the design, content, and audio were fully replaced.",
      id: "Portfolio interaktif bergaya menu video game (Missions, Skills, About, Comms) dengan kontrol keyboard, transisi slash wipe, dan suara UI hasil sintesis. Dibangun dari base code FerrelHD/Persona dengan izin; desain, konten, dan audio diganti total.",
    },
  },
  {
    slot: 3,
    slug: "messi-tribute",
    kind: "live",
    published: true,
    status: "live",
    period: { start: "2026-11", end: null },
    liveUrl: "https://lionel-messi-10-chi.vercel.app",
    repoUrl: "https://github.com/Leon-Trueman/messi-tribute",
    // The app sends CSP frame-ancestors for the portfolio origin (vercel.json in its repo).
    livePreview: { enabled: true, url: "https://lionel-messi-10-chi.vercel.app" },
    // Only what the messi-tribute repo really uses: package.json dependencies + Canvas 2D shot map (src/components/ShotMap.jsx).
    modules: ["react", "javascript", "tailwind", "vite", "gsap", "lenis", "framer-motion", "threejs", "canvas", "git-github"],
    title: { en: "Messi Tribute", id: "Messi Tribute" },
    oneLiner: {
      en: "An unofficial fan tribute to Lionel Messi, driven by scroll animation and a Three.js ball.",
      id: "Fan tribute tidak resmi untuk Lionel Messi, digerakkan animasi scroll dan bola Three.js.",
    },
    shots: { desktop: "/projects/messi-tribute-1440x900", mobile: "/projects/messi-tribute-390x844" },
    role: { en: "Creative coding, personal project", id: "Creative coding, proyek pribadi" },
    summary: {
      en: "Unofficial, interactive fan tribute to Lionel Messi: statistics are shown only when two independent sources agree, with scroll-driven animation, a Three.js 3D ball, and an illustrative shot map you can try. Built on FerrelHD/leclerc-redline's base code with permission; the design and content were fully replaced.",
      id: "Fan tribute interaktif (tidak resmi) untuk Lionel Messi: statistik hanya ditampilkan bila dua sumber independen sepakat, dengan animasi berbasis scroll, bola 3D Three.js, dan shot map ilustratif yang bisa dicoba. Dibangun dari base code FerrelHD/leclerc-redline dengan izin; desain dan konten diganti total.",
    },
  },
  {
    slot: 4,
    slug: "signal-lab",
    kind: "live",
    // In development: shown as an "In development" card (no preview, no links, no feature claims).
    // To publish: set liveUrl + livePreview.url (https), published: true, status: "live",
    // livePreview.enabled: true, and add the real modules (both sides, see modules.js).
    published: false,
    status: "planned",
    period: null,
    liveUrl: null,
    repoUrl: null,
    livePreview: { enabled: false, url: null },
    modules: [],
    title: { en: "Signal Lab", id: "Signal Lab" },
    summary: {
      en: "Experiments with Web Audio and shaders.",
      id: "Eksperimen dengan Web Audio dan shader.",
    },
  },
  {
    slot: 5,
    slug: "planet-cellular",
    kind: "doc",
    published: true,
    status: "thesis",
    period: { start: "2026", end: "2026" },
    liveUrl: null,
    modules: ["laravel", "php", "blade", "mysql", "uml-rbes", "sdlc-waterfall", "blackbox-uat"],
    title: { en: "Planet Cellular sales & stock system", id: "Sistem penjualan & stok Planet Cellular" },
    summary: {
      en: "A Laravel sales and stock system for a phone store where, after every sale, a rule-based expert system gives each sold product a stock status and a recommendation for the owner.",
      id: "Sistem penjualan dan stok berbasis Laravel untuk toko ponsel; setelah setiap penjualan, rule-based expert system memberi setiap produk yang terjual status stok dan rekomendasi untuk pemilik.",
    },
    role: { en: "Thesis, Universitas Gunadarma (Grade A)", id: "Skripsi, Universitas Gunadarma (nilai A)" },
  },
];
