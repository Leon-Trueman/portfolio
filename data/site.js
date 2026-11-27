// Facts that are the same in every language (contact, links, files, availability).

export const site = {
  name: "Leon Trueman Tambunan",
  shortName: "Leon Tambunan",
  url: "https://leon-trueman.vercel.app",
  email: "tambunanleon76@gmail.com",
  phone: "+62 823-7046-1292",
  whatsapp: "6282370461292",
  linkedin: "https://www.linkedin.com/in/leon-trueman-b68a02379/",
  github: "https://github.com/Leon-Trueman",
  githubUsername: "Leon-Trueman",
  // Files live in public/. Overwrite them (same name) when the CV is updated.
  cvFile: "/CV_Leon_Trueman_Tambunan.pdf",
  cvPreview: "/cv-preview.jpg",
  location: {
    en: "Depok, West Java, Indonesia",
    id: "Depok, Jawa Barat, Indonesia",
  },
  // "Ready to start" in the telemetry panel: ISO month, or null = immediately.
  availableFrom: null,
  availability: {
    code: "available",
    label: { en: "Available for work", id: "Terbuka untuk bekerja" },
  },
  // Checked server-side by the status route handler (Phase 3).
  statusTargets: [{ id: "neverbux", url: "https://neverbux.com" }],
};
