// Zero-dependency static site generator.  `node build.mjs`  →  ./dist
import { mkdirSync, writeFileSync, cpSync, rmSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

import { site, brand, pricing, team, testimonials, nav } from "./src/config.mjs";
import { services, categories } from "./src/content/services.mjs";
import { industries } from "./src/content/industries.mjs";
import { portfolio } from "./src/content/portfolio.mjs";
import { articles } from "./src/content/articles.mjs";
import { buildFaq } from "./src/content/faq.mjs";
import { icon, logoMark } from "./src/icons.mjs";

const require = createRequire(import.meta.url);
const Est = require("./src/assets/js/estimator.js");
const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, "dist");
const YEAR = new Date().getFullYear();

// ───────── helpers ─────────
const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const svc = (slug) => services.find((s) => s.slug === slug);
const money = (v) => Est.money(v, pricing);
function priceOf(slug) {
  const s = svc(slug);
  if (!s) return "";
  if (s.priceText === "dedicatedDev") return `${money(pricing.dedicatedDevMonthly.low)}–${money(pricing.dedicatedDevMonthly.high)}/mo`;
  if (s.priceText === "liveOps") return `from ${money(pricing.liveOpsRetainerFrom)}/mo`;
  return Est.baseline(s, pricing).costText;
}
function timeOf(slug) {
  const s = svc(slug);
  if (!s || !s.hours) return s && s.priceText === "dedicatedDev" ? "Month-to-month" : "Ongoing";
  return Est.baseline(s, pricing).weeksText;
}
const faq = buildFaq(site, pricing, priceOf, timeOf);
const fromPrice = (slug) => { const s = svc(slug); return s && s.hours ? money(Est.baseline(s, pricing).cost[0]) : priceOf(slug); };
// Illustrated brand avatar (not a person) used until a real photo is added for a role.
function avatarArt(m, i) {
  const id = "av" + i;
  const [a, b] = m.colors || ["#FF6B35", "#FFB347"];
  const ink = "#0B0F1A";
  const acc = [
    // headset
    `<path d="M26 33a14 14 0 0 1 28 0" fill="none" stroke="#fff" stroke-opacity=".92" stroke-width="3" stroke-linecap="round"/><rect x="22.5" y="30" width="6" height="10" rx="3" fill="#fff"/><rect x="51.5" y="30" width="6" height="10" rx="3" fill="#fff"/>`,
    // beanie
    `<path d="M26.5 31.5a13.5 13.5 0 0 1 27 0z" fill="#fff" fill-opacity=".95"/><rect x="25.5" y="29.5" width="29" height="4.5" rx="2.25" fill="#fff"/><circle cx="40" cy="17" r="3.2" fill="#fff"/>`,
    // glasses
    `<rect x="30" y="29.5" width="8.5" height="6" rx="2.5" fill="none" stroke="#fff" stroke-width="2"/><rect x="41.5" y="29.5" width="8.5" height="6" rx="2.5" fill="none" stroke="#fff" stroke-width="2"/><path d="M38.5 32h3" stroke="#fff" stroke-width="2"/>`,
  ][i % 3];
  return `<svg viewBox="0 0 80 80" role="img" aria-label="Illustrated avatar for ${esc(m.role)}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="80" height="80" rx="22" fill="url(#${id})"/><circle cx="64" cy="14" r="22" fill="#fff" fill-opacity=".12"/><circle cx="12" cy="74" r="16" fill="#fff" fill-opacity=".08"/><path d="M13 80c1.5-16 12.5-25 27-25s25.5 9 27 25z" fill="${ink}" fill-opacity=".9"/><circle cx="40" cy="33" r="13" fill="${ink}" fill-opacity=".9"/>${acc}</svg>`;
}
function teamCard(m, i) {
  const media = m.photo
    ? `<img src="{{root}}assets/img/team/${esc(m.photo)}" alt="${esc(m.name || m.role)}" width="80" height="80" loading="lazy">`
    : avatarArt(m, i);
  return `<div class="card team-card reveal"><div class="avatar">${media}<span class="avatar-badge">${icon(m.icon || "spark")}</span></div><h3>${esc(m.name || m.role)}</h3><div class="small" style="color:var(--teal);margin-bottom:10px">${esc(m.name ? m.role : m.focus || "")}</div><p>${esc(m.bio)}</p>${m.linkedin ? `<a class="small" href="${esc(m.linkedin)}" target="_blank" rel="noopener">LinkedIn →</a>` : ""}</div>`;
}
const fmtDate = (d) => new Date(d + "T00:00:00Z").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
const mailto = (subject) => `mailto:${site.salesEmail}?subject=${encodeURIComponent(subject)}`;
const bookHref = (r) => site.bookingUrl || `${r}contact.html`;

function write(path, html) {
  const full = join(OUT, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, html);
}

// Generative SVG cover for portfolio cards (no stock images needed)
function cover(p) {
  const [a, b] = p.colors;
  const id = "g" + p.id.replace(/[^a-z0-9]/gi, "");
  let shapes = "";
  const seed = [...p.id].reduce((s, c) => s + c.charCodeAt(0), 0);
  const rnd = (i) => { const x = Math.sin(seed * 9.1 + i * 7.7) * 10000; return x - Math.floor(x); };
  if (p.shape === "waves") for (let i = 0; i < 7; i++) shapes += `<path d="M0 ${150 + i * 22} Q 100 ${120 + i * 22 + rnd(i) * 40} 200 ${150 + i * 22} T 400 ${150 + i * 22}" stroke="#fff" stroke-opacity="${0.08 + i * 0.03}" stroke-width="2" fill="none"/>`;
  if (p.shape === "grid") { for (let x = 0; x <= 400; x += 25) shapes += `<path d="M${x} 0V250" stroke="#fff" stroke-opacity=".07"/>`; for (let y = 0; y <= 250; y += 25) shapes += `<path d="M0 ${y}H400" stroke="#fff" stroke-opacity=".07"/>`; for (let i = 0; i < 8; i++) shapes += `<rect x="${Math.floor(rnd(i) * 15) * 25 + 25}" y="${Math.floor(rnd(i + 20) * 8) * 25 + 25}" width="25" height="25" fill="#fff" fill-opacity="${0.08 + rnd(i + 3) * 0.2}"/>`; }
  if (p.shape === "rings") for (let i = 1; i < 9; i++) shapes += `<circle cx="300" cy="70" r="${i * 26}" stroke="#fff" stroke-opacity="${0.22 - i * 0.02}" fill="none" stroke-width="1.5"/>`;
  if (p.shape === "orbits") for (let i = 0; i < 5; i++) shapes += `<ellipse cx="200" cy="125" rx="${60 + i * 34}" ry="${22 + i * 12}" transform="rotate(${-18 + i * 6} 200 125)" stroke="#fff" stroke-opacity=".18" fill="none"/><circle cx="${200 + (60 + i * 34) * Math.cos(i)}" cy="${125 + (22 + i * 12) * Math.sin(i)}" r="${4 + i}" fill="#fff" fill-opacity=".7"/>`;
  if (p.shape === "burst") for (let i = 0; i < 36; i++) { const ang = (i / 36) * Math.PI * 2; const r1 = 30 + rnd(i) * 20, r2 = 90 + rnd(i + 50) * 110; shapes += `<path d="M${200 + Math.cos(ang) * r1} ${125 + Math.sin(ang) * r1}L${200 + Math.cos(ang) * r2} ${125 + Math.sin(ang) * r2}" stroke="#fff" stroke-opacity="${0.1 + rnd(i + 9) * 0.25}" stroke-width="2" stroke-linecap="round"/>`; }
  if (p.shape === "leaves") for (let i = 0; i < 14; i++) { const x = rnd(i) * 400, y = rnd(i + 30) * 250, s = 14 + rnd(i + 60) * 26; shapes += `<path d="M${x} ${y}q${s} -${s} ${s * 2} 0q-${s} ${s} -${s * 2} 0z" fill="#fff" fill-opacity="${0.08 + rnd(i + 2) * 0.18}" transform="rotate(${rnd(i + 5) * 90} ${x} ${y})"/>`; }
  return `<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(p.title)} cover art"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><radialGradient id="${id}v" cx=".3" cy=".2" r="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0b0f1a" stop-opacity=".75"/></radialGradient></defs><rect width="400" height="250" fill="url(#${id})"/>${shapes}<rect width="400" height="250" fill="url(#${id}v)"/><text x="24" y="226" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="30" fill="#fff" letter-spacing="-1">${esc(p.title)}</text></svg>`;
}

// ───────── layout ─────────
function layout({ path, title, description, body, schema = [], ogType = "website", noindex = false }) {
  const depth = path.split("/").length - 1;
  // 404 can be served at any URL depth, so it uses absolute links; other pages use relative ones
  const r = path === "404.html" ? site.url + "/" : depth ? "../".repeat(depth) : "";
  const canonical = `${site.url}/${path === "index.html" ? "" : path}`;
  const fullTitle = path === "index.html" ? title : `${title} | ${site.name}`;
  const navHtml = nav.map((n) => `<a href="${r}${n.href}"${path === n.href || (n.href === "services.html" && path.startsWith("services/")) || (n.href === "blog.html" && path.startsWith("blog/")) ? ' aria-current="page"' : ""}>${n.label}</a>`).join("");
  const socials = Object.entries(site.social).filter(([, v]) => v).map(([k, v]) => `<a href="${esc(v)}" target="_blank" rel="noopener" aria-label="${k}">${icon(k)}</a>`).join("");
  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": site.url + "/#org",
    name: site.name,
    legalName: site.legalName,
    url: site.url,
    logo: site.url + "/assets/img/logo-mark.svg",
    image: site.url + "/assets/img/og-image.svg",
    description: site.description,
    email: site.email,
    foundingDate: String(site.founded),
    areaServed: "Worldwide",
    priceRange: `${money(Est.baseline(svc("playable-ads"), pricing).cost[0])}–${money(Est.baseline(svc("pc-console-games"), pricing).cost[1])}`,
    knowsAbout: ["Unity", "Game development", "Augmented reality", "Virtual reality", "Digital twins", "Playable ads", "WebGL", "Serious games"],
    sameAs: Object.values(site.social).filter(Boolean),
  };
  const schemas = [orgSchema, ...schema].map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join("\n");

  return `<!doctype html>
<html lang="en" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
${noindex ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<meta name="theme-color" content="#0B0F1A">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${site.url}/assets/img/og-image.png">
<meta property="og:locale" content="${site.locale}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(fullTitle)}">
<meta name="twitter:description" content="${esc(description)}">
<link rel="icon" href="${r}assets/img/favicon.svg" type="image/svg+xml">
<link rel="manifest" href="${r}site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${r}assets/css/styles.css">
<link rel="alternate" type="application/rss+xml" title="${esc(site.name)} Insights" href="${r}feed.xml">
${schemas}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="container header-inner">
    <a class="logo" href="${r}index.html" aria-label="${esc(site.name)} home">${logoMark("lmh")}<span>${esc(site.shortName)}<small>Studios</small></span></a>
    <button class="nav-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="site-nav">${icon("menu")}</button>
    <nav class="nav" id="site-nav" aria-label="Main">${navHtml}<a class="btn btn-primary btn-sm" href="${r}contact.html">Get an estimate</a></nav>
  </div>
</header>
<main id="main">
${body.replace(/\{\{root\}\}/g, r)}
</main>
<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div>
        <a class="logo" href="${r}index.html">${logoMark("lmf")}<span>${esc(site.shortName)}<small>Studios</small></span></a>
        <p class="muted small" style="margin-top:16px;max-width:34ch">${esc(site.tagline)} Unity development for games, XR, simulation and interactive 3D.</p>
        <p class="small"><a href="mailto:${site.email}">${site.email}</a></p>
        ${socials ? `<div class="socials">${socials}</div>` : ""}
      </div>
      <div><h4>Games</h4><ul>${services.filter((s) => s.category === "Games").slice(0, 6).map((s) => `<li><a href="${r}services/${s.slug}.html">${s.name}</a></li>`).join("")}</ul></div>
      <div><h4>XR & Enterprise</h4><ul>${services.filter((s) => ["XR", "Enterprise & 3D", "Marketing"].includes(s.category)).slice(0, 7).map((s) => `<li><a href="${r}services/${s.slug}.html">${s.name}</a></li>`).join("")}</ul></div>
      <div><h4>Studio</h4><ul><li><a href="${r}about.html">About & mission</a></li><li><a href="${r}process.html">How we work</a></li><li><a href="${r}portfolio.html">Work</a></li><li><a href="${r}industries.html">Industries</a></li><li><a href="${r}careers.html">Careers</a></li><li><a href="${r}brand.html">Brand & press kit</a></li></ul></div>
      <div><h4>Resources</h4><ul><li><a href="${r}pricing.html">Pricing & estimator</a></li><li><a href="${r}faq.html">FAQ</a></li><li><a href="${r}blog.html">Insights</a></li><li><a href="${r}contact.html">Contact</a></li><li><a href="${r}privacy.html">Privacy</a></li><li><a href="${r}terms.html">Terms</a></li></ul></div>
    </div>
    <div class="footer-bottom"><span>© ${YEAR} ${esc(site.legalName)}. All rights reserved.</span><span>Unity is a trademark of Unity Technologies. We are an independent studio.</span></div>
  </div>
</footer>
<script src="${r}assets/js/estimator.js" defer></script>
<script src="${r}assets/js/kb.js" defer></script>
<script src="${r}assets/js/main.js" defer></script>
<script src="${r}assets/js/chatbot.js" defer></script>
</body>
</html>`;
}

// ───────── shared blocks ─────────
const ctaBand = (title = "Have an idea? Get an honest estimate in 48 hours.", text = "Tell us what you want to build. You'll get a written range, the assumptions behind it, and the risks we see — free, no obligation, NDA on request.") => `
<section class="section tight"><div class="container"><div class="cta-band reveal">
  <div><h2>${title}</h2><p>${text}</p></div>
  <div class="btn-row" style="justify-content:flex-end"><a class="btn btn-primary" href="{{root}}contact.html">Start your estimate ${icon("arrow")}</a><button class="btn btn-ghost" data-open-chat>Ask the assistant</button></div>
</div></div></section>`;

const promises = [
  ["eye", "Weekly playable builds", "See real progress every week — not slides. Spot problems while they're cheap to fix."],
  ["lock", "You own 100% of the IP", "Code, art source files and IP are yours on payment. Repo access from day one."],
  ["wallet", "Pay per milestone", `${pricing.depositPercent}% deposit, then pay only for milestones you've played and approved.`],
  ["file", "Honest, written estimates", "Ranges with assumptions and risks listed. No lowball quotes, no surprise invoices."],
  ["shield", `${pricing.warrantyDays}-day warranty`, "Any bug in delivered scope after launch is fixed free of charge."],
  ["refresh", "Leave at any milestone", "Month-to-month terms. If we're not the right fit, you leave with everything built so far."],
];
const promiseGrid = () => `<div class="promise-grid reveal">${promises.map(([i, t, d]) => `<div class="promise"><h3>${icon(i)}${t}</h3><p>${d}</p></div>`).join("")}</div>`;

const serviceCard = (s) => `
<a class="card reveal" href="{{root}}services/${s.slug}.html" data-cat="${esc(s.category)}">
  <div class="icon">${icon(s.icon)}</div>
  <h3>${s.name}</h3>
  <p>${s.short}</p>
  <div class="meta"><span>${s.hours ? "From" : "Pricing"}</span><b>${s.hours ? fromPrice(s.slug) : priceOf(s.slug)}</b></div>
</a>`;

const workCard = (p) => `
<article class="work-card reveal" data-cat="${esc(p.category)}">
  <div class="work-cover">${cover(p)}<span class="tag">${esc(p.status)}</span></div>
  <div class="work-body">
    <h3>${esc(p.title)}</h3>
    <div class="plat">${p.platforms.join(" · ")}</div>
    <p>${esc(p.summary)}</p>
    <details><summary>Build goals & stack</summary><ul class="ticks small" style="margin-top:10px">${p.goals.map((g) => `<li>${esc(g)}</li>`).join("")}</ul><div class="stack-row">${p.stack.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div><p class="small" style="margin-top:12px"><a href="{{root}}services/${p.service}.html">Related service →</a></p></details>
  </div>
</article>`;

const postCard = (a) => `
<a class="card post-card reveal" href="{{root}}blog/${a.slug}.html">
  <div class="cat">${esc(a.category)}</div>
  <h3>${esc(a.title)}</h3>
  <p>${esc(a.description)}</p>
  <div class="meta"><span>${fmtDate(a.date)}</span><span>${a.readMins} min read</span></div>
</a>`;

const faqList = (items) => `<div class="faq">${items.map((f) => `<details><summary>${esc(f.q)}</summary><div><p>${esc(f.a)}</p></div></details>`).join("")}</div>`;
const faqSchema = (items) => ({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) });
const crumbs = (list) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: list.map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${site.url}/${url}` })) });

const stackGroups = [
  ["Engine & core", ["Unity 6 LTS", "C# / .NET", "URP", "HDRP", "DOTS / ECS", "Burst & Jobs", "Addressables", "Input System"]],
  ["Graphics & content", ["Shader Graph", "VFX Graph", "Cinemachine", "Timeline", "Blender", "Substance 3D", "Spine", "Figma"]],
  ["XR", ["AR Foundation", "ARKit / ARCore", "XR Interaction Toolkit", "OpenXR", "Meta XR SDK", "PolySpatial (visionOS)"]],
  ["Multiplayer & backend", ["Netcode for GameObjects", "Photon Fusion", "Mirror / FishNet", "Unity Gaming Services", "PlayFab", "Nakama", "Firebase"]],
  ["Monetization & analytics", ["Unity IAP", "AppLovin MAX", "LevelPlay", "AdMob", "GameAnalytics", "Firebase Analytics", "AppsFlyer"]],
  ["Pipeline & quality", ["Git LFS / Unity VCS", "Unity Build Automation", "GitHub Actions", "Unit & play-mode tests", "Crashlytics", "Jira / Linear"]],
];
const stackBlock = () => `<div class="grid grid-3">${stackGroups.map(([g, items]) => `<div class="card reveal"><h3>${g}</h3><div class="stack-row" style="margin-top:8px">${items.map((t) => `<span class="chip">${t}</span>`).join("")}</div></div>`).join("")}</div>`;

const processSteps = [
  ["Free scoping call", "30 minutes with a senior developer. We listen, ask hard questions, and tell you honestly whether we're the right fit.", "Day 1"],
  ["Written estimate", `A range, the assumptions behind it, the risks we see, and a recommended first step — within ${site.estimateTurnaround}.`, `Within ${site.estimateTurnaround}`],
  ["Discovery sprint", `Design doc, technical architecture, risk register, milestone plan and a fixed or capped quote. ${money(pricing.discoverySprint.price)}, credited to the build.`, `${pricing.discoverySprint.weeks} weeks`],
  ["Production sprints", "Two-week sprints, a playable build every week, Friday written updates, and a live budget burn-up.", "Most of the project"],
  ["QA & launch", "Real-device testing, performance budgets, store compliance and submission. We stay on call through launch week.", "2–6 weeks"],
  ["Warranty & growth", `${pricing.warrantyDays}-day bug warranty, then optional live ops: events, updates, SDK upgrades and A/B tests.`, "Ongoing"],
];

// ───────── pages ─────────
const pages = [];
const page = (p) => pages.push(p);

// HOME
{
  const featured = ["mobile-game-development", "vr-development", "ar-app-development", "training-simulations", "3d-product-configurators", "playable-ads", "pc-console-games", "digital-twins"];
  const ex = Est.estimate(svc("mobile-game-development"), { scope: "mvp", platforms: 2, art: "stylized" }, pricing);
  page({
    path: "index.html",
    title: `${site.name} — Unity Game Development & Real-time 3D Studio`,
    description: site.description,
    schema: [{ "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: site.url }],
    body: `
<section class="hero">
  <canvas id="embers" aria-hidden="true"></canvas>
  <div class="container hero-grid">
    <div>
      <div class="pill"><b>NEW</b> Founding-client program: ${pricing.foundingClient.discountPercent}% off for our first ${pricing.foundingClient.slots} partners</div>
      <h1>We build <span class="grad-text">Unity games & real-time 3D</span> — and tell you the truth about cost.</h1>
      <p class="lead">Mobile and PC games, AR/VR, training simulations, 3D configurators and playable ads. Weekly playable builds, milestone payments and 100% IP ownership — from a senior team you talk to directly.</p>
      <div class="btn-row"><a class="btn btn-primary" href="contact.html">Get a free estimate ${icon("arrow")}</a><button class="btn btn-ghost" data-open-chat>${icon("chat")} Ask about pricing</button></div>
      <ul class="hero-checks"><li>${icon("check")}NDA before the first call</li><li>${icon("check")}Reply within ${site.responseTime}</li><li>${icon("check")}Estimate in ${site.estimateTurnaround}</li></ul>
    </div>
    <aside class="quote-card reveal" aria-label="Example estimate">
      <h3><span class="live-dot"></span> Example estimate</h3>
      <div class="row"><span>Project</span><b>Casual mobile game</b></div>
      <div class="row"><span>Scope</span><b>MVP, stylized art</b></div>
      <div class="row"><span>Platforms</span><b>iOS + Android</b></div>
      <div class="row"><span>Team</span><b>${ex.team} people</b></div>
      <div class="row"><span>Timeline</span><b>${ex.weeksText}</b></div>
      <div class="total"><span class="muted small">Honest range</span><b class="grad-text">${ex.costText}</b></div>
      <p class="small muted" style="margin:14px 0 0">Ranges include QA, store submission and a 15% schedule buffer. <a href="pricing.html">Try the estimator →</a></p>
    </aside>
  </div>
</section>

<section class="trust-strip"><div class="container trust-grid">
  <div class="trust-item"><b>Weekly</b><span>playable builds you can test</span></div>
  <div class="trust-item"><b>100%</b><span>code & IP ownership on payment</span></div>
  <div class="trust-item"><b>${pricing.warrantyDays} days</b><span>post-launch bug warranty</span></div>
  <div class="trust-item"><b>20+</b><span>platforms from one Unity codebase</span></div>
</div></section>

<section class="section"><div class="container">
  <div class="section-head"><div class="eyebrow">What we build</div><h2>Everything Unity can ship — built by one accountable team.</h2><p class="lead">From a 15-second playable ad to a multi-year live game. Every service page shows real price ranges and timelines.</p></div>
  <div class="grid grid-4">${featured.map((s) => serviceCard(svc(s))).join("")}</div>
  <p style="margin-top:28px"><a class="btn btn-ghost" href="services.html">See all ${services.length} services ${icon("arrow")}</a></p>
</div></section>

<section class="section alt"><div class="container">
  <div class="section-head center"><div class="eyebrow">Our promises, in writing</div><h2>We're a young studio. So we remove the risk, not ask for faith.</h2><p class="lead">These aren't marketing lines — they're clauses in our contract.</p></div>
  ${promiseGrid()}
</div></section>

<section class="section"><div class="container split">
  <div class="reveal">
    <div class="eyebrow">How we work</div>
    <h2>From idea to launch, with no black box.</h2>
    <p class="lead">You see the work every week, you know where the budget is, and you hear bad news the day we do.</p>
    <ul class="ticks">${processSteps.slice(0, 5).map(([t, d]) => `<li><b>${t}.</b> <span class="muted">${d}</span></li>`).join("")}</ul>
    <a class="btn btn-ghost" href="process.html">Our full process ${icon("arrow")}</a>
  </div>
  <div class="grid grid-2 reveal">
    ${industries.slice(0, 6).map((i) => `<div class="card"><div class="icon teal">${icon(i.icon)}</div><h3 style="font-size:1rem">${i.name}</h3><p class="small" style="margin:0">${i.offer}</p></div>`).join("")}
  </div>
</div></section>

<section class="section alt"><div class="container">
  <div class="section-head"><div class="eyebrow">Work & R&D</div><h2>Proof you can play.</h2><p class="lead">One demo per Unity vertical, built to prove our pipeline. Ask for a build on your own device.</p></div>
  <div class="grid grid-3">${portfolio.slice(0, 3).map(workCard).join("")}</div>
  <p style="margin-top:28px"><a class="btn btn-ghost" href="portfolio.html">View all work ${icon("arrow")}</a></p>
</div></section>

${testimonials.length ? `<section class="section"><div class="container"><div class="section-head"><div class="eyebrow">Clients</div><h2>What clients say</h2></div><div class="grid grid-3">${testimonials.map((t) => `<figure class="card reveal"><blockquote style="margin:0 0 16px;color:#fff">“${esc(t.quote)}”</blockquote><figcaption class="small muted"><b style="color:#fff">${esc(t.name)}</b><br>${esc(t.role)}</figcaption></figure>`).join("")}</div></div></section>` : ""}

<section class="section"><div class="container">
  <div class="section-head"><div class="eyebrow">Our stack</div><h2>Production-grade tools, chosen for your project — not our habits.</h2></div>
  ${stackBlock()}
</div></section>

<section class="section alt"><div class="container">
  <div class="section-head"><div class="eyebrow">Insights</div><h2>Straight answers before you spend a cent.</h2></div>
  <div class="grid grid-3">${articles.slice(0, 3).map(postCard).join("")}</div>
</div></section>
${ctaBand()}`,
  });
}

// SERVICES INDEX
page({
  path: "services.html",
  title: "Unity Development Services — Games, AR/VR, Simulation & 3D",
  description: `All ${services.length} Unity services we offer, with honest price ranges and timelines: mobile, PC & console games, AR, VR, training simulations, digital twins, configurators, playable ads and more.`,
  schema: [crumbs([["Home", ""], ["Services", "services.html"]])],
  body: `
<section class="page-hero"><div class="container">
  <div class="eyebrow">Services</div><h1>Everything Unity can deliver.</h1>
  <p class="lead">Every service shows a real starting price and timeline. Prices are calculated from team-hours × our ${money(pricing.rateLow)}–${money(pricing.rateHigh)}/hour blended rate — the same formula our estimator uses.</p>
  <div class="filter-bar" role="group" aria-label="Filter services" data-filter="#svc-grid"><button class="chip" aria-pressed="true" data-f="all">All</button>${categories.map((c) => `<button class="chip" aria-pressed="false" data-f="${esc(c)}">${c}</button>`).join("")}</div>
</div></section>
<section class="section tight" style="padding-top:0"><div class="container"><div class="grid grid-3" id="svc-grid">${services.map(serviceCard).join("")}</div></div></section>
${ctaBand("Not sure which service fits?", "Describe the outcome you want — more installs, faster training, more sales — and we'll recommend the simplest thing that gets you there, even if it isn't the biggest project.")}`,
});

// SERVICE DETAIL PAGES
for (const s of services) {
  const b = s.hours ? Est.baseline(s, pricing) : null;
  const relatedWork = portfolio.filter((p) => p.service === s.slug);
  const relatedInd = industries.filter((i) => i.services.includes(s.slug));
  const faqs = s.faqs.map(([q, a]) => ({ q, a }));
  page({
    path: `services/${s.slug}.html`,
    title: s.seoTitle,
    description: `${s.short} Typical cost ${priceOf(s.slug)}, timeline ${timeOf(s.slug)}. Transparent pricing, weekly builds, 100% IP ownership.`,
    schema: [
      { "@context": "https://schema.org", "@type": "Service", name: s.name, serviceType: s.name, description: s.intro, provider: { "@id": site.url + "/#org" }, areaServed: "Worldwide", offers: b ? { "@type": "AggregateOffer", priceCurrency: pricing.currency, lowPrice: b.cost[0], highPrice: b.cost[1] } : undefined },
      faqSchema(faqs),
      crumbs([["Home", ""], ["Services", "services.html"], [s.name, `services/${s.slug}.html`]]),
    ],
    body: `
<section class="page-hero"><div class="container split top">
  <div>
    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="{{root}}index.html">Home</a> / <a href="{{root}}services.html">Services</a> / ${s.name}</nav>
    <div class="eyebrow">${s.category}</div>
    <h1>${s.name}</h1>
    <p class="lead">${s.intro}</p>
    <div class="btn-row"><a class="btn btn-primary" href="{{root}}contact.html?service=${s.slug}">Get an estimate ${icon("arrow")}</a><button class="btn btn-ghost" data-open-chat data-chat-topic="${s.slug}">${icon("chat")} Estimate in chat</button></div>
  </div>
  <aside class="quote-card reveal">
    <h3>${icon("wallet")} Typical investment</h3>
    <div class="row"><span>Price range</span><b>${priceOf(s.slug)}</b></div>
    <div class="row"><span>Timeline</span><b>${timeOf(s.slug)}</b></div>
    ${b ? `<div class="row"><span>Team size</span><b>${b.team} people</b></div><div class="row"><span>Effort</span><b>${s.hours[0].toLocaleString()}–${s.hours[1].toLocaleString()} team-hours</b></div>` : ""}
    <div class="row"><span>Unit</span><b>${s.unit}</b></div>
    <p class="small muted" style="margin:14px 0 0">${b ? "Baseline: first release, one platform, stylized art. Multiplayer, extra platforms and premium art change the range — the estimator shows how." : "Billed monthly with transparent time reports."}</p>
  </aside>
</div></section>

<section class="section tight"><div class="container grid grid-2">
  <div class="card reveal"><h2 style="font-size:1.4rem">What we build</h2><ul class="ticks">${s.useCases.map((u) => `<li>${u}</li>`).join("")}</ul></div>
  <div class="card reveal"><h2 style="font-size:1.4rem">What you get</h2><ul class="ticks">${s.deliverables.map((u) => `<li>${u}</li>`).join("")}</ul></div>
</div></section>

<section class="section tight"><div class="container">
  <h2 style="font-size:1.5rem">Technology</h2>
  <div class="stack-row">${s.stack.map((t) => `<span class="chip ember">${t}</span>`).join("")}</div>
</div></section>

${relatedInd.length ? `<section class="section tight"><div class="container"><h2 style="font-size:1.5rem">Who this is for</h2><div class="grid grid-3">${relatedInd.map((i) => `<div class="card reveal"><div class="icon teal">${icon(i.icon)}</div><h3>${i.name}</h3><p>${i.pain}</p><p class="small" style="color:var(--flare);margin:0"><b>First step:</b> ${i.hook}</p></div>`).join("")}</div></div></section>` : ""}

${relatedWork.length ? `<section class="section tight"><div class="container"><h2 style="font-size:1.5rem">Related work</h2><div class="grid grid-3">${relatedWork.map(workCard).join("")}</div></div></section>` : ""}

<section class="section tight"><div class="container"><h2 style="font-size:1.5rem">Our guarantees</h2>${promiseGrid()}</div></section>

<section class="section tight"><div class="container" style="max-width:860px"><h2 style="font-size:1.5rem">Questions about ${s.name.toLowerCase()}</h2>${faqList(faqs)}<p class="small muted" style="margin-top:16px">More answers on the <a href="{{root}}faq.html">FAQ page</a>.</p></div></section>
${ctaBand(`Planning a ${s.name.toLowerCase()} project?`)}`,
  });
}

// INDUSTRIES
page({
  path: "industries.html",
  title: "Industries We Serve — Unity Solutions by Sector",
  description: "Unity games, XR, simulation and 3D solutions for publishers, startups, brands, education, healthcare, industry, real estate, retail, museums and public safety.",
  schema: [crumbs([["Home", ""], ["Industries", "industries.html"]])],
  body: `
<section class="page-hero"><div class="container"><div class="eyebrow">Industries</div><h1>Real-time 3D for every sector that needs to engage, train or sell.</h1><p class="lead">Unity isn't just for games. Here's where it creates measurable value — and the low-risk first step we offer each sector.</p></div></section>
<section class="section tight" style="padding-top:0"><div class="container"><div class="grid grid-2">
${industries.map((i) => `<article class="card reveal" id="${i.slug}">
  <div class="icon">${icon(i.icon)}</div>
  <h2 style="font-size:1.35rem">${i.name}</h2>
  <p><b style="color:#fff">The problem:</b> ${i.pain}</p>
  <p><b style="color:#fff">What we build:</b> ${i.offer}</p>
  <div class="notice" style="margin:4px 0 16px">${icon("target")}<span><b>Low-risk first step:</b> ${i.hook}</span></div>
  <div class="stack-row">${i.services.map((sl) => `<a class="chip" href="{{root}}services/${sl}.html">${svc(sl).name}</a>`).join("")}</div>
</article>`).join("")}
</div></div></section>
${ctaBand("Your industry isn't listed?", "If people need to see, practice, explore or play something, Unity can probably deliver it. Tell us the problem — we'll tell you honestly if real-time 3D is the right answer.")}`,
});

// PORTFOLIO
page({
  path: "portfolio.html",
  title: "Work & R&D Portfolio — Unity Games, XR & 3D",
  description: "Playable demos across mobile games, VR training, AR, WebGL configurators, multiplayer, digital twins, playable ads and installations.",
  schema: [crumbs([["Home", ""], ["Work", "portfolio.html"]])],
  body: `
<section class="page-hero"><div class="container"><div class="eyebrow">Work</div><h1>Proof you can play.</h1><p class="lead">We'd rather show you a build than a showreel. Each project below targets a different Unity vertical, with measurable build goals.</p>
<div class="notice">${icon("info")}<span><b>Full transparency:</b> we're a new studio. Projects marked “Internal R&D demo” are our own builds made to prove our pipeline — not client work. Client case studies are added here as they launch (with permission). Ask us for a test build on your own device.</span></div>
<div class="filter-bar" role="group" aria-label="Filter work" data-filter="#work-grid"><button class="chip" aria-pressed="true" data-f="all">All</button>${[...new Set(portfolio.map((p) => p.category))].map((c) => `<button class="chip" aria-pressed="false" data-f="${esc(c)}">${c}</button>`).join("")}</div>
</div></section>
<section class="section tight" style="padding-top:0"><div class="container"><div class="grid grid-3" id="work-grid">${portfolio.map(workCard).join("")}</div></div></section>
${ctaBand("Want a demo on your own device?", "We'll send a test build (TestFlight, APK, Quest or web link) of the demo closest to your project.")}`,
});

// PRICING
{
  const engagement = [
    ["Discovery sprint", money(pricing.discoverySprint.price), `${pricing.discoverySprint.weeks} weeks · fixed price`, ["Game / product design document", "Technical architecture & risk register", "Milestone plan & fixed or capped quote", "100% credited to the build if you continue", "Yours to keep either way"], "Best first step", true],
    ["Pilot sprint", `from ${money(pricing.pilotSprint.priceFrom)}`, `${pricing.pilotSprint.weeks} weeks · fixed scope`, ["A playable prototype of your riskiest feature", "Test our quality & velocity before committing", "Weekly build + demo call", "Source code is yours"], "Low-commitment trial", false],
    ["Project build", "Fixed or capped", "Milestone-based", [`${pricing.depositPercent}% deposit, then pay per approved milestone`, "Weekly playable builds", "QA, store submission & launch support", `${pricing.warrantyDays}-day warranty`], "", false],
    ["Dedicated developer", `${money(pricing.dedicatedDevMonthly.low)}–${money(pricing.dedicatedDevMonthly.high)}`, "per month · month-to-month", ["Senior Unity developer in your team", "Your tools, your stand-ups", "2 weeks' notice, no lock-in", "Monthly time reports"], "", false],
  ];
  page({
    path: "pricing.html",
    title: "Unity Development Pricing — Honest Costs & Timelines",
    description: `Transparent Unity development pricing: blended rate ${money(pricing.rateLow)}–${money(pricing.rateHigh)}/hour, typical ranges for games, AR/VR, simulations and configurators, plus an interactive cost estimator.`,
    schema: [crumbs([["Home", ""], ["Pricing", "pricing.html"]]), faqSchema(faq[0].items)],
    body: `
<section class="page-hero"><div class="container"><div class="eyebrow">Pricing</div><h1>Honest pricing. <span class="grad-text">Show the math.</span></h1>
<p class="lead">Every number on this site is <b style="color:#fff">team-hours × ${money(pricing.rateLow)}–${money(pricing.rateHigh)}/hour</b> (blended across developers, artists, QA and production). We show ranges because real scope is only known after discovery — anyone quoting one exact number on day one is guessing.</p>
<div class="notice">${icon("spark")}<span><b>Founding-client program:</b> our first ${pricing.foundingClient.slots} clients get ${pricing.foundingClient.discountPercent}% off any project in exchange for a case study and testimonial after launch. Same team, same guarantees.</span></div>
</div></section>

<section class="section tight" style="padding-top:0"><div class="container"><div class="grid grid-4">
${engagement.map(([n, p, sub, items, badge, hi]) => `<div class="card price-card reveal${hi ? " highlight" : ""}">${badge ? `<span class="badge">${badge}</span>` : ""}<h3>${n}</h3><div class="price">${p}</div><div class="small muted" style="margin-bottom:16px">${sub}</div><ul class="ticks">${items.map((i) => `<li>${i}</li>`).join("")}</ul><a class="btn ${hi ? "btn-primary" : "btn-ghost"}" href="contact.html">Start here</a></div>`).join("")}
</div></div></section>

<section class="section" id="estimator"><div class="container">
  <div class="section-head"><div class="eyebrow">Estimator</div><h2>Estimate your project in 30 seconds.</h2><p class="lead">Same formula we use internally. It's a range, not a quote — we confirm a written quote after a short call.</p></div>
  <div class="estimator" data-estimator>
    <div class="card">
      <div class="field"><label for="e-type">What are you building?</label><select id="e-type">${services.filter((s) => s.hours).map((s) => `<option value="${s.slug}">${s.name}</option>`).join("")}</select></div>
      <div class="field"><span class="label">Scope</span><div class="seg">${Object.entries(Est.SCOPE).map(([k, v], i) => `<label><input type="radio" name="e-scope" value="${k}"${i === 1 ? " checked" : ""}><span>${v.label}</span></label>`).join("")}</div></div>
      <div class="field"><span class="label">Platforms</span><div class="seg">${[1, 2, 3, 4].map((n) => `<label><input type="radio" name="e-plat" value="${n}"${n === 1 ? " checked" : ""}><span>${n}${n === 4 ? "+" : ""}</span></label>`).join("")}</div></div>
      <div class="field" data-mp><span class="label">Multiplayer</span><div class="seg">${Object.entries(Est.MULTIPLAYER).map(([k, v], i) => `<label><input type="radio" name="e-mp" value="${k}"${i === 0 ? " checked" : ""}><span>${v.label}</span></label>`).join("")}</div></div>
      <div class="field"><span class="label">Art</span><div class="seg">${Object.entries(Est.ART).map(([k, v], i) => `<label><input type="radio" name="e-art" value="${k}"${i === 1 ? " checked" : ""}><span>${v.label}</span></label>`).join("")}</div></div>
      <div class="field" style="margin:0"><span class="label">Backend & live ops</span><div class="seg"><label><input type="radio" name="e-be" value="0" checked><span>Not needed</span></label><label><input type="radio" name="e-be" value="1"><span>Accounts, cloud save, analytics, remote config</span></label></div></div>
    </div>
    <div class="card est-result" aria-live="polite">
      <div class="eyebrow">Estimated investment</div>
      <div class="big grad-text" data-out="cost">—</div>
      <div class="small muted">Low end = tight, well-defined scope. High end = the unknowns similar projects typically hit. Blended rate ~${money(Est.blended(pricing))}/h.</div>
      <div class="kv"><div><span>Timeline</span><b data-out="weeks">—</b></div><div><span>Team</span><b data-out="team">—</b></div><div><span>Effort</span><b data-out="hours">—</b></div><div><span>Discovery</span><b>${pricing.discoverySprint.weeks} wks</b></div></div>
      <ul class="ticks small"><li>Includes QA, project management and store submission</li><li>Includes a 15% schedule buffer</li><li>Excludes marketing, server hosting and third-party licences</li></ul>
      <a class="btn btn-primary" style="width:100%" href="contact.html" data-out="link">Turn this into a written quote ${icon("arrow")}</a>
    </div>
  </div>
</div></section>

<section class="section alt"><div class="container">
  <div class="section-head"><div class="eyebrow">Price list</div><h2>Typical ranges by product.</h2><p class="lead">Baseline: first release, one platform, stylized art, no multiplayer.</p></div>
  <div class="table-wrap reveal"><table><thead><tr><th>Product</th><th>Typical range</th><th>Timeline</th><th>Billed</th></tr></thead><tbody>
  ${services.map((s) => `<tr><td><a href="services/${s.slug}.html">${s.name}</a></td><td><b>${priceOf(s.slug)}</b></td><td>${timeOf(s.slug)}</td><td class="muted">${s.unit}</td></tr>`).join("")}
  </tbody></table></div>
  <p class="small muted" style="margin-top:14px">Add-ons: each extra platform +15% · async multiplayer +20% · real-time multiplayer +50% · high-fidelity 3D art +40% · client-provided art −20% · backend/live-ops tooling +15%. Live-ops retainers from ${money(pricing.liveOpsRetainerFrom)}/month.</p>
</div></section>

<section class="section"><div class="container" style="max-width:860px"><div class="section-head"><div class="eyebrow">Pricing FAQ</div><h2>Money questions, answered straight.</h2></div>${faqList(faq[0].items)}</div></section>
${ctaBand()}`,
  });
}

// PROCESS
page({
  path: "process.html",
  title: "How We Work — Transparent Game Development Process",
  description: "Our process from free scoping call to launch: written estimate, discovery sprint, two-week production sprints with weekly playable builds, QA, launch and warranty.",
  schema: [crumbs([["Home", ""], ["Process", "process.html"]])],
  body: `
<section class="page-hero"><div class="container"><div class="eyebrow">Process</div><h1>No black box. Ever.</h1><p class="lead">Most outsourced projects fail from poor visibility, not poor code. Our process is designed so you always know what's done, what's next, and what it costs.</p></div></section>
<section class="section tight" style="padding-top:0"><div class="container"><div class="steps">${processSteps.map(([t, d, w]) => `<div class="step reveal"><h3>${t}</h3><p>${d}</p><span class="when">${icon("clock").replace("<svg", '<svg style="width:14px;height:14px;display:inline;vertical-align:-2px;margin-right:4px"')}${w}</span></div>`).join("")}</div></div></section>
<section class="section alt"><div class="container split top">
  <div class="reveal"><div class="eyebrow">Every week you get</div><h2>Rituals that keep projects honest.</h2>
    <ul class="ticks"><li><b>A playable build</b> — TestFlight, APK, Quest build or web link.</li><li><b>Friday written update</b> — done, next, blockers, risks.</li><li><b>Budget burn-up</b> — hours used vs. scope delivered, so overruns are visible weeks early.</li><li><b>Access to the board & repo</b> — the same Jira/Linear and Git we use.</li><li><b>A demo call</b> every two weeks at sprint end.</li></ul></div>
  <div class="reveal"><div class="eyebrow">Quality gates</div><h2>Built to ship, not just to demo.</h2>
    <ul class="ticks"><li>Performance budgets defined per platform in discovery</li><li>Code review on every merge</li><li>Automated builds and smoke tests</li><li>Testing on real low-end devices, not just the dev's flagship phone</li><li>Store-compliance checklist (privacy labels, target API levels, age ratings)</li><li>Documented handover kit: architecture, build steps, accounts</li></ul></div>
</div></section>
<section class="section"><div class="container"><div class="section-head"><div class="eyebrow">Commitments</div><h2>What's in every contract.</h2></div>${promiseGrid()}</div></section>
${ctaBand()}`,
});

// ABOUT
page({
  path: "about.html",
  title: "About Us — Vision, Mission & Values",
  description: `${site.name} is an independent Unity studio. Our mission: make real-time 3D accessible to every business with honest pricing and senior craft.`,
  schema: [crumbs([["Home", ""], ["About", "about.html"]])],
  body: `
<section class="page-hero"><div class="container"><div class="eyebrow">About ${site.shortName}</div><h1>Two Zs. <span class="grad-text">One team, end to end.</span></h1><p class="lead">${site.shortName} starts and ends with the same letter — on purpose. The two Zs are bookends: we own your project from the first prototype to the last patch. No hand-offs between agencies, no gaps between “design” and “dev”, no one disappearing after launch.</p></div></section>
<section class="section tight"><div class="container grid grid-2">
  <div class="card highlight reveal"><div class="eyebrow">Vision</div><h2 style="font-size:1.6rem">A world where every idea worth playing gets built — and built right.</h2><p>We want real-time 3D — games, simulations, XR — to be as accessible to a startup, a school or a factory as a website is today.</p></div>
  <div class="card reveal"><div class="eyebrow">Mission</div><h2 style="font-size:1.6rem">Ship high-quality Unity products with radical transparency.</h2><p>Senior craft, honest estimates, weekly playable proof and full ownership for our clients — so partnering with a studio feels safe, not like a gamble.</p></div>
</div></section>
<section class="section"><div class="container"><div class="section-head"><div class="eyebrow">Values</div><h2>How we decide when nobody's watching.</h2></div>
<div class="grid grid-3">${[
  ["eye", "Honesty over hype", "We'd rather lose a deal than win it with a number we can't hit. We say 'we don't know yet' when we don't."],
  ["play", "Playable proof", "Builds beat slides. If it can't be played, it isn't done."],
  ["target", "Your outcome, not our toolset", "If a simpler tech, a smaller scope or another engine serves you better, we'll tell you."],
  ["gauge", "Performance is a feature", "Smooth on the cheapest target device, not just on our machines."],
  ["users", "Small, senior, accountable", "You talk to the people who build. No layers, no hand-offs to juniors you've never met."],
  ["spark", "Keep the spark", "We love games. That craft and care shows in every product — even enterprise ones."],
].map(([i, t, d]) => `<div class="card reveal"><div class="icon">${icon(i)}</div><h3>${t}</h3><p>${d}</p></div>`).join("")}</div></div></section>
<section class="section alt"><div class="container"><div class="section-head"><div class="eyebrow">Team</div><h2>Senior roles on every project.</h2><p class="lead">Small and accountable: you talk to the people who build, with no account-manager layer in between.</p></div>
<div class="grid grid-3">${team.map(teamCard).join("")}</div>
<p class="muted small" style="margin-top:18px">We scale with vetted specialists (audio, backend, 3D art) under the same NDA, quality standards and single point of contact. You'll meet everyone on your project on the first call.</p></div></section>
<section class="section"><div class="container split">
  <div class="reveal"><div class="eyebrow">Why a young studio?</div><h2>Hungry, senior, and accountable.</h2><p class="lead">Established agencies are great — and expensive, with your project competing for attention. We're early, which means our founders are on your project, our reputation is built one client at a time, and we have every reason to over-deliver.</p><a class="btn btn-ghost" href="pricing.html">See the founding-client offer ${icon("arrow")}</a></div>
  <div class="card reveal"><h3>Company facts</h3><ul class="contact-list">
    <li>${icon("calendar")}<span>Founded ${site.founded}</span></li>
    <li>${icon("map")}<span>${esc(site.location)}</span></li>
    <li>${icon("clock")}<span>${esc(site.timezoneNote)}</span></li>
    <li>${icon("code")}<span>Unity 6 LTS · C# · ${services.length} service lines</span></li>
    <li>${icon("mail")}<span><a href="mailto:${site.email}">${site.email}</a></span></li>
  </ul></div>
</div></section>
<section class="section alt"><div class="container"><div class="section-head"><div class="eyebrow">Stack</div><h2>Our technology stack.</h2></div>${stackBlock()}</div></section>
${ctaBand()}`,
});

// FAQ
{
  const all = faq.flatMap((g) => g.items);
  page({
    path: "faq.html",
    title: "FAQ — Pricing, Timelines, IP Ownership & Process",
    description: "Answers to common questions about working with a Unity development studio: cost, timelines, payment terms, NDAs, IP ownership, platforms and process.",
    schema: [faqSchema(all), crumbs([["Home", ""], ["FAQ", "faq.html"]])],
    body: `
<section class="page-hero"><div class="container"><div class="eyebrow">FAQ</div><h1>Straight answers.</h1><p class="lead">Can't find yours? Ask our assistant (bottom-right) or <a href="contact.html">email us</a> — a human replies within ${site.responseTime}.</p></div></section>
<section class="section tight" style="padding-top:0"><div class="container" style="max-width:860px">${faq.map((g) => `<h2>${g.group}</h2>${faqList(g.items)}`).join("")}</div></section>
${ctaBand()}`,
  });
}

// BLOG
page({
  path: "blog.html",
  title: "Insights — Game Development Costs, Tech & Strategy",
  description: "Practical guides on game development costs, timelines, Unity vs Unreal, hiring a studio, playable ads, VR training and 3D configurators.",
  schema: [crumbs([["Home", ""], ["Insights", "blog.html"]])],
  body: `
<section class="page-hero"><div class="container"><div class="eyebrow">Insights</div><h1>Guides for people about to spend money on game dev.</h1><p class="lead">No fluff. What things cost, how long they take, and how to avoid expensive mistakes.</p></div></section>
<section class="section tight" style="padding-top:0"><div class="container"><div class="grid grid-3">${articles.map(postCard).join("")}</div></div></section>
${ctaBand()}`,
});

for (const a of articles) {
  const others = articles.filter((x) => x.slug !== a.slug).slice(0, 3);
  page({
    path: `blog/${a.slug}.html`,
    title: a.title,
    description: a.description,
    ogType: "article",
    schema: [
      { "@context": "https://schema.org", "@type": "Article", headline: a.title, description: a.description, datePublished: a.date, dateModified: a.date, author: { "@type": "Organization", name: site.name }, publisher: { "@id": site.url + "/#org" }, mainEntityOfPage: `${site.url}/blog/${a.slug}.html`, keywords: a.keywords.join(", ") },
      crumbs([["Home", ""], ["Insights", "blog.html"], [a.title, `blog/${a.slug}.html`]]),
    ],
    body: `
<section class="page-hero"><div class="container" style="max-width:900px">
  <nav class="breadcrumb" aria-label="Breadcrumb"><a href="{{root}}index.html">Home</a> / <a href="{{root}}blog.html">Insights</a> / ${esc(a.category)}</nav>
  <div class="eyebrow">${esc(a.category)}</div><h1>${esc(a.title)}</h1>
  <div class="post-meta"><span>${icon("calendar").replace("<svg", '<svg style="width:15px;height:15px;display:inline;vertical-align:-2px;margin-right:5px"')}${fmtDate(a.date)}</span><span>${a.readMins} min read</span><span>By the ${site.shortName} team</span></div>
</div></section>
<section class="section tight" style="padding-top:8px"><div class="container article-layout">
  <article class="prose">${a.body}</article>
  <aside><div class="card aside-cta"><div class="eyebrow">Free estimate</div><h3>Get a range for your project</h3><p>Answer 5 questions in our assistant and get an honest range and timeline in under a minute.</p><button class="btn btn-primary" data-open-chat data-chat-topic="estimate">Start estimate</button><p class="small muted" style="margin:14px 0 0">Or <a href="{{root}}contact.html">send a brief</a> for a written quote in ${site.estimateTurnaround}.</p></div></aside>
</div></section>
<section class="section tight"><div class="container"><h2 style="font-size:1.5rem">Keep reading</h2><div class="grid grid-3">${others.map(postCard).join("")}</div></div></section>
${ctaBand()}`,
  });
}

// CONTACT
page({
  path: "contact.html",
  title: "Contact — Get a Free Estimate",
  description: `Tell us about your Unity project and get a written estimate within ${site.estimateTurnaround}. NDA on request. Reply within ${site.responseTime}.`,
  schema: [crumbs([["Home", ""], ["Contact", "contact.html"]])],
  body: `
<section class="page-hero"><div class="container"><div class="eyebrow">Contact</div><h1>Tell us what you're building.</h1><p class="lead">You'll get a written estimate — range, assumptions, risks and a recommended first step — within ${site.estimateTurnaround}. Free, no obligation.</p></div></section>
<section class="section tight" style="padding-top:0"><div class="container split top">
  <form class="card" id="contact-form" data-endpoint="${esc(site.formEndpoint)}" data-mailto="${esc(site.salesEmail)}" novalidate>
    <div class="form-grid">
      <div class="field"><label for="c-name">Your name *</label><input id="c-name" name="name" autocomplete="name" required></div>
      <div class="field"><label for="c-email">Work email *</label><input id="c-email" name="email" type="email" autocomplete="email" required></div>
      <div class="field"><label for="c-company">Company</label><input id="c-company" name="company" autocomplete="organization"></div>
      <div class="field"><label for="c-service">What do you need?</label><select id="c-service" name="service"><option value="">Choose…</option>${services.map((s) => `<option value="${s.slug}">${s.name}</option>`).join("")}<option value="other">Something else</option></select></div>
      <div class="field"><label for="c-budget">Budget range</label><select id="c-budget" name="budget"><option value="">Not sure yet</option><option>Under $10k</option><option>$10k – $30k</option><option>$30k – $75k</option><option>$75k – $150k</option><option>$150k+</option></select></div>
      <div class="field"><label for="c-time">Ideal launch</label><select id="c-time" name="timeline"><option value="">Flexible</option><option>Within 1 month</option><option>1–3 months</option><option>3–6 months</option><option>6–12 months</option><option>12+ months</option></select></div>
      <div class="field full"><label for="c-msg">Project details *</label><textarea id="c-msg" name="message" required placeholder="The idea, target platforms, audience, references you like, anything you already have (design, art, code)…"></textarea></div>
      <div class="field full"><label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;color:var(--muted)"><input type="checkbox" name="nda" style="width:auto;margin-top:5px"> Please send an NDA before we discuss details</label></div>
      <input type="text" name="_gotcha" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
    </div>
    <button class="btn btn-primary" type="submit">Send & get my estimate ${icon("send")}</button>
    <p class="form-status" role="status" aria-live="polite"></p>
    <p class="small muted" style="margin:8px 0 0">We use your details only to reply. See our <a href="privacy.html">privacy policy</a>.</p>
  </form>
  <div>
    <div class="card reveal"><h3>Prefer to talk?</h3><ul class="contact-list">
      <li>${icon("mail")}<span><b style="color:#fff">New projects</b><br><a href="${mailto("New project inquiry")}">${site.salesEmail}</a></span></li>
      <li>${icon("chat")}<span><b style="color:#fff">General</b><br><a href="mailto:${site.email}">${site.email}</a></span></li>
      ${site.phone ? `<li>${icon("phone")}<span><a href="tel:${site.phone.replace(/\s/g, "")}">${site.phone}</a></span></li>` : ""}
      ${site.whatsapp ? `<li>${icon("chat")}<span><a href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">WhatsApp</a></span></li>` : ""}
      <li>${icon("clock")}<span>Reply within ${site.responseTime}<br><span class="small muted">${esc(site.timezoneNote)}</span></span></li>
      <li>${icon("map")}<span>${esc(site.location)}</span></li>
    </ul>
    ${site.bookingUrl ? `<a class="btn btn-ghost" style="width:100%;margin-top:16px" href="${esc(site.bookingUrl)}" target="_blank" rel="noopener">${icon("calendar")} Book a 30-min call</a>` : ""}
    </div>
    <div class="card reveal" style="margin-top:20px"><h3>What happens next</h3><ul class="ticks"><li>We reply within ${site.responseTime} with any questions</li><li>Optional 30-minute call with a senior developer</li><li>Written estimate within ${site.estimateTurnaround}</li><li>You decide — no pressure, no follow-up spam</li></ul></div>
  </div>
</div></section>`,
});

// CAREERS
page({
  path: "careers.html",
  title: "Careers — Join a Unity Studio That Ships",
  description: "We work with talented Unity developers, technical artists, 3D artists and designers. Remote-first, senior culture, real ownership.",
  schema: [crumbs([["Home", ""], ["Careers", "careers.html"]])],
  body: `
<section class="page-hero"><div class="container"><div class="eyebrow">Careers</div><h1>Build things people actually play.</h1><p class="lead">We're a small, remote-first team that values craft, honesty and shipping. We grow our bench of freelance specialists and full-time roles as projects grow.</p></div></section>
<section class="section tight" style="padding-top:0"><div class="container grid grid-3">${[
  ["code", "Unity Developer (C#)", "Gameplay, tools, XR or multiplayer. Show us something you shipped or a repo you're proud of."],
  ["brush", "Technical / 3D Artist", "Shaders, VFX, optimization-minded modelling and look-dev for real-time."],
  ["target", "Game Designer", "Core loops, economies, level design — with the numbers to back it up."],
].map(([i, t, d]) => `<div class="card reveal"><div class="icon">${icon(i)}</div><h3>${t}</h3><p>${d}</p><a class="more" href="mailto:${site.careersEmail}?subject=${encodeURIComponent("Application: " + t)}">Apply by email →</a></div>`).join("")}</div>
<div class="container" style="margin-top:28px"><div class="notice">${icon("info")}<span>No open role for you? Send your portfolio to <a href="mailto:${site.careersEmail}">${site.careersEmail}</a> — we keep a bench of trusted freelancers for project peaks.</span></div></div></section>`,
});

// BRAND / PRESS KIT
page({
  path: "brand.html",
  title: "Brand & Press Kit",
  description: `${site.name} brand guidelines and press kit: logo, colors, typography, voice and boilerplate.`,
  body: `
<section class="page-hero"><div class="container"><div class="eyebrow">Brand & press kit</div><h1>The ${site.shortName} identity.</h1><p class="lead">Logo, colors, type and voice. Free to use when writing about us — please don't alter the mark.</p></div></section>
<section class="section tight" style="padding-top:0"><div class="container">
  <h2 style="font-size:1.5rem">Logo</h2>
  <div class="grid grid-2" style="margin-bottom:12px">
    <div class="logo-stage dark"><div class="logo" style="font-size:2rem">${logoMark("lmb1").replace('<svg', '<svg style="width:64px;height:64px"')}<span>${site.shortName}<small>Studios</small></span></div></div>
    <div class="logo-stage light"><div class="logo" style="font-size:2rem;color:#0B0F1A">${logoMark("lmb2").replace('<svg', '<svg style="width:64px;height:64px"')}<span>${site.shortName}<small style="color:#556">Studios</small></span></div></div>
  </div>
  <p class="muted">The mark is a single-stroke <b style="color:#fff">Z</b> — the first and last letter of our name, the bookends of every project we own end to end. Its stroke runs like a path through a level, and the teal <b style="color:#fff">player dot</b> it launches stands for the user every decision serves. Always write the name in capitals: <b style="color:#fff">ZELZ</b> (pronounced “zelz”, rhymes with “bells”). Downloads: <a href="assets/img/logo.svg" download>logo.svg</a> · <a href="assets/img/logo-mark.svg" download>logo-mark.svg</a></p>
</div></section>
<section class="section tight"><div class="container"><h2 style="font-size:1.5rem">Colors</h2><div class="grid grid-3">${brand.colors.map((c) => `<div class="swatch reveal"><div class="chip-color" style="background:${c.hex}"></div><div><b>${c.name}</b><code>${c.hex}</code><br><span class="muted">${c.use}</span></div></div>`).join("")}</div></div></section>
<section class="section tight"><div class="container grid grid-2">
  <div class="card"><h2 style="font-size:1.5rem">Typography</h2><p style="font-family:var(--font-display);font-size:2.2rem;color:#fff;margin:0">${brand.fonts.display}</p><p class="muted">Display — headings, numbers, buttons. Weights 500–700.</p><p style="font-size:1.5rem;color:#fff;margin:0">${brand.fonts.body}</p><p class="muted" style="margin:0">Body — paragraphs and UI. Weights 400–600.</p></div>
  <div class="card"><h2 style="font-size:1.5rem">Voice</h2><ul class="ticks">${brand.voice.map(([t, d]) => `<li><b style="color:#fff">${t}.</b> <span class="muted">${d}</span></li>`).join("")}</ul></div>
</div></section>
<section class="section tight"><div class="container"><div class="card"><h2 style="font-size:1.5rem">Boilerplate</h2><p>${esc(site.description)}</p><p class="small muted" style="margin:0">Press contact: <a href="mailto:${site.email}">${site.email}</a></p></div></div></section>`,
});

// LEGAL (templates — have a lawyer review before launch)
const legal = (path, title, sections) => page({
  path, title, description: `${title} for ${site.name}.`,
  body: `<section class="page-hero"><div class="container" style="max-width:860px"><div class="eyebrow">Legal</div><h1>${title}</h1><p class="muted">Last updated: ${fmtDate(new Date().toISOString().slice(0, 10))}</p></div></section><section class="section tight" style="padding-top:0"><div class="container prose">${sections}</div></section>`,
});
legal("privacy.html", "Privacy Policy", `
<p>${site.legalName} (“we”) respects your privacy. This policy explains what we collect through this website and why.</p>
<h2>What we collect</h2><ul><li><b>Contact form & email:</b> name, email, company and the project details you choose to share — used only to reply and prepare an estimate.</li><li><b>Chat assistant:</b> runs entirely in your browser. Conversations are not sent to our servers unless you choose to email them to us.</li><li><b>Analytics:</b> if enabled, privacy-friendly, aggregated page statistics without advertising cookies.</li></ul>
<h2>How long we keep it</h2><p>Inquiries are kept for up to 24 months unless you become a client, after which contract records are kept as required by law.</p>
<h2>Sharing</h2><p>We don't sell your data. We share it only with service providers needed to run this site (e.g. email and form hosting), under data-processing agreements.</p>
<h2>Your rights</h2><p>You can request access, correction or deletion of your data at any time: <a href="mailto:${site.email}">${site.email}</a>.</p>
<h2>Confidentiality of project information</h2><p>Project ideas shared with us are treated as confidential, and we will sign an NDA on request before detailed discussion.</p>`);
legal("terms.html", "Terms of Use", `
<p>By using this website you agree to these terms.</p>
<h2>Estimates are not offers</h2><p>Prices and timelines shown on this site and by the chat assistant are indicative ranges for planning purposes. A binding price exists only in a signed proposal or contract.</p>
<h2>Intellectual property</h2><p>Site content, logo and brand assets belong to ${site.legalName}. Unity is a trademark of Unity Technologies; other trademarks belong to their owners. We are an independent studio and not affiliated with Unity Technologies unless explicitly stated.</p>
<h2>Portfolio</h2><p>Items marked “Internal R&D demo” are the studio's own projects and not client work.</p>
<h2>Liability</h2><p>This website is provided “as is”. We're not liable for decisions made solely on the basis of website content or automated estimates.</p>
<h2>Contact</h2><p><a href="mailto:${site.email}">${site.email}</a></p>`);

// 404
page({ path: "404.html", title: "Page not found", description: "This page doesn't exist.", noindex: true, body: `<section class="page-hero" style="padding:120px 0"><div class="container center"><div class="eyebrow">404</div><h1>This level hasn't been built yet.</h1><p class="lead">The page you're looking for doesn't exist or has moved.</p><div class="btn-row" style="justify-content:center"><a class="btn btn-primary" href="index.html">Back to home</a><a class="btn btn-ghost" href="services.html">Browse services</a></div></div></section>` });

// ───────── emit ─────────
if (existsSync(OUT)) rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(join(ROOT, "src/assets"), join(OUT, "assets"), { recursive: true });
for (const p of pages) write(p.path, layout(p));

// Chatbot knowledge base — generated from the same data as the pages.
const kb = {
  site: { name: site.name, email: site.email, salesEmail: site.salesEmail, responseTime: site.responseTime, estimateTurnaround: site.estimateTurnaround, bookingUrl: site.bookingUrl, location: site.location, timezoneNote: site.timezoneNote },
  pricing,
  services: services.map((s) => ({ slug: s.slug, name: s.name, category: s.category, short: s.short, hours: s.hours, unit: s.unit, multiplayer: s.multiplayer, keywords: s.keywords, priceText: priceOf(s.slug), timeText: timeOf(s.slug), stack: s.stack.slice(0, 5) })),
  faq: faq.flatMap((g) => g.items.map((i) => ({ q: i.q, a: i.a, k: i.k || [], group: g.group }))),
  articles: articles.map((a) => ({ slug: a.slug, title: a.title, keywords: a.keywords })),
  industries: industries.map((i) => ({ name: i.name, slug: i.slug, hook: i.hook, services: i.services })),
};
write("assets/js/kb.js", `window.__KB=${JSON.stringify(kb)};`);

// SEO files
const today = new Date().toISOString().slice(0, 10);
const urls = pages.filter((p) => !p.noindex && !["privacy.html", "terms.html"].includes(p.path));
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((p) => `  <url><loc>${site.url}/${p.path === "index.html" ? "" : p.path}</loc><lastmod>${p.path.startsWith("blog/") ? articles.find((a) => p.path.includes(a.slug)).date : today}</lastmod><priority>${p.path === "index.html" ? "1.0" : p.path.startsWith("services/") || p.path === "pricing.html" ? "0.9" : "0.7"}</priority></url>`).join("\n")}
</urlset>`);
write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
write("feed.xml", `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${esc(site.name)} Insights</title><link>${site.url}/blog.html</link><description>${esc(site.tagline)}</description>
${articles.map((a) => `<item><title>${esc(a.title)}</title><link>${site.url}/blog/${a.slug}.html</link><guid>${site.url}/blog/${a.slug}.html</guid><pubDate>${new Date(a.date).toUTCString()}</pubDate><description>${esc(a.description)}</description></item>`).join("\n")}
</channel></rss>`);
write("site.webmanifest", JSON.stringify({ name: site.name, short_name: site.shortName, start_url: "./", display: "standalone", background_color: "#0B0F1A", theme_color: "#FF6B35", icons: [{ src: "assets/img/favicon.svg", sizes: "any", type: "image/svg+xml" }] }, null, 2));

console.log(`✓ Built ${pages.length} pages → dist/`);
