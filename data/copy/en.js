// English UI copy. Keys MUST be identical to copy/id.js (checked by npm run check:content).
// Templates use {placeholders}; fill them with format() from lib/i18n.js.

export const en = {
  nav: {
    home: "Home",
    projects: "Projects",
    about: "About",
    contact: "Contact",
    language: "Language",
    openMenu: "Open menu",
    closeMenu: "Close menu"
  },
  chapters: [
    {
      id: "intro",
      number: "01",
      title: "Intro & Telemetry"
    },
    {
      id: "work",
      number: "02",
      title: "Work"
    },
    {
      id: "stack",
      number: "03",
      title: "Stack & Training"
    },
    {
      id: "contact",
      number: "04",
      title: "Contact"
    }
  ],
  role: "Web Developer",
  location: "Depok, West Java",
  availability: "Open to Web Developer roles and internships",
  workMode: "On-site, hybrid, or remote",
  headline: "I build Laravel web apps for orders, payments, and stock.",
  intro: "Information Systems graduate from Universitas Gunadarma. I work from the business problem down: requirements, database design, the build, and testing with real users.",
  cta: {
    projects: "See my projects",
    cv: "View CV",
    download: "Download CV",
    email: "Email me",
    whatsapp: "Chat on WhatsApp",
    allContact: "All contact details",
    visit: "Visit site",
    caseStudy: "Read the case study",
    allProjects: "All projects",
    aboutMore: "More about me",
    back: "All projects",
    next: "Next project",
    home: "Go to the home page"
  },
  receipt: {
    number: "LTT-2026",
    lines: [
      {
        item: "S1 Sistem Informasi, Gunadarma",
        value: "GPA 3.64"
      },
      {
        item: "Thesis system, user acceptance",
        value: "91.80%"
      },
      {
        item: "Freelance: neverbux.com",
        value: "Sep 2026 – now"
      },
      {
        item: "LEPKOM: web, C#, Go, BI, networking",
        value: "8 courses"
      },
      {
        item: "Work mode",
        value: "On-site / hybrid / remote"
      }
    ],
    totalLabel: "Ready to start",
    totalValue: "Nov 2026",
    foot: "Thank you for stopping by",
    stamp: "Available"
  },
  home: {
    work: "Selected work",
    skills: "What I work with"
  },
  band: {
    title: "Hiring a web developer or an intern? Let's talk.",
    text: "Email or WhatsApp works best. Based in Depok, open to on-site, hybrid, or remote work."
  },
  cvModal: {
    title: "CV preview",
    close: "Close",
    open: "Open in a new tab",
    fallback: "Your browser can't show the PDF here."
  },
  projectsPage: {
    title: "Projects",
    lead: "Two systems: one for a client and one for my thesis. Open each one for the full story."
  },
  caseLabels: {
    role: "Role",
    period: "Period",
    status: "Status",
    website: "Website",
    overview: "Overview",
    features: "What it does",
    myPart: "My part",
    stack: "Built with",
    builtWith: "Built with"
  },
  about: {
    title: "About me",
    paragraphs: [
      "I studied Information Systems at Universitas Gunadarma and graduated in August 2026 with a GPA of 3.64. Most of what I build sits where business and code meet: sales, stock, orders, and payments.",
      "My thesis turned a phone store's handwritten records into a Laravel system with a rule-based expert system for restocking. After graduating I took on a client project and built neverbux.com, a Robux top-up website with QRIS payments and an admin panel.",
      "I like working from a clear requirement, keeping the database tidy, and testing with the people who will use the system. I am looking for a Web Developer role or internship where I can learn from a team and ship real features."
    ],
    education: "Education",
    degree: "Bachelor of Information Systems (S1 Sistem Informasi)",
    gpaLabel: "GPA",
    gradNote: "Graduated 29 August 2026. Thesis graded A.",
    skills: "Skills",
    training: "Training",
    trainingNote: "{n} courses at LEPKOM Universitas Gunadarma, newest first."
  },
  skills: [
    {
      group: "Build",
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
      group: "Data & integrations",
      items: [
        "MySQL",
        "SQL",
        "Database design (ERD)",
        "REST APIs",
        "Midtrans Snap (QRIS)",
        "Webhooks"
      ]
    },
    {
      group: "Plan & test",
      items: [
        "Requirements (PRD)",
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
    title: "Let's work together.",
    lead: "Send a message below, or reach me directly. I'm based in Depok and open to on-site, hybrid, or remote work.",
    email: "Email",
    phone: "WhatsApp / phone",
    location: "Location",
    locationValue: "Depok, West Java, Indonesia",
    copy: "Copy",
    copied: "Copied",
    copyFail: "Press Ctrl+C",
    formTitle: "Send a message",
    name: "Your name",
    company: "Company (optional)",
    message: "Message",
    messagePlaceholder: "Hi Leon, we have a Web Developer internship opening...",
    sendEmail: "Send by email",
    sendWa: "Send on WhatsApp",
    formNote: "These buttons open your email app or WhatsApp with the message filled in.",
    required: "Write your name and a message first.",
    greeting: "Hi Leon, I'm {name}.",
    subject: "Message from {name} via your portfolio",
    greetingWithCompany: "Hi Leon, I'm {name} from {company}."
  },
  notFound: {
    title: "This page does not exist.",
    text: "The link may be old or mistyped."
  },
  footer: "Depok, West Java",
  work: {
    slotLabel: "SLOT {n}",
    present: "now",
    status: {
      live: "Live",
      thesis: "Thesis",
      planned: "Planned"
    },
    loadPreview: "Load live preview",
    openNewTab: "Open in new tab",
    previewNote: "The live site loads only after you click."
  },
  drawer: {
    open: "Open navigation",
    close: "Close navigation",
    title: "Navigation",
    items: {
      intro: "01 // INTRO",
      work: "02 // WORK",
      stack: "03 // STACK",
      contact: "04 // CONTACT"
    },
    downloadCv: "Download CV (PDF)",
    statusTitle: "System status",
    availabilityLabel: "Availability",
    siteStatusLabel: "neverbux.com",
    status: {
      online: "ONLINE",
      degraded: "DEGRADED",
      unknown: "UNKNOWN"
    }
  },
  preloader: {
    label: "System boot",
    skip: "Click or press any key to skip",
    lines: [
      "init kernel... ok",
      "mount /work... ok",
      "link neverbux.com... live",
      "load rule engine... 7 rules",
      "sync telemetry... ok",
      "ready"
    ]
  },
  rack: {
    title: "Architecture Server Rack",
    hint: "Select modules to install them in the rack. The panel shows the projects that use every installed module.",
    installed: "Installed",
    available: "Available modules",
    projectsLabel: "Projects using these modules",
    trainingLabel: "Related training",
    idle: "Install a module to see where it is used.",
    empty: "No project uses all of these modules yet.",
    reset: "Reset rack"
  },
  github: {
    title: "GitHub telemetry",
    toggleLabel: "View",
    view2d: "2D",
    view3d: "3D",
    total: "Contributions, last 12 months",
    longestStreak: "Longest streak",
    mostActiveDay: "Most active day",
    days: "{n} days",
    fallback: "Contribution data is not available right now.",
    fallbackLink: "View GitHub profile"
  }
};
