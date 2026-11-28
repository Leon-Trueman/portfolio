// Thesis data: slot #05 card + technical doc modal (#case-thesis).
// Source of truth = the CODE in github.com/Leon-Trueman/web-celullar-new (branch main), checked in Phase 6:
//   app/Http/Controllers/TransactionController.php  store(): DB::transaction, then event(new TransactionCreated)
//   app/Events/TransactionCreated.php                ShouldBroadcast on PrivateChannel('owner-dashboard')
//   app/Listeners/RunAIAnalysis.php                  handle(TransactionCreated), NOT ShouldQueue (runs in the request)
//   app/Services/StockAnalysisService.php            the rule engine that runs (analyze, logAnalysis, analyzeAll)
//   database/migrations/*_create_ai_logs_table.php    ai_logs: product_id, status_ai, recommendation, description
// app/Services/AIStockMonitoringService.php also exists but nothing calls it; it is not documented here (see designNotes).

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
  // From composer.json / .env.example / the code, plus the methods from the manuscript.
  stack: ["Laravel 12", "PHP 8.2", "Blade", "MySQL", "Laravel Reverb", "DomPDF", "UML", "Rule-based expert system"],
  // One line only; UAT is not a section of its own.
  meta: {
    en: "Blackbox testing: all features passed. UAT: 91.80% with 10 respondents.",
    id: "Blackbox testing: semua fitur lolos. UAT: 91,80% dengan 10 responden.",
  },

  problem: {
    en: "Sales and stock at Planet Cellular, a phone store, were recorded manually. The system moves sales and stock into one web application and, after every sale, gives each product in that sale a stock status and a recommendation for the owner.",
    id: "Penjualan dan stok di Planet Cellular, sebuah toko ponsel, dicatat secara manual. Sistem ini memindahkan penjualan dan stok ke satu aplikasi web dan, setelah setiap penjualan, memberi setiap produk dalam penjualan itu status stok dan rekomendasi untuk pemilik.",
  },

  // Sequence diagram (rendered with the same component as the NeverBux Snap diagram).
  architecture: {
    lifelines: [
      { id: "controller", label: { en: "TransactionController", id: "TransactionController" } },
      { id: "listener", label: { en: "RunAIAnalysis", id: "RunAIAnalysis" } },
      { id: "service", label: { en: "StockAnalysisService", id: "StockAnalysisService" } },
      { id: "db", label: { en: "MySQL", id: "MySQL" } },
    ],
    flow: [
      {
        step: 1,
        from: "controller",
        to: "db",
        label: { en: "save sale, decrement stok", id: "simpan transaksi, kurangi stok" },
        detail: {
          en: "store() saves the transaction and its details inside DB::transaction(): product rows are locked with lockForUpdate(), stock is checked, and stok is decremented.",
          id: "store() menyimpan transaksi beserta detailnya di dalam DB::transaction(): baris produk dikunci dengan lockForUpdate(), stok dicek, lalu stok dikurangi.",
        },
      },
      {
        step: 2,
        from: "controller",
        to: "listener",
        accent: true,
        label: { en: "TransactionCreated", id: "TransactionCreated" },
        detail: {
          en: "After the commit, the controller dispatches the TransactionCreated event. RunAIAnalysis handles it in the same request: the listener does not implement ShouldQueue. The event is also broadcast on the private channel owner-dashboard.",
          id: "Setelah commit, controller memicu event TransactionCreated. RunAIAnalysis menanganinya di request yang sama: listener ini tidak mengimplementasikan ShouldQueue. Event ini juga di-broadcast ke private channel owner-dashboard.",
        },
      },
      {
        step: 3,
        from: "listener",
        to: "service",
        label: { en: "analyze($product)", id: "analyze($product)" },
        detail: {
          en: "For each product in this transaction only (not the whole products table), the listener calls StockAnalysisService::analyze().",
          id: "Untuk setiap produk di transaksi ini saja (bukan seluruh tabel products), listener memanggil StockAnalysisService::analyze().",
        },
      },
      {
        step: 4,
        from: "service",
        to: "db",
        label: { en: "query sales facts", id: "ambil fakta penjualan" },
        detail: {
          en: "buildContext() reads the product and its sales (transaction_details joined with transactions) and computes the facts listed below.",
          id: "buildContext() membaca produk dan penjualannya (transaction_details digabung dengan transactions) lalu menghitung fakta di bawah.",
        },
      },
      {
        step: 5,
        from: "service",
        to: "service",
        label: { en: "resolveStatus(): first match", id: "resolveStatus(): cocok pertama" },
        detail: {
          en: "resolveStatus() checks the 7 rules in order and returns the first one that matches.",
          id: "resolveStatus() memeriksa 7 aturan secara berurutan dan mengembalikan aturan pertama yang cocok.",
        },
      },
      {
        step: 6,
        from: "service",
        to: "db",
        label: { en: "update products", id: "update products" },
        detail: {
          en: "analyze() saves last_sold_at, total_sold, ai_status and ai_message on the product (saveQuietly()).",
          id: "analyze() menyimpan last_sold_at, total_sold, ai_status, dan ai_message di produk (saveQuietly()).",
        },
      },
      {
        step: 7,
        from: "service",
        to: "db",
        label: { en: "logAnalysis(): ai_logs", id: "logAnalysis(): ai_logs" },
        detail: {
          en: "The listener then calls logAnalysis(), which inserts status_ai, recommendation and description into ai_logs (the owner's AI history).",
          id: "Listener lalu memanggil logAnalysis(), yang menyimpan status_ai, recommendation, dan description ke ai_logs (riwayat AI untuk owner).",
        },
      },
      {
        step: 8,
        from: "listener",
        to: "listener",
        label: { en: "not normal → AIAnalysisCompleted", id: "bukan normal → AIAnalysisCompleted" },
        detail: {
          en: "When the status is not normal, the listener dispatches AIAnalysisCompleted; SendOwnerNotification sends it to every user with the owner role.",
          id: "Jika status bukan normal, listener memicu AIAnalysisCompleted; SendOwnerNotification mengirimkannya ke setiap user dengan role owner.",
        },
      },
    ],
  },

  // Facts gathered per product by buildContext() before the rules run.
  facts: [
    { id: "stok", formula: "products.stok", label: { en: "Current stock", id: "Stok saat ini" } },
    {
      id: "product_age_days",
      formula: "days from products.created_at to now (0 if empty)",
      label: { en: "Product age in days", id: "Umur produk (hari)" },
    },
    { id: "total_sold", formula: "SUM(transaction_details.qty)", label: { en: "Total units sold", id: "Total unit terjual" } },
    {
      id: "last_sold_at",
      formula: "latest transactions.tanggal of the product",
      label: { en: "Last sale date", id: "Tanggal terakhir terjual" },
    },
    {
      id: "sales_last_30_days",
      formula: "SUM(qty) where transactions.tanggal >= now − 30 days",
      label: { en: "Units sold in the last 30 days", id: "Unit terjual 30 hari terakhir" },
    },
    {
      id: "avg_daily_sales",
      formula: "sales_last_30_days / 30 (0 if no sales)",
      label: { en: "Average daily sales", id: "Rata-rata penjualan harian" },
    },
    {
      id: "days_until_out_of_stock",
      formula: "max(1, ceil(stok / avg_daily_sales)); null if no sales or no stock",
      label: { en: "Predicted days until out of stock", id: "Prediksi hari sampai stok habis" },
    },
  ],

  // Class constants of StockAnalysisService.
  constants: [
    { name: "NEW_PRODUCT_DAYS", value: 30 },
    { name: "DEAD_STOCK_DAYS", value: 60 },
    { name: "SLOW_MOVING_DAYS", value: 30 },
    { name: "LOW_STOCK_THRESHOLD", value: 10 },
    { name: "LOW_STOCK_PREDICTION_DAYS", value: 7 },
    { name: "FAST_SELLING_MIN_SALES", value: 20 },
  ],

  // Order and conditions = StockAnalysisService::resolveStatus(). `label` = ai_status written by the code.
  // `recommendation` and `message` (ai_message): `id` is the original string from the code; {…} = values filled in by the code.
  rules: [
    {
      priority: 1,
      code: "OUT_OF_STOCK",
      label: "Out Of Stock",
      expression: "stok <= 0",
      condition: { en: "No stock left", id: "Stok habis (≤ 0)" },
      recommendation: { en: "Restock immediately", id: "Segera lakukan restock" },
      message: { en: "The product is out of stock.", id: "Stok produk habis." },
    },
    {
      priority: 2,
      code: "NEW_PRODUCT",
      label: "Produk Baru",
      expression: "product_age_days < 30 && total_sold === 0",
      condition: { en: "Younger than 30 days and never sold", id: "Umur < 30 hari dan belum pernah terjual" },
      recommendation: { en: "Watch how sales develop", id: "Pantau perkembangan penjualan" },
      message: {
        en: "New product added, no sales history yet.",
        id: "Produk baru ditambahkan, belum ada riwayat penjualan.",
      },
    },
    {
      priority: 3,
      code: "DEAD_STOCK",
      label: "Dead Stock",
      expression: "total_sold === 0 && product_age_days > 60",
      condition: { en: "Never sold and older than 60 days", id: "Belum pernah terjual dan umur > 60 hari" },
      recommendation: { en: "Offer a discount or a bundle", id: "Berikan diskon atau bundling" },
      message: {
        en: "Not sold even once in more than {product_age_days} days.",
        id: "Belum pernah terjual selama lebih dari {product_age_days} hari.",
      },
    },
    {
      priority: 4,
      code: "SLOW_MOVING",
      label: "Slow Moving",
      expression: "last_sold_at === null || days since last_sold_at > 30",
      condition: {
        en: "Last sale more than 30 days ago, or never sold (at this point: 30–60 days old)",
        id: "Penjualan terakhir lebih dari 30 hari lalu, atau belum pernah terjual (pada titik ini: umur 30–60 hari)",
      },
      recommendation: { en: "Run a promotion to push sales", id: "Buat promo untuk mendorong penjualan" },
      message: { en: "The product has not sold for {days} days.", id: "Produk tidak terjual selama {days} hari." },
    },
    {
      priority: 5,
      code: "LOW_STOCK",
      label: "Low Stock",
      expression: "stok <= 10 || days_until_out_of_stock < 7",
      condition: {
        en: "10 units or fewer, or predicted to run out in less than 7 days",
        id: "Stok ≤ 10 unit, atau diprediksi habis < 7 hari",
      },
      recommendation: { en: "Add stock soon", id: "Tambah stok segera" },
      message: { en: "Stock is running low. {prediction}.", id: "Stok produk menipis. {prediction}." },
    },
    {
      priority: 6,
      code: "FAST_SELLING",
      label: "Fast Selling",
      expression: "sales_last_30_days >= 20",
      condition: { en: "20 or more units sold in the last 30 days", id: "≥ 20 unit terjual dalam 30 hari terakhir" },
      recommendation: { en: "Prepare a restock early", id: "Siapkan restock lebih awal" },
      message: {
        en: "High sales: {sales_last_30_days} units in the last 30 days.",
        id: "Penjualan tinggi: {sales_last_30_days} unit dalam 30 hari terakhir.",
      },
    },
    {
      priority: 7,
      code: "NORMAL",
      label: "Normal",
      expression: "no other rule matches",
      condition: { en: "No other rule matches", id: "Tidak memenuhi aturan lain" },
      recommendation: { en: "No special action", id: "Tidak ada tindakan khusus" },
      message: { en: "Stock movement is normal.", id: "Pergerakan stok dalam kondisi normal." },
    },
  ],

  // Internal notes (not rendered): what the code shows beyond the documented flow.
  designNotes: [
    {
      en: "StockAnalysisService follows Table 3.1 of the manuscript: Low Stock before Fast Selling, New Product requires never sold, Low Stock has the ≤ 10 units threshold.",
      id: "StockAnalysisService mengikuti Tabel 3.1 naskah: Low Stock sebelum Fast Selling, Produk Baru mensyaratkan belum pernah terjual, Low Stock punya batas ≤ 10 unit.",
    },
    {
      en: "app/Services/AIStockMonitoringService.php (analyzeProduct(), analyzeAll(); Fast Selling before Low Stock) exists in the repository but is not called anywhere. analyzeProductStock() does not exist in the repository.",
      id: "app/Services/AIStockMonitoringService.php (analyzeProduct(), analyzeAll(); Fast Selling sebelum Low Stock) ada di repository tetapi tidak dipanggil di mana pun. analyzeProductStock() tidak ada di repository.",
    },
    {
      en: "The admin and owner AI monitoring pages call StockAnalysisService::analyzeAll(), which re-runs analyze() for every product when the page loads.",
      id: "Halaman AI monitoring admin dan owner memanggil StockAnalysisService::analyzeAll(), yang menjalankan ulang analyze() untuk semua produk saat halaman dibuka.",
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
    { table: "transactions", columns: ["tanggal", "total_harga"], description: { en: "Sales transactions.", id: "Transaksi penjualan." } },
    {
      table: "transaction_details",
      columns: ["transaction_id", "product_id", "qty", "subtotal"],
      description: { en: "Line items for each transaction.", id: "Rincian barang per transaksi." },
    },
    {
      table: "ai_logs",
      columns: ["product_id", "status_ai", "recommendation", "description"],
      description: { en: "History of rule results.", id: "Riwayat hasil aturan." },
    },
  ],
};
