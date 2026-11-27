// Thesis data (Work slot #05 card uses part of it; there is no separate thesis page).
// Rules, facts, and flow follow the IMPLEMENTATION (AIStockMonitoringService in thesis appendix L-10/L-11),
// not Table 3.1 of the manuscript. The differences are listed in `designNotes`.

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
  stack: ["Laravel 12", "PHP", "Blade", "MySQL", "UML", "Rule-based expert system", "Blackbox testing"],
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
        id: "analyze-product",
        type: "service",
        label: "AIStockMonitoringService::analyzeProduct()",
        description: {
          en: "Runs once per product: gathers the facts, then resolveStatus() checks the rules in priority order and stops at the first match. analyzeAll() runs it for every product.",
          id: "Dijalankan per produk: mengumpulkan fakta, lalu resolveStatus() memeriksa aturan sesuai urutan prioritas dan berhenti di aturan pertama yang cocok. analyzeAll() menjalankannya untuk semua produk.",
        },
      },
      {
        id: "output",
        type: "store",
        label: "products · ai_logs",
        description: {
          en: "Updates last_sold_at, total_sold, ai_status, and ai_message on the product, and logs the result in ai_logs with event_type = STOCK_ANALYSIS.",
          id: "Memperbarui last_sold_at, total_sold, ai_status, dan ai_message di produk, lalu mencatat hasilnya di ai_logs dengan event_type = STOCK_ANALYSIS.",
        },
      },
    ],
  },

  // Working memory: facts gathered per product before the rules run (confirmed from the code).
  facts: [
    {
      id: "stok",
      label: { en: "Current stock", id: "Stok saat ini" },
      source: "products.stok",
    },
    {
      id: "product_age_days",
      label: { en: "Product age (days)", id: "Umur produk (hari)" },
      source: "products.created_at → now",
    },
    {
      id: "total_sold",
      label: { en: "Total units sold", id: "Total unit terjual" },
      source: "SUM(transaction_details.qty)",
    },
    {
      id: "last_sold_at",
      label: { en: "Last sale date", id: "Tanggal terakhir terjual" },
      source: "MAX(transactions.tanggal)",
    },
    {
      id: "sales_last_30_days",
      label: { en: "Units sold in the last 30 days", id: "Unit terjual 30 hari terakhir" },
      source: "SUM(transaction_details.qty) over the last 30 days",
    },
    {
      id: "avg_daily_sales",
      label: { en: "Average daily sales", id: "Rata-rata penjualan harian" },
      source: "sales_last_30_days / 30",
    },
    {
      id: "days_until_out_of_stock",
      label: { en: "Predicted days until out of stock", id: "Prediksi hari sampai stok habis" },
      source: "ceil(stok / avg_daily_sales), null when there are no sales",
    },
  ],

  inference: {
    strategy: "priority-ordered, first match",
    explanation: {
      en: "resolveStatus() checks the rules from priority 1 to 7. The first rule whose condition is true sets the product's ai_status and ai_message; the remaining rules are skipped.",
      id: "resolveStatus() memeriksa aturan dari prioritas 1 sampai 7. Aturan pertama yang kondisinya terpenuhi menentukan ai_status dan ai_message produk; aturan lainnya dilewati.",
    },
  },

  // Order and conditions = resolveStatus() in the code. `message` = ai_message written by the code
  // (Indonesian original; {n} = days_until_out_of_stock). `recommendation` = action from Table 3.1.
  rules: [
    {
      priority: 1,
      code: "OUT_OF_STOCK",
      expression: "stok === 0",
      status: { en: "Out of Stock", id: "Out of Stock" },
      condition: { en: "Stock is 0", id: "Stok = 0" },
      message: { en: "The product is out of stock.", id: "Stok produk habis." },
      recommendation: { en: "Restock immediately.", id: "Segera restock." },
    },
    {
      priority: 2,
      code: "NEW_PRODUCT",
      expression: "product_age_days < 30",
      status: { en: "New Product", id: "Produk Baru" },
      condition: { en: "Product is less than 30 days old", id: "Umur produk < 30 hari" },
      message: { en: "New product added.", id: "Produk baru ditambahkan." },
      recommendation: { en: "Monitor sales.", id: "Pantau penjualan." },
    },
    {
      priority: 3,
      code: "DEAD_STOCK",
      expression: "total_sold === 0 && product_age_days > 60",
      status: { en: "Dead Stock", id: "Dead Stock" },
      condition: { en: "Never sold and older than 60 days", id: "Belum pernah terjual dan umur > 60 hari" },
      message: {
        en: "Not sold even once in more than 60 days.",
        id: "Belum pernah terjual selama lebih dari 60 hari.",
      },
      recommendation: { en: "Offer a discount or a bundle.", id: "Beri diskon atau bundling." },
    },
    {
      priority: 4,
      code: "SLOW_MOVING",
      expression: "last_sold_at && last_sold_at < now - 30 days",
      status: { en: "Slow Moving", id: "Slow Moving" },
      condition: { en: "Last sale was more than 30 days ago", id: "Penjualan terakhir lebih dari 30 hari lalu" },
      message: { en: "The product rarely sells.", id: "Produk jarang terjual." },
      recommendation: { en: "Run a promotion.", id: "Buat promo." },
    },
    {
      priority: 5,
      code: "FAST_SELLING",
      expression: "sales_last_30_days >= 20",
      status: { en: "Fast Selling", id: "Fast Selling" },
      condition: { en: "20 or more units sold in the last 30 days", id: "≥ 20 unit terjual dalam 30 hari terakhir" },
      message: { en: "The product has high sales.", id: "Produk memiliki penjualan tinggi." },
      recommendation: { en: "Prepare a restock early.", id: "Siapkan restock lebih awal." },
    },
    {
      priority: 6,
      code: "LOW_STOCK",
      expression: "stok > 0 && days_until_out_of_stock < 7",
      status: { en: "Low Stock", id: "Low Stock" },
      condition: {
        en: "In stock, but predicted to run out in less than 7 days",
        id: "Stok masih ada, tetapi diprediksi habis < 7 hari",
      },
      message: { en: "Stock predicted to run out in {n} days.", id: "Prediksi stok habis dalam {n} hari." },
      recommendation: { en: "Add stock soon.", id: "Tambah stok segera." },
    },
    {
      priority: 7,
      code: "NORMAL",
      expression: "no other rule matches",
      status: { en: "Normal", id: "Normal" },
      condition: { en: "No other rule matches", id: "Tidak memenuhi kondisi lain" },
      message: null, // ai_message for NORMAL not confirmed yet
      recommendation: { en: "No action needed.", id: "Tidak ada tindakan." },
    },
  ],

  // Where the implementation differs from the design in the manuscript (Table 3.1).
  designNotes: [
    {
      en: "Low Stock and Fast Selling are swapped: the code checks Fast Selling (5) before Low Stock (6), while Table 3.1 puts Low Stock first.",
      id: "Urutan Low Stock dan Fast Selling tertukar: kode memeriksa Fast Selling (5) sebelum Low Stock (6), sedangkan Tabel 3.1 menaruh Low Stock lebih dulu.",
    },
    {
      en: "New Product only checks the product's age (< 30 days) in the code; Table 3.1 also requires that it has never been sold.",
      id: "Produk Baru di kode hanya mengecek umur produk (< 30 hari); Tabel 3.1 juga mensyaratkan produk belum pernah terjual.",
    },
    {
      en: "Low Stock only uses the prediction (< 7 days until out of stock) in the code; the ≤ 10 units threshold from Table 3.1 is not implemented.",
      id: "Low Stock di kode hanya memakai prediksi (< 7 hari sampai habis); batas ≤ 10 unit dari Tabel 3.1 tidak diimplementasikan.",
    },
    {
      en: "The class defines analyzeProduct() and analyzeAll(), while the RunAIAnalysis listener in the appendix calls analyzeProductStock().",
      id: "Kelas mendefinisikan analyzeProduct() dan analyzeAll(), sedangkan listener RunAIAnalysis di lampiran memanggil analyzeProductStock().",
    },
  ],

  dataModel: [
    {
      table: "products",
      columns: ["stok", "created_at", "last_sold_at", "total_sold", "ai_status", "ai_message"],
      description: {
        en: "Products with stock, sales counters, and the latest rule result.",
        id: "Produk beserta stok, penghitung penjualan, dan hasil aturan terakhir.",
      },
    },
    {
      table: "transactions",
      columns: ["tanggal"],
      description: { en: "Sales transactions.", id: "Transaksi penjualan." },
    },
    {
      table: "transaction_details",
      columns: ["qty"],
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

  // UML diagram list (reference only; not rendered since the thesis page was dropped).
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
