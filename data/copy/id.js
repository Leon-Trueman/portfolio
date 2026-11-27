// Indonesian UI copy. Keys MUST be identical to copy/en.js (checked by npm run check:content).
// Templates use {placeholders}; fill them with format() from lib/i18n.js.

export const id = {
  nav: {
    home: "Beranda",
    projects: "Proyek",
    about: "Tentang",
    contact: "Kontak",
    language: "Bahasa",
    openMenu: "Buka menu",
    closeMenu: "Tutup menu"
  },
  chapters: [
    {
      id: "intro",
      number: "01",
      title: "Intro & Telemetri"
    },
    {
      id: "work",
      number: "02",
      title: "Karya"
    },
    {
      id: "stack",
      number: "03",
      title: "Stack & Pelatihan"
    },
    {
      id: "contact",
      number: "04",
      title: "Kontak"
    }
  ],
  role: "Web Developer",
  location: "Depok, Jawa Barat",
  availability: "Terbuka untuk posisi Web Developer dan magang",
  workMode: "On-site, hybrid, atau remote",
  headline: "Saya membangun aplikasi web Laravel untuk pesanan, pembayaran, dan stok.",
  intro: "Lulusan Sistem Informasi Universitas Gunadarma. Saya bekerja mulai dari masalah bisnisnya: analisis kebutuhan, desain database, pengembangan, sampai pengujian bersama pengguna.",
  cta: {
    projects: "Lihat proyek saya",
    cv: "Lihat CV",
    download: "Unduh CV",
    email: "Kirim email",
    whatsapp: "Chat WhatsApp",
    allContact: "Semua kontak",
    visit: "Kunjungi situs",
    caseStudy: "Baca studi kasus",
    allProjects: "Semua proyek",
    aboutMore: "Tentang saya",
    back: "Semua proyek",
    next: "Proyek berikutnya",
    home: "Ke beranda"
  },
  receipt: {
    number: "LTT-2026",
    lines: [
      {
        item: "S1 Sistem Informasi, Gunadarma",
        value: "IPK 3,64"
      },
      {
        item: "Sistem skripsi, uji pengguna",
        value: "91,80%"
      },
      {
        item: "Freelance: neverbux.com",
        value: "Sep 2026 – kini"
      },
      {
        item: "LEPKOM: web, C#, Go, BI, jaringan",
        value: "8 kelas"
      },
      {
        item: "Sistem kerja",
        value: "On-site / hybrid / remote"
      }
    ],
    totalLabel: "Siap mulai",
    totalValue: "Nov 2026",
    foot: "Terima kasih sudah mampir",
    stamp: "Tersedia"
  },
  home: {
    work: "Proyek pilihan",
    skills: "Yang saya kuasai"
  },
  band: {
    title: "Sedang mencari web developer atau peserta magang? Mari ngobrol.",
    text: "Paling cepat lewat email atau WhatsApp. Berdomisili di Depok, terbuka untuk on-site, hybrid, atau remote."
  },
  cvModal: {
    title: "Pratinjau CV",
    close: "Tutup",
    open: "Buka di tab baru",
    fallback: "Browser Anda tidak bisa menampilkan PDF di sini."
  },
  projectsPage: {
    title: "Proyek",
    lead: "Dua sistem: satu untuk klien dan satu untuk skripsi. Buka masing-masing untuk cerita lengkapnya."
  },
  caseLabels: {
    role: "Peran",
    period: "Periode",
    status: "Status",
    website: "Situs",
    overview: "Gambaran umum",
    features: "Fitur utama",
    myPart: "Bagian saya",
    stack: "Teknologi",
    builtWith: "Teknologi"
  },
  about: {
    title: "Tentang saya",
    paragraphs: [
      "Saya lulusan Sistem Informasi Universitas Gunadarma, lulus Agustus 2026 dengan IPK 3,64. Sebagian besar yang saya bangun ada di pertemuan bisnis dan kode: penjualan, stok, pesanan, dan pembayaran.",
      "Skripsi saya mengubah pencatatan manual sebuah toko ponsel menjadi sistem Laravel dengan rule-based expert system untuk rekomendasi stok. Setelah lulus, saya mengerjakan proyek klien dan membangun neverbux.com, website top-up Robux dengan pembayaran QRIS dan panel admin.",
      "Saya suka bekerja dari kebutuhan yang jelas, menjaga database tetap rapi, dan menguji sistem bersama orang yang akan memakainya. Saya mencari posisi Web Developer atau magang tempat saya bisa belajar dari tim dan merilis fitur yang benar-benar dipakai."
    ],
    education: "Pendidikan",
    degree: "Sarjana Sistem Informasi (S1)",
    gpaLabel: "IPK",
    gradNote: "Lulus 29 Agustus 2026. Skripsi bernilai A.",
    skills: "Keahlian",
    training: "Pelatihan",
    trainingNote: "{n} kelas di LEPKOM Universitas Gunadarma, terbaru di atas."
  },
  skills: [
    {
      group: "Pengembangan",
      items: [
        "PHP",
        "Laravel",
        "Blade",
        "Alpine.js",
        "JavaScript",
        "HTML5",
        "CSS"
      ]
    },
    {
      group: "Data & integrasi",
      items: [
        "MySQL",
        "SQL",
        "Desain database (ERD)",
        "REST API",
        "Midtrans Snap (QRIS)",
        "Webhook"
      ]
    },
    {
      group: "Analisis & pengujian",
      items: [
        "Kebutuhan (PRD)",
        "SDLC Waterfall",
        "UML",
        "Blackbox testing",
        "UAT"
      ]
    },
    {
      group: "Tools",
      items: [
        "Git",
        "GitHub",
        "VS Code",
        "XAMPP",
        "Microsoft Office"
      ]
    }
  ],
  contact: {
    title: "Mari bekerja sama.",
    lead: "Kirim pesan lewat form di bawah, atau hubungi saya langsung. Saya berdomisili di Depok dan terbuka untuk on-site, hybrid, atau remote.",
    email: "Email",
    phone: "WhatsApp / telepon",
    location: "Lokasi",
    locationValue: "Depok, Jawa Barat, Indonesia",
    copy: "Salin",
    copied: "Tersalin",
    copyFail: "Tekan Ctrl+C",
    formTitle: "Kirim pesan",
    name: "Nama Anda",
    company: "Perusahaan (opsional)",
    message: "Pesan",
    messagePlaceholder: "Halo Leon, kami ada lowongan magang Web Developer...",
    sendEmail: "Kirim lewat email",
    sendWa: "Kirim lewat WhatsApp",
    formNote: "Tombol ini membuka aplikasi email atau WhatsApp dengan pesan yang sudah terisi.",
    required: "Isi nama dan pesan terlebih dahulu.",
    greeting: "Halo Leon, saya {name}.",
    subject: "Pesan dari {name} lewat portofolio",
    greetingWithCompany: "Halo Leon, saya {name} dari {company}."
  },
  notFound: {
    title: "Halaman ini tidak ditemukan.",
    text: "Tautannya mungkin sudah lama atau salah ketik."
  },
  footer: "Depok, Jawa Barat",
  work: {
    slotLabel: "SLOT {n}",
    present: "kini",
    status: {
      live: "Live",
      thesis: "Skripsi",
      planned: "Direncanakan"
    },
    loadPreview: "Muat pratinjau langsung",
    openNewTab: "Buka di tab baru",
    previewNote: "Situs langsung baru dimuat setelah Anda klik."
  },
  drawer: {
    open: "Buka navigasi",
    close: "Tutup navigasi",
    title: "Navigasi",
    items: {
      intro: "01 // INTRO",
      work: "02 // KARYA",
      stack: "03 // STACK",
      contact: "04 // KONTAK"
    },
    downloadCv: "Unduh CV (PDF)",
    statusTitle: "Status sistem",
    availabilityLabel: "Ketersediaan",
    siteStatusLabel: "neverbux.com",
    status: {
      online: "ONLINE",
      degraded: "DEGRADED",
      unknown: "UNKNOWN"
    }
  },
  preloader: {
    label: "Booting sistem",
    skip: "Klik atau tekan tombol apa pun untuk melewati",
    lines: [
      "init kernel... ok",
      "mount /work... ok",
      "link neverbux.com... live",
      "load rule engine... 7 rules",
      "sync telemetry... ok",
      "siap"
    ]
  },
  rack: {
    title: "Architecture Server Rack",
    hint: "Pilih modul untuk memasangnya ke rack. Panel menampilkan proyek yang memakai semua modul terpasang.",
    installed: "Terpasang",
    available: "Modul tersedia",
    projectsLabel: "Proyek yang memakai modul ini",
    trainingLabel: "Pelatihan terkait",
    idle: "Pasang modul untuk melihat di mana modul itu dipakai.",
    empty: "Belum ada proyek yang memakai semua modul ini.",
    reset: "Reset rack"
  },
  github: {
    title: "Telemetri GitHub",
    toggleLabel: "Tampilan",
    view2d: "2D",
    view3d: "3D",
    total: "Kontribusi, 12 bulan terakhir",
    longestStreak: "Streak terpanjang",
    mostActiveDay: "Hari paling aktif",
    days: "{n} hari",
    fallback: "Data kontribusi sedang tidak tersedia.",
    fallbackLink: "Lihat profil GitHub"
  }
};
