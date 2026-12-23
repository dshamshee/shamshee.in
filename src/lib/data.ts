// All portfolio content lives here — edit this file to update the site.

export const profile = {
  name: "Danish Shamshee",
  firstName: "Danish",
  role: "Full Stack Developer",
  tagline: "Crafting type-safe, scalable web experiences with React, Next.js & Node.js.",
  bio: "An MCA graduate shipping real-world products with React, Next.js and Node.js.",
  location: "Patna, India",
  education: "MCA · Parul University",
  availability: "Available for new opportunities",
  currently: "shipping NearLy",
  openTo: "full-time roles",
  email: "danishshamshee@gmail.com",
  phone: "+91 94308 56365",
  phoneHref: "tel:+919430856365",
  github: "https://github.com/dshamshee",
  githubUser: "dshamshee",
  linkedin: "https://www.linkedin.com/in/danish-shamshee",
  linkedinUser: "danish-shamshee",
  site: "https://www.shamshee.in",
  copyrightYear: 2026,
} as const;

export const stats = [
  { value: 5000, suffix: "+", label: "Students onboarded via ERP" },
  { value: 2, prefix: "₹", suffix: " Cr+", label: "Fee transactions processed" },
  { value: 5, suffix: "", label: "Production apps shipped" },
  { value: 24, suffix: "h", label: "Reply time, guaranteed" },
];

export const skillGroups = [
  {
    title: "Frontend",
    blurb: "Interfaces that feel instant.",
    items: ["Next.js", "React", "TypeScript", "JavaScript", "Tailwind CSS", "HTML5"],
  },
  {
    title: "Backend",
    blurb: "APIs, realtime & server logic.",
    items: ["Next.js", "Node.js", "Express.js", "Socket.io"],
  },
  {
    title: "Database",
    blurb: "Data modelled for scale.",
    items: ["MongoDB", "PostgreSQL", "Drizzle ORM"],
  },
  {
    title: "Tools & Platforms",
    blurb: "Shipping, auth, payments & infra.",
    items: ["Git", "GitHub", "Cloudinary", "Razorpay", "JWT", "Zod", "Zustand", "Vercel", "Google Cloud Run", "NextAuth"],
  },
];

export type Project = {
  slug: string;
  name: string;
  subtitle: string;
  blurb?: string;
  description: string;
  bullets: string[];
  tech: string[];
  image: string;
  live?: string;
  liveLabel?: string;
  repo?: string;
  company?: string;
  period?: string;
};

export const experience = {
  company: "Vaastman Solutions",
  role: "Full Stack Developer",
  period: "2025 — 2026",
  intro:
    "Production systems built for companies and clients — shipped, deployed, and serving real users every day.",
};

export const clientWork: Project[] = [
  {
    slug: "college-erp",
    name: "Sant Sandhya Das Mahila College",
    subtitle: "Campus Digitization ERP",
    blurb: "Digitized admissions for 5,000+ students & handled ₹2 Cr+ fee transactions",
    description:
      "Digitized admissions, academics, and fee management for Sant Sandhya Das Mahila College with role-based admin and student portals.",
    bullets: [
      "Multi-step admission workflow with integrated payment gateway",
      "Role-based access control with separate admin & student portals",
    ],
    tech: ["Next.js 16", "React 19", "TypeScript", "PostgreSQL", "Drizzle ORM", "TanStack Query", "BetterAuth", "GetEPay", "Cloudinary", "Tailwind CSS", "Shadcn UI"],
    image: "/previews/college-erp.png",
    live: "https://santsandhyadasmahilacollege.org",
    liveLabel: "santsandhyadasmahilacollege.org",
    company: "Vaastman Solutions",
    period: "2025 — 2026",
  },
  {
    slug: "rds-college",
    name: "Ramdeo Sharda College",
    subtitle: "Campus Informative & Management Portal",
    blurb: "Complete campus portal with admin management",
    description:
      "A full-stack application to manage college campus information and management. Features include course details, admission process, fee structure, events, and more.",
    bullets: [
      "Informative dashboard for courses, admission process, fee structure & events",
      "Admin dashboard for managing college information and operations",
      "News & Events section for latest updates and announcements",
      "Notice section for important information and notifications",
    ],
    tech: ["Next.js 16", "React 19", "MongoDB", "Mongoose", "NextAuth.js", "Cloudinary"],
    image: "/previews/rdscollege.png",
    live: "https://rdscollegesalmari.ac.in",
    liveLabel: "rdscollegesalmari.ac.in",
    company: "Vaastman Solutions",
    period: "2025 — 2026",
  },
  {
    slug: "rfp",
    name: "Manage Proposals with Intelligence",
    subtitle: "Enterprise Proposal Tracking System",
    blurb: "AI-powered RFP & tender lifecycle platform",
    description:
      "An intelligent, full-stack RFP and tender management platform featuring automated PDF data extraction via Google Gemini AI, SHA-256 duplicate document prevention, and end-to-end tender lifecycle tracking.",
    bullets: [
      "AI-powered RFP extraction with Google Gemini — metadata, values & deadlines",
      "Duplicate PDF detection using SHA-256 binary content hashing",
      "Tender lifecycle tracking across technical, commercial & quotation stages",
      "In-memory PDF compression with pdf-lib before Cloudinary raw storage",
      "Internal discussion threads and role-based tracking per tender",
    ],
    tech: ["Next.js 16", "React 19", "TypeScript", "Neon PostgreSQL", "Drizzle ORM", "Google Gemini AI", "TanStack Query", "Tailwind CSS v4", "NextAuth.js", "Cloudinary"],
    image: "/previews/rfpdashboard.png",
    liveLabel: "manage-proposals-with-intelligence.app",
    company: "Freelance Client",
    period: "2026",
  },
];

export const projects: Project[] = [
  {
    slug: "nearly",
    name: "NearLy",
    subtitle: "Real-time Hyperlocal Service Marketplace",
    description:
      "A two-service platform — a Next.js 16 web app on Vercel and an Express + Socket.IO tracking server containerized with Docker on Google Cloud Run, sharing one MongoDB database.",
    bullets: [
      "Geospatial worker discovery within a 5KM radius by profession, price & completeness",
      "Real-time booking with Socket.IO — live GPS broadcasts & proximity-based arrival detection",
      "Razorpay payments with server-side order creation & confirmation per booking",
      "NextAuth role-based routing and OTP email verification using Resend",
    ],
    tech: ["Next.js 16", "Node.js", "Express.js", "MongoDB", "Socket.IO", "NextAuth", "Docker", "Google Cloud Run", "Vercel"],
    image: "/previews/nearly.png",
    live: "https://nearly.id0.uk",
    liveLabel: "nearly.id0.uk",
    repo: "https://github.com/dshamshee/NearLy",
  },
  {
    slug: "wolvenstitch",
    name: "WolvenStitch",
    subtitle: "Full-Stack Clothing E-Commerce",
    description:
      "A scalable MERN-stack e-commerce platform featuring secure JWT authentication, a robust admin dashboard with real-time analytics, and integrated payments.",
    bullets: [
      "Admin dashboard with real-time analytics using Recharts for inventory",
      "Razorpay for secure payments & Cloudinary for optimized media",
      "SWR-driven data fetching for efficient state management",
      "Advanced filtering & search across Men, Women, Kids catalogs",
    ],
    tech: ["React 19", "Express.js", "Node.js", "MongoDB", "Tailwind CSS", "Razorpay", "Cloudinary"],
    image: "/previews/wolvenstitch.png",
    live: "https://e-commerce-blush-iota-63.vercel.app",
    liveLabel: "e-commerce-blush-iota-63.vercel.app",
    repo: "https://github.com/dshamshee/eCommerce",
  },
];

export const navItems = [
  { id: "home", label: "Home" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "activity", label: "Activity" },
  { id: "contact", label: "Contact" },
];

/** Shown in the "Danish in 30 seconds" sheet and the terminal. */
export const highlights = [
  { metric: "5,000+", text: "students onboarded through a college ERP I built — with ₹2 Cr+ in fee payments processed." },
  { metric: "Real-time", text: "NearLy: live GPS tracking with Socket.IO on Google Cloud Run + geospatial MongoDB search." },
  { metric: "AI", text: "RFP platform that extracts tender data from PDFs with Google Gemini and blocks duplicates via SHA-256." },
];

export const topStack = ["Next.js", "React", "TypeScript", "Node.js", "PostgreSQL", "MongoDB", "Socket.IO", "Drizzle ORM"];
