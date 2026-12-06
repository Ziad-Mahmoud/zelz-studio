// ─────────────────────────────────────────────────────────────────────────────
//  SITE CONFIG — the single source of truth for brand, contact and pricing.
//  Change values here, run `npm run build`, and every page + the chatbot update.
//  Anything marked TODO must be replaced with your real details before launch.
// ─────────────────────────────────────────────────────────────────────────────

export const site = {
  name: "ZELZ Studios",
  shortName: "ZELZ",
  legalName: "ZELZ Studios LLC", // TODO: your registered legal entity
  tagline: "Unity games & real-time 3D, shipped honestly.",
  description:
    "ZELZ is an independent Unity development studio building mobile games, PC titles, AR/VR experiences, simulations, 3D configurators and playable ads — with transparent pricing, weekly playable builds and 100% IP ownership for our clients.",
  url: "https://ziad-mahmoud.github.io/zelz-studio", // TODO: switch to your own domain when ready (no trailing slash)
  founded: 2026,
  locale: "en_US",
  email: "ziad99r@gmail.com", // TODO: switch to hello@yourdomain when you have it
  salesEmail: "ziad99r@gmail.com", // TODO
  careersEmail: "ziad99r@gmail.com", // TODO
  phone: "", // optional, e.g. "+1 555 000 0000"
  whatsapp: "", // optional, digits only e.g. "15550000000"
  bookingUrl: "", // TODO: Calendly / Cal.com link for discovery calls
  // Form endpoint (Formspree, Web3Forms, Basin, Getform…). Leave empty to fall back to mailto:.
  formEndpoint: "",
  location: "Remote-first · Serving clients worldwide", // TODO: add city/country when ready
  timezoneNote: "We overlap at least 4 working hours with EU, Middle East and US-East time zones.",
  responseTime: "1 business day",
  estimateTurnaround: "48 hours",
  social: {
    linkedin: "", // TODO e.g. https://www.linkedin.com/company/zelz
    x: "",
    youtube: "",
    artstation: "",
    github: "",
    itch: "",
  },
  // Engine / partner badges. Only list programs you are ACTUALLY part of.
  credentials: [
    // { label: "Unity Certified Professional", url: "" },
  ],
};

// Brand system (also documented on /brand.html)
export const brand = {
  colors: [
    { name: "Spark Orange", hex: "#FF6B35", use: "Primary accent, CTAs, highlights" },
    { name: "Flare", hex: "#FFB347", use: "Gradients, hover glow" },
    { name: "Signal Teal", hex: "#2DD4BF", use: "Secondary accent, success, data" },
    { name: "Night", hex: "#0B0F1A", use: "Background" },
    { name: "Slate", hex: "#141B2D", use: "Surfaces, cards" },
    { name: "Mist", hex: "#E6EAF2", use: "Body text on dark" },
  ],
  fonts: { display: "Space Grotesk", body: "Inter" },
  voice: [
    ["Honest over hype", "We give ranges, assumptions and risks — never a lowball number to win the deal."],
    ["Plain language", "Explain tech in business terms. No jargon unless the client uses it first."],
    ["Builder's confidence", "Show playable proof instead of adjectives. 'Here's the build' beats 'world-class'."],
    ["Warm, never casual about deadlines", "Friendly tone, precise commitments."],
  ],
};

// ─── PRICING MODEL ───────────────────────────────────────────────────────────
// Blended hourly rate across the team (dev + art + QA + PM). Every price range
// on the site and in the chatbot is hours × these numbers, so keep them honest.
export const pricing = {
  currency: "USD",
  symbol: "$",
  rateLow: 30,
  rateHigh: 45,
  productiveHoursPerPersonWeek: 30,
  discoverySprint: { price: 1500, weeks: "1–2", creditedToProject: true },
  pilotSprint: { priceFrom: 4000, weeks: 2 },
  dedicatedDevMonthly: { low: 4200, high: 6800 },
  liveOpsRetainerFrom: 2500,
  depositPercent: 25,
  warrantyDays: 60,
  foundingClient: { discountPercent: 15, slots: 5 }, // honest startup hook
};

// Team / core roles.
// While `name` is empty, a card shows the ROLE with an illustrated avatar — honest
// and still polished. When a real person fills the role, add `name`, `photo`
// (a file in src/assets/img/team/, e.g. "ziad.jpg") and `linkedin`; the card then
// shows their name and photo automatically. Never add invented people.
export const team = [
  {
    name: "",
    photo: "",
    role: "Founder · Lead Unity Engineer",
    focus: "Architecture & delivery",
    bio: "Designs the architecture, owns delivery and talks to every client directly — from the first call to launch day.",
    linkedin: "",
    icon: "code",
    colors: ["#FF6B35", "#FFB347"],
  },
  {
    name: "",
    photo: "",
    role: "Technical Artist",
    focus: "Shaders, VFX & performance",
    bio: "Lighting, shaders, VFX and performance budgets — making things look great at 60 fps on real devices.",
    linkedin: "",
    icon: "brush",
    colors: ["#2DD4BF", "#38BDF8"],
  },
  {
    name: "",
    photo: "",
    role: "Game Designer · Producer",
    focus: "Design, economy & your day-to-day contact",
    bio: "Turns ideas into core loops, economies and milestone plans, and keeps you updated every week.",
    linkedin: "",
    icon: "target",
    colors: ["#A78BFA", "#F472B6"],
  },
];

// Only add REAL client quotes (with permission). The section hides itself while empty.
export const testimonials = [
  // { quote: "…", name: "Jane Doe", role: "CEO, Company", url: "" },
];

// Nav
export const nav = [
  { href: "services.html", label: "Services" },
  { href: "industries.html", label: "Industries" },
  { href: "portfolio.html", label: "Work" },
  { href: "pricing.html", label: "Pricing" },
  { href: "process.html", label: "Process" },
  { href: "blog.html", label: "Insights" },
  { href: "about.html", label: "About" },
];
