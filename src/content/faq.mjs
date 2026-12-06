// FAQ — rendered on /faq.html (with FAQPage schema) AND used by the chatbot.
// `k` = extra keywords that help the chatbot match free-text questions.

export function buildFaq(site, p, priceOf, timeOf) {
  const $ = p.symbol;
  return [
    {
      group: "Pricing & payment",
      items: [
        {
          q: "How much does it cost to make a game or app with you?",
          a: `It depends on scope, platforms, art and multiplayer. Our prices are team-hours × a blended rate of ${$}${p.rateLow}–${$}${p.rateHigh}/hour. As a rough guide: a playable ad is ${priceOf("playable-ads")}, a casual mobile game MVP ${priceOf("mobile-game-development")}, an AR app ${priceOf("ar-app-development")} and a VR training module set ${priceOf("training-simulations")}. Use the estimator in the chat or on the pricing page for your case, then we confirm a written quote after a short call.`,
          k: ["cost", "price", "pricing", "budget", "how much", "quote", "expensive", "cheap", "rate"],
        },
        {
          q: "Why do you give ranges instead of one number?",
          a: "Because anyone who gives a single exact number before understanding your scope is guessing — or planning to make it up later with change requests. Ranges show you the honest uncertainty. After discovery, we narrow it to a fixed price or a capped budget.",
          k: ["range", "exact", "fixed", "why range"],
        },
        {
          q: "Do you work fixed-price or hourly?",
          a: "Both. Fixed price works for well-defined scopes (prototypes, playable ads, configurators). Time & materials with a monthly cap works better for games, where the fun is found by iterating. Dedicated developers are billed monthly.",
          k: ["fixed price", "hourly", "time and materials", "t&m", "model", "engagement"],
        },
        {
          q: "What are your payment terms?",
          a: `A ${p.depositPercent}% deposit to book the team, then payments tied to milestones you can play and approve. No large upfront payments, and no payment for a milestone you haven't seen working.`,
          k: ["payment", "deposit", "upfront", "milestone", "invoice", "pay"],
        },
        {
          q: "Do you offer revenue share or equity-only deals?",
          a: "Generally not as the only payment — a studio that works for free can't guarantee your timeline. We're open to a hybrid (reduced rate + small revenue share) for projects we strongly believe in, decided case by case.",
          k: ["revenue share", "rev share", "equity", "free", "partnership", "percentage"],
        },
        {
          q: "Is there a discount for early clients?",
          a: `Yes. We're a young studio, so our first ${p.foundingClient.slots} clients get ${p.foundingClient.discountPercent}% off in exchange for permission to publish a case study and a testimonial after launch. Same team, same quality guarantees.`,
          k: ["discount", "offer", "promotion", "founding", "early", "deal"],
        },
      ],
    },
    {
      group: "Timeline & process",
      items: [
        {
          q: "How long does it take?",
          a: `Typical first releases: a playable ad ${timeOf("playable-ads")}, a prototype ${timeOf("hyper-casual-prototypes")}, a casual mobile game MVP ${timeOf("mobile-game-development")}, an AR app ${timeOf("ar-app-development")}, VR training ${timeOf("training-simulations")}, and a mid-core game ${timeOf("mid-core-games")}. Every timeline includes a 15% schedule buffer, and we tell you upfront what could make it slip.`,
          k: ["how long", "time", "timeline", "duration", "deadline", "weeks", "months", "fast", "when"],
        },
        {
          q: "How do you work? What's your process?",
          a: "1) Free 30-min scoping call. 2) Discovery sprint: design doc, tech plan, risk list, fixed quote. 3) Production in 2-week sprints with a playable build every week. 4) QA on real devices. 5) Launch & store submission. 6) 60-day warranty, then optional live-ops support.",
          k: ["process", "how do you work", "steps", "methodology", "agile", "sprint", "workflow"],
        },
        {
          q: "What is a discovery sprint and why should I pay for it?",
          a: `It's 1–2 weeks where we turn your idea into a game/product design document, technical architecture, risk register and a fixed or capped quote. It costs ${$}${p.discoverySprint.price.toLocaleString()} and is fully credited against the build if you continue with us. Even if you don't, you keep every document and can take it to any studio.`,
          k: ["discovery", "planning", "gdd", "design document", "scoping", "spec"],
        },
        {
          q: "How will I know the project is on track?",
          a: "You get a playable build every week, a short written update every Friday, access to the task board, and a burn-up chart showing budget used vs. scope delivered. Bad news is reported the day we know it, not at the deadline.",
          k: ["track", "progress", "update", "report", "communication", "status", "transparency"],
        },
        {
          q: "Can you start immediately?",
          a: "Usually within 1–3 weeks of signing, depending on our current pipeline. We'll tell you the honest start date on the first call — we don't take projects we can't staff.",
          k: ["start", "availability", "available", "begin", "asap", "urgent"],
        },
      ],
    },
    {
      group: "Ownership, legal & security",
      items: [
        {
          q: "Who owns the code and IP?",
          a: "You do — 100%. All source code, art source files and IP created for your project are assigned to you on payment. You get repository access from day one. We only keep our generic, pre-existing tools, which you receive a perpetual licence to use.",
          k: ["own", "ownership", "ip", "intellectual property", "source code", "copyright", "rights"],
        },
        {
          q: "Will you sign an NDA?",
          a: "Yes, before the first detailed conversation. You can send yours, or we'll send our mutual NDA template.",
          k: ["nda", "confidential", "secret", "non-disclosure", "privacy"],
        },
        {
          q: "Do you offer a warranty?",
          a: `Yes. Any bug in delivered scope found within ${p.warrantyDays} days after launch is fixed free of charge.`,
          k: ["warranty", "guarantee", "bugs after", "support after", "free fixes"],
        },
        {
          q: "Can you make a game like (a famous game)?",
          a: "We can build a game in the same genre or with similar mechanics — that's how the industry works. We won't copy another game's name, characters, art, music or levels, because that exposes you to takedowns and legal risk. We'll help you find your own twist.",
          k: ["clone", "copy", "like", "similar to", "same as", "remake"],
        },
      ],
    },
    {
      group: "Technical",
      items: [
        {
          q: "Why Unity? Should we use Unreal instead?",
          a: "Unity is the strongest choice for mobile, AR, standalone VR, WebGL, playable ads and most enterprise 3D — it runs on 20+ platforms from one codebase and has the largest developer pool. Unreal is better for cutting-edge photorealistic PC/console games. If Unreal is the better fit for you, we'll say so.",
          k: ["why unity", "unreal", "engine", "godot", "unity or", "unity vs", "choose engine"],
        },
        {
          q: "Which platforms can you build for?",
          a: "iOS, Android, Windows, macOS, Linux, Steam, Web (WebGL/WebGPU), Meta Quest, Pico, PC VR, Apple Vision Pro, and consoles (Switch, PlayStation, Xbox — when you or your publisher hold the platform developer account).",
          k: ["platform", "ios", "android", "windows", "mac", "console", "web", "quest", "vision pro"],
        },
        {
          q: "What does Unity's licence cost us?",
          a: "Unity Personal is free under Unity's revenue/funding threshold; above it you need Unity Pro or Enterprise seats. Unity's terms change from time to time, so check unity.com/pricing for current numbers. We'll factor licence costs into your total budget.",
          k: ["unity license", "licence", "unity pro", "runtime fee", "unity cost", "seat"],
        },
        {
          q: "Do you provide art and sound too?",
          a: "Yes — 2D/3D art, UI/UX, animation, VFX and audio (in-house or via vetted partners). You can also bring your own art team and we'll integrate their work.",
          k: ["art", "graphics", "sound", "music", "audio", "design", "ui", "3d models", "artist"],
        },
        {
          q: "Can you work on our existing Unity project?",
          a: "Yes. We start with a fixed-price code audit, then give you an honest report: what's solid, what's risky, and the cheapest path forward.",
          k: ["existing project", "take over", "continue", "legacy", "inherit", "fix my game", "audit"],
        },
      ],
    },
    {
      group: "Working with us",
      items: [
        {
          q: "Where are you based and what time zones do you work in?",
          a: `${site.location}. ${site.timezoneNote}`,
          k: ["where", "location", "based", "country", "time zone", "timezone", "office", "remote"],
        },
        {
          q: "Who will I talk to?",
          a: "The people building your project. A senior developer leads every call — no account-manager layer between you and the team.",
          k: ["who", "contact person", "project manager", "talk to", "account manager", "team"],
        },
        {
          q: "You're a new studio — why should we trust you?",
          a: "Fair question. We reduce your risk instead of asking for faith: paid discovery you keep regardless, weekly playable builds, milestone payments, your own repo from day one, a 60-day warranty, and month-to-month terms. You can leave at any milestone with everything built so far.",
          k: ["trust", "new studio", "experience", "risk", "reliable", "references", "portfolio", "proof"],
        },
        {
          q: "What do you need from me to get an estimate?",
          a: `A short description of the idea, target platforms, any references you like, your deadline and a budget range if you have one. Send it via the contact form and you'll get a written estimate within ${site.estimateTurnaround}.`,
          k: ["need from me", "brief", "estimate", "information", "requirements", "get started"],
        },
      ],
    },
  ];
}
