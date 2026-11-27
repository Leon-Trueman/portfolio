// Architecture Server Rack modules (Chapter 03, Phase 3B).
// Sources must be honest: `projects` = slugs that really use the module, `trainings` = training ids.

export const modules = [
  {
    id: "laravel",
    label: "Laravel",
    category: "backend",
    projects: ["neverbux", "planet-cellular"],
    trainings: [],
    note: {
      en: "Laravel 12 for the thesis system.",
      id: "Laravel 12 untuk sistem skripsi.",
    },
  },
  {
    id: "php",
    label: "PHP",
    category: "backend",
    projects: ["neverbux", "planet-cellular"],
    trainings: [],
  },
  {
    id: "blade",
    label: "Blade",
    category: "frontend",
    projects: ["neverbux", "planet-cellular"],
    trainings: [],
  },
  {
    id: "alpinejs",
    label: "Alpine.js",
    category: "frontend",
    projects: ["neverbux"],
    trainings: [],
  },
  {
    id: "mysql",
    label: "MySQL",
    category: "data",
    projects: ["neverbux", "planet-cellular"],
    trainings: [],
  },
  {
    id: "midtrans-snap",
    label: "Midtrans Snap (QRIS)",
    category: "integration",
    projects: ["neverbux"],
    trainings: [],
  },
  {
    id: "roblox-api",
    label: "Roblox API",
    category: "integration",
    projects: ["neverbux"],
    trainings: [],
  },
  {
    id: "uml-rbes",
    label: "UML / Rule-Based System",
    category: "method",
    projects: ["planet-cellular"],
    trainings: [],
  },
  {
    id: "go",
    label: "Go-Lang",
    category: "backend",
    projects: [],
    trainings: ["go-beginner", "go-intermediate", "web-programming"],
    note: { en: "From training only, not used in a project yet.", id: "Hanya dari pelatihan, belum dipakai di proyek." },
  },
  {
    id: "csharp-aspnet",
    label: "C# ASP.NET",
    category: "backend",
    projects: [],
    trainings: ["csharp-beginner", "csharp-intermediate", "web-programming"],
    note: { en: "From training only, not used in a project yet.", id: "Hanya dari pelatihan, belum dipakai di proyek." },
  },
];
