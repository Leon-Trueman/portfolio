// Thesis documentation (Work slot #05, page /work/planet-cellular). Facts come from CLAUDE.md.

export const thesis = {
  slug: "planet-cellular",
  officialTitle:
    "Penerapan Rule-Based Expert System pada Sistem Informasi Penjualan dan Stok Barang Berbasis Web di Planet Cellular",
  title: {
    en: "Rule-based expert system for a web sales and stock system at Planet Cellular",
    id: "Rule-based expert system pada sistem penjualan dan stok berbasis web di Planet Cellular",
  },
  institution: "Universitas Gunadarma",
  year: 2026,
  grade: "A",
  stack: ["Laravel 12", "PHP", "MySQL", "UML", "Rule-based expert system", "Blackbox testing"],
  // One meta line only; UAT is not a section of its own.
  meta: {
    en: "Blackbox testing: all features passed. UAT: 91.80% with 10 respondents.",
    id: "Blackbox testing: semua fitur lolos. UAT: 91,80% dengan 10 responden.",
  },

  architecture: {
    flow: [
      {
        id: "transaction-created",
        type: "event",
        label: "TransactionCreated",
        description: {
          en: "Fired every time a sales transaction is saved.",
          id: "Dipicu setiap kali transaksi penjualan disimpan.",
        },
      },
      {
        id: "run-ai-analysis",
        type: "listener",
        label: "RunAIAnalysis",
        description: {
          en: "Queued listener (ShouldQueue), so the analysis runs in the background without slowing down checkout.",
          id: "Listener yang diantrikan (ShouldQueue), sehingga analisis berjalan di latar belakang tanpa memperlambat transaksi.",
        },
      },
      {
        id: "analyze-product-stock",
        type: "service",
        label: "AIStockMonitoringService::analyzeProductStock()",
        description: {
          en: "Runs once per product: gathers the facts, then evaluates the rules in priority order and stops at the first match.",
          id: "Dijalankan per produk: mengumpulkan fakta, lalu mengevaluasi aturan sesuai urutan prioritas dan berhenti di aturan pertama yang cocok.",
        },
      },
      {
        id: "output",
        type: "store",
        label: "products.ai_status · products.ai_message · ai_logs",
        description: {
          en: "Result saved on the product (ai_status, ai_message) and logged in ai_logs with event_type = STOCK_ANALYSIS.",
          id: "Hasil disimpan di produk (ai_status, ai_message) dan dicatat di ai_logs dengan event_type = STOCK_ANALYSIS.",
        },
      },
    ],
  },

  // Working memory: facts gathered per product before the rules run.
  facts: [
    {
      id: "product_age",
      label: { en: "Product age (days)", id: "Umur produk (hari)" },
      source: "now − products.created_at",
    },
    {
      id: "stock",
      label: { en: "Current stock", id: "Stok saat ini" },
      source: "products.stok",
    },
    {
      id: "total_sold",
      label: { en: "Total units sold", id: "Total unit terjual" },
      source: "products.total_sold",
    },
    {
      id: "last_sold_at",
      label: { en: "Last sale date", id: "Tanggal terakhir terjual" },
      source: "products.last_sold_at",
    },
    {
      id: "sales_30d",
      label: { en: "Units sold in the last 30 days", id: "Unit terjual 30 hari terakhir" },
      source: "units in transaction_details over the last 30 days",
    },
    {
      id: "avg_daily_sales",
      label: { en: "Average daily sales", id: "Rata-rata penjualan harian" },
      source: "sales_30d ÷ 30",
    },
    {
      id: "days_until_empty",
      label: { en: "Predicted days until out of stock", id: "Prediksi hari sampai stok habis" },
      source: "products.stok ÷ avg_daily_sales",
    },
  ],

  inference: {
    strategy: "priority-ordered, first match",
    explanation: {
      en: "Rules are checked from priority 1 to 7. The first rule whose condition is true decides the product's status and recommendation; the remaining rules are skipped.",
      id: "Aturan diperiksa dari prioritas 1 sampai 7. Aturan pertama yang kondisinya terpenuhi menentukan status dan rekomendasi produk; aturan lainnya dilewati.",
    },
  },

  rules: [
    {
      priority: 1,
      code: "OUT_OF_STOCK",
      status: { en: "Out of Stock", id: "Out of Stock" },
      condition: { en: "Stock = 0", id: "Stok = 0" },
      recommendation: { en: "Restock immediately.", id: "Segera restock." },
    },
    {
      priority: 2,
      code: "NEW_PRODUCT",
      status: { en: "New Product", id: "Produk Baru" },
      condition: { en: "Age < 30 days and never sold", id: "Umur < 30 hari dan belum terjual" },
      recommendation: { en: "Monitor sales.", id: "Pantau penjualan." },
    },
    {
      priority: 3,
      code: "DEAD_STOCK",
      status: { en: "Dead Stock", id: "Dead Stock" },
      condition: { en: "Never sold and age > 60 days", id: "Belum terjual dan umur > 60 hari" },
      recommendation: { en: "Offer a discount or a bundle.", id: "Beri diskon atau bundling." },
    },
    {
      priority: 4,
      code: "SLOW_MOVING",
      status: { en: "Slow Moving", id: "Slow Moving" },
      condition: { en: "No sales for > 30 days", id: "Tidak ada penjualan > 30 hari" },
      recommendation: { en: "Run a promotion.", id: "Buat promo." },
    },
    {
      priority: 5,
      code: "LOW_STOCK",
      status: { en: "Low Stock", id: "Low Stock" },
      condition: {
        en: "Stock ≤ 10 or predicted to run out in < 7 days",
        id: "Stok ≤ 10 atau diprediksi habis < 7 hari",
      },
      recommendation: { en: "Add stock soon.", id: "Tambah stok segera." },
    },
    {
      priority: 6,
      code: "FAST_SELLING",
      status: { en: "Fast Selling", id: "Fast Selling" },
      condition: { en: "≥ 20 units sold in 30 days", id: "≥ 20 unit terjual dalam 30 hari" },
      recommendation: { en: "Prepare a restock early.", id: "Siapkan restock lebih awal." },
    },
    {
      priority: 7,
      code: "NORMAL",
      status: { en: "Normal", id: "Normal" },
      condition: { en: "No other condition matches", id: "Tidak memenuhi kondisi lain" },
      recommendation: { en: "No action needed.", id: "Tidak ada tindakan." },
    },
  ],

  dataModel: [
    {
      table: "products",
      columns: ["stok", "last_sold_at", "total_sold", "ai_status", "ai_message"],
      description: {
        en: "Products with stock, sales counters, and the latest rule result.",
        id: "Produk beserta stok, penghitung penjualan, dan hasil aturan terakhir.",
      },
    },
    {
      table: "transactions",
      columns: [],
      description: { en: "Sales transactions.", id: "Transaksi penjualan." },
    },
    {
      table: "transaction_details",
      columns: [],
      description: { en: "Line items for each transaction.", id: "Rincian barang per transaksi." },
    },
    {
      table: "ai_logs",
      columns: ["event_type"],
      description: {
        en: "History of rule results (event_type = STOCK_ANALYSIS).",
        id: "Riwayat hasil aturan (event_type = STOCK_ANALYSIS).",
      },
    },
    {
      table: "users",
      columns: [],
      description: { en: "Accounts with the Admin or Owner role.", id: "Akun dengan peran Admin atau Owner." },
    },
  ],

  // UML diagrams drawn as SVG in Phase 6.
  diagrams: [
    {
      id: "use-case",
      title: { en: "Use case diagram", id: "Use case diagram" },
      caption: {
        en: "What Admin and Owner can do in the system.",
        id: "Apa saja yang bisa dilakukan Admin dan Owner di sistem.",
      },
    },
    {
      id: "activity",
      title: { en: "Activity diagram", id: "Activity diagram" },
      caption: {
        en: "From a sales transaction to a stock recommendation.",
        id: "Dari transaksi penjualan sampai rekomendasi stok.",
      },
    },
    {
      id: "class",
      title: { en: "Class diagram", id: "Class diagram" },
      caption: {
        en: "Main models and the AIStockMonitoringService rule engine.",
        id: "Model utama dan mesin aturan AIStockMonitoringService.",
      },
    },
    {
      id: "sequence",
      title: { en: "Sequence diagram", id: "Sequence diagram" },
      caption: {
        en: "TransactionCreated → RunAIAnalysis → AIStockMonitoringService → database.",
        id: "TransactionCreated → RunAIAnalysis → AIStockMonitoringService → database.",
      },
    },
  ],
};
