// Chapter 02 Work slots. `kind`: "live-case" (live preview + case study modal), "live" (live preview),
// "doc" (documentation page, no live preview). Entries with `published: false` are hidden in production.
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
    caseStudy: {
      actors: [
        { id: "customer", label: { en: "Customer", id: "Pelanggan" } },
        { id: "browser", label: { en: "Browser (Snap popup)", id: "Browser (popup Snap)" } },
        { id: "server", label: { en: "NeverBux Server (Laravel)", id: "Server NeverBux (Laravel)" } },
        { id: "midtrans", label: { en: "Midtrans", id: "Midtrans" } },
        { id: "database", label: { en: "Database", id: "Database" } },
      ],
      // Source of truth: "NeverBux payment flow" in CLAUDE.md.
      paymentFlow: [
        {
          step: 1,
          actor: "server",
          target: "midtrans",
          label: {
            en: "Checkout: the server creates the transaction via Snap API and receives a snap_token.",
            id: "Checkout: server membuat transaksi lewat Snap API dan menerima snap_token.",
          },
        },
        {
          step: 2,
          actor: "customer",
          target: "browser",
          label: {
            en: "The browser opens the Snap popup (snap.pay(token)) and the customer pays with QRIS.",
            id: "Browser membuka popup Snap (snap.pay(token)) dan pelanggan membayar dengan QRIS.",
          },
        },
        {
          step: 3,
          actor: "midtrans",
          target: "server",
          label: {
            en: "Midtrans sends an HTTP Notification (webhook) to the server's notification URL.",
            id: "Midtrans mengirim HTTP Notification (webhook) ke notification URL server.",
          },
        },
        {
          step: 4,
          actor: "server",
          target: "server",
          label: {
            en: "The server verifies signature_key = SHA512(order_id + status_code + gross_amount + ServerKey) and rejects the request on mismatch.",
            id: "Server memverifikasi signature_key = SHA512(order_id + status_code + gross_amount + ServerKey) dan menolak request jika tidak cocok.",
          },
        },
        {
          step: 5,
          actor: "server",
          target: "database",
          label: {
            en: "The server reads transaction_status (settlement / pending / expire / cancel / deny) and updates the order idempotently, so a duplicate notification never processes it twice.",
            id: "Server membaca transaction_status (settlement / pending / expire / cancel / deny) dan memperbarui pesanan secara idempoten, sehingga notifikasi duplikat tidak memprosesnya dua kali.",
          },
        },
      ],
    },
  },
  {
    slot: 2,
    slug: "ledger-stream",
    kind: "live",
    published: false,
    status: "planned",
    period: null,
    liveUrl: null,
    livePreview: { enabled: false, url: null },
    modules: [],
    title: { en: "Ledger Stream", id: "Ledger Stream" },
    summary: {
      en: "A creative coding piece that renders a live stream of ledger entries as a telemetry feed.",
      id: "Karya creative coding yang menampilkan aliran entri ledger secara langsung sebagai feed telemetry.",
    },
  },
  {
    slot: 3,
    slug: "swiss-grid-poster",
    kind: "live",
    published: false,
    status: "planned",
    period: null,
    liveUrl: null,
    livePreview: { enabled: false, url: null },
    modules: [],
    title: { en: "Swiss Grid Poster Engine", id: "Swiss Grid Poster Engine" },
    summary: {
      en: "A generator for Swiss-style typographic posters built on a strict grid.",
      id: "Generator poster tipografi bergaya Swiss yang dibangun di atas grid yang ketat.",
    },
  },
  {
    slot: 4,
    slug: "signal-lab",
    kind: "live",
    published: false,
    status: "planned",
    period: null,
    liveUrl: null,
    livePreview: { enabled: false, url: null },
    modules: [],
    title: { en: "Signal Lab", id: "Signal Lab" },
    summary: {
      en: "An interactive lab for drawing and exploring signals in the browser.",
      id: "Lab interaktif untuk menggambar dan menjelajahi sinyal di browser.",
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
      en: "Thesis project: a Laravel system that replaced manual sales and stock records at a phone store. After every sale, a queued rule-based expert system checks each product and saves a stock status with a recommendation for the owner.",
      id: "Proyek skripsi: sistem Laravel yang menggantikan pencatatan penjualan dan stok manual di toko ponsel. Setiap kali ada penjualan, rule-based expert system yang berjalan di antrean memeriksa setiap produk dan menyimpan status stok beserta rekomendasi untuk pemilik.",
    },
    role: { en: "Thesis, Universitas Gunadarma (Grade A)", id: "Skripsi, Universitas Gunadarma (nilai A)" },
  },
];
