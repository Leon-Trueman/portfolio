// LEGACY ADAPTER — dihapus di Fase 3
// Rebuilds the old `content[lang]` / `profile` / `education` / `trainings` shapes from the new
// content model, so the old pages (components/views/*) render exactly as before.
import { site, copy, projects, education as edu, trainings as trainingList, languages, defaultLang } from "./index.js";
import { tr, format, formatMonth, formatPeriod } from "../lib/i18n.js";

export { languages, defaultLang };

export const profile = {
  name: site.name,
  shortName: site.shortName,
  email: site.email,
  phone: site.phone,
  whatsapp: site.whatsapp,
  linkedin: site.linkedin,
  linkedinLabel: site.name,
  github: site.github,
  githubLabel: site.githubUsername,
  cvFile: site.cvFile,
  neverbux: "https://neverbux.com",
};

export const education = {
  school: edu.school,
  period: `${edu.start} – ${edu.end}`,
  gpa: `${edu.gpa.toFixed(2)} / ${edu.gpaScale.toFixed(2)}`,
};

// Old pages show training dates in English short form regardless of language.
export const trainings = trainingList.map((t) => ({ name: t.name, date: formatMonth(t.date, "en") }));

// Old-page-only content (highlights, and the thesis detail text the old case-study page shows).
const legacyOnly = {
  neverbux: {
    highlight: {
      value: "neverbux.com",
      label: { en: "live website, open it yourself", id: "website aktif, silakan dibuka" },
    },
  },
  "planet-cellular": {
    highlight: {
      value: { en: "91.80%", id: "91,80%" },
      label: { en: "user acceptance score, 10 respondents", id: "skor uji penerimaan pengguna, 10 responden" },
    },
    stack: ["Laravel 12", "PHP", "MySQL", "UML", "Rule-based expert system", "Blackbox testing", "UAT"],
    overview: {
      en: "Planet Cellular recorded products, sales, stock, and reports by hand, which led to duplicate data, stock that did not match the shelf, and late sales reports. I built a web system that records transactions in real time and recommends when to restock.",
      id: "Planet Cellular mencatat produk, penjualan, stok, dan laporan secara manual, sehingga sering terjadi duplikasi data, stok yang tidak sesuai dengan barang fisik, dan laporan yang terlambat. Saya membangun sistem web yang mencatat transaksi secara real-time dan memberi rekomendasi kapan harus menambah stok.",
    },
    features: {
      en: [
        "Sales transactions recorded in real time",
        "Stock monitoring with a rule-based expert system that analyses stock and recommends restocking",
        "Sales and stock reports",
        "Separate dashboards for Admin and Owner, with recommendation history and notifications",
        "Database for products, users, transactions, transaction details, and recommendation logs",
      ],
      id: [
        "Pencatatan transaksi penjualan secara real-time",
        "Pemantauan stok dengan rule-based expert system yang menganalisis stok dan merekomendasikan restock",
        "Laporan penjualan dan stok",
        "Dashboard terpisah untuk Admin dan Owner, lengkap dengan riwayat rekomendasi dan notifikasi",
        "Database untuk produk, pengguna, transaksi, detail transaksi, dan log rekomendasi",
      ],
    },
    myPart: {
      en: [
        "Analysed user needs and modelled the system with use case, activity, class, and sequence diagrams",
        "Designed the database and navigation structure",
        "Built the application with Laravel 12 and MySQL, following the Waterfall method",
        "Tested every feature with Blackbox testing (all passed)",
        "Ran User Acceptance Testing with 10 respondents: 91.80%, rated Very Feasible",
      ],
      id: [
        "Menganalisis kebutuhan pengguna dan memodelkan sistem dengan use case, activity, class, dan sequence diagram",
        "Merancang database dan struktur navigasi",
        "Membangun aplikasi dengan Laravel 12 dan MySQL menggunakan metode Waterfall",
        "Menguji semua fitur dengan Blackbox Testing (semua lolos)",
        "Melakukan User Acceptance Testing dengan 10 responden: 91,80%, kategori Sangat Layak",
      ],
    },
  },
};

function legacyProject(p, lang) {
  const c = copy[lang];
  const extra = legacyOnly[p.slug] || {};
  return {
    slug: p.slug,
    name: tr(p.title, lang),
    link: p.liveUrl || "",
    linkText: p.liveUrl ? new URL(p.liveUrl).host : "",
    stack: extra.stack || p.stack,
    summary: tr(p.summary, lang),
    role: tr(p.role, lang),
    period: formatPeriod(p.period, lang, c.work.present),
    status: c.work.status[p.status],
    statusCode: p.status,
    highlight: { value: tr(extra.highlight.value, lang), label: tr(extra.highlight.label, lang) },
    overview: tr(extra.overview || p.overview, lang),
    features: tr(extra.features || p.features, lang),
    myPart: tr(extra.myPart || p.myPart, lang),
  };
}

function legacyContent(lang) {
  const c = copy[lang];
  return {
    ...c,
    projects: projects.filter((p) => p.published).map((p) => legacyProject(p, lang)),
    about: { ...c.about, trainingNote: (n) => format(c.about.trainingNote, { n }) },
    contact: {
      ...c.contact,
      greeting: (name, company) =>
        company ? format(c.contact.greetingWithCompany, { name, company }) : format(c.contact.greeting, { name }),
      subject: (name) => format(c.contact.subject, { name }),
    },
  };
}

export const content = Object.fromEntries(languages.map((l) => [l.code, legacyContent(l.code)]));
