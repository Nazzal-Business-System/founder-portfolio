export const profile = {
  name: "Ahmad Nazzal",
  role: "Full-Stack Developer",
  location: "Amman, Jordan",

  intro: {
    lines: [
      "Building scalable business systems,",
      "SaaS products,",
      "and production-ready software.",
    ],
    supporting:
      "Full-stack developer based in Amman. End-to-end ownership across frontend, backend, databases, APIs, and deployment — with clean architecture and product-first thinking.",
  },

  contact: {
    email: "nazzall.ahmed@gmail.com",
    phone: "+962 79 854 6036",
    /** Display labels only — hrefs resolve from env via site-links. */
    github: {
      label: "github.com/ahmednazzall",
    },
    linkedin: {
      label: "linkedin.com/in/ahmednazzall",
    },
    portfolio: {
      label: "Portfolio",
    },
  },

  /** Personal builder narrative — trust Ahmad, not an NBS company pitch. */
  aboutLog: [
    {
      stamp: "LOG · 01",
      phase: "Builder",
      title: "Full-stack · Amman",
      body: "I'm Ahmad Nazzal, a full-stack developer based in Amman. I build complete applications — frontend, backend, databases, APIs — focused on business systems that teams can actually operate on.",
    },
    {
      stamp: "LOG · 02",
      phase: "Craft",
      title: "Architecture & product thinking",
      body: "Clean architecture, system design, and end-to-end ownership. I care about how software performs in production — not just how it looks in a demo.",
    },
    {
      stamp: "LOG · 03",
      phase: "Direction",
      title: "Nazzal Business Systems",
      body: "Founder of NBS — my current direction for productized demos and custom operational software. The ecosystem behind the projects showcased here.",
    },
    {
      stamp: "LOG · 04",
      phase: "Experience",
      title: "Technical mentor · MERAKI",
      body: "Technical Mentor & Full-Stack Developer at MERAKI Academy · Jan 2025 – Feb 2026. Mentored 50+ projects — code reviews, frontend architecture, API integration, and debugging.",
    },
  ],

  stackCategories: {
    languages: ["TypeScript", "JavaScript", "Python", "SQL"],
    frontend: [
      "React",
      "Next.js",
      "Tailwind CSS",
      "shadcn/ui",
      "Framer Motion",
      "Three.js",
      "React Three Fiber",
      "GSAP",
      "HTML",
      "CSS",
    ],
    backend: [
      "Node.js",
      "Express.js",
      "Python",
      "Django",
      "REST APIs",
      "Socket.IO",
      "JWT",
      "Zod",
    ],
    databases: ["PostgreSQL", "MongoDB", "Prisma"],
    deployment: ["Docker", "Vercel", "Render"],
    tools: ["Git", "GitHub", "Postman", "Cursor", "VS Code"],
    architecture: [
      "Clean Architecture",
      "REST API Design",
      "Authentication",
      "Authorization",
      "System Design",
      "Responsive Design",
      "Agile / Scrum",
      "Performance Optimization",
    ],
  },

  /** Flat highlights for legacy scroll sections. */
  stack: [
    "TypeScript",
    "React",
    "Next.js",
    "Node.js",
    "Express.js",
    "PostgreSQL",
    "MongoDB",
    "Prisma",
    "Three.js",
    "Docker",
    "Python",
    "Django",
  ],

  workContext:
    "Production-style demos built under Nazzal Business Systems.",

  projects: [
    {
      title: "POS Demo",
      subtitle: "Production-style counter POS",
      description:
        "Counter sales, shifts, receipts, and daily store operations — built to feel like software on a real shop floor.",
      role: "Full-stack developer",
      stack: [
        "Next.js",
        "TypeScript",
        "Tailwind CSS",
        "shadcn/ui",
        "Express.js",
        "PostgreSQL",
        "Prisma",
        "Zustand",
        "TanStack Query",
        "Socket.IO",
      ],
      highlights: [
        "Counter sales flow",
        "Receipts & shifts",
        "Real-time updates",
        "Role-based access",
      ],
      status: "Demo",
      category: "Point of Sale",
      nodeLabel: "POS",
    },
    {
      title: "IMS Demo",
      subtitle: "Inventory Management System",
      description:
        "Products, suppliers, warehouses, and stock movement — inventory control engineered for operational clarity.",
      role: "Full-stack developer",
      stack: [
        "Next.js",
        "TypeScript",
        "Tailwind CSS",
        "Express.js",
        "PostgreSQL",
        "Prisma",
        "React Query",
        "Zod",
      ],
      highlights: [
        "Product catalog",
        "Supplier management",
        "Warehouse tracking",
        "Stock movements",
      ],
      status: "Demo",
      category: "Inventory",
      nodeLabel: "IMS",
    },
    {
      title: "Innovation ERP",
      subtitle: "Modern ERP platform",
      description:
        "Modular ERP foundation for organizations, roles, and permissions — SaaS-ready architecture built to scale.",
      role: "Full-stack developer",
      stack: [
        "Next.js",
        "TypeScript",
        "Express.js",
        "PostgreSQL",
        "Prisma",
        "JWT",
        "Zod",
        "Socket.IO",
        "TanStack Query",
        "Role-based permissions",
        "Multi-tenant architecture",
      ],
      highlights: [
        "Multi-organization",
        "Roles & permissions",
        "Modular architecture",
        "Tenant isolation",
      ],
      status: "SaaS",
      category: "ERP Platform",
      nodeLabel: "ERP",
    },
  ],
} as const;
