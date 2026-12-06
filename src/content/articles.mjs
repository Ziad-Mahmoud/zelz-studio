// Insights / SEO articles. Each targets a search query clients actually type.
// {{root}} is replaced with the correct relative path at build time.
// Tip: publish 2 new articles per month, each linking to 1–2 service pages.

export const articles = [
  {
    slug: "how-much-does-it-cost-to-make-a-mobile-game",
    title: "How Much Does It Cost to Make a Mobile Game in 2026? An Honest Breakdown",
    description: "Realistic mobile game development costs by game type — hyper-casual, hybrid-casual, mid-core — with what drives the price and how to avoid overpaying.",
    date: "2026-11-18",
    category: "Pricing",
    keywords: ["mobile game development cost", "how much does it cost to make a game", "game development pricing"],
    readMins: 8,
    body: `
<p>“How much does a game cost?” is like asking how much a house costs. The honest answer is a range — but a range you can reason about. This guide shows how studios actually price mobile games, what moves the number, and the questions that protect your budget.</p>

<h2>The formula behind every quote</h2>
<p>Every credible quote is <strong>hours × rate</strong>. Rates vary hugely by region and studio size — from roughly $25/hour for small offshore teams to $150+/hour for established Western studios. Hours depend on scope. If a studio can't show you the hours behind its number, ask why.</p>

<h2>Typical ranges by game type</h2>
<table>
<thead><tr><th>Game type</th><th>Team-hours</th><th>Typical timeline</th></tr></thead>
<tbody>
<tr><td>Hyper-casual prototype</td><td>80–240</td><td>2–5 weeks</td></tr>
<tr><td>Casual / hybrid-casual MVP</td><td>600–1,600</td><td>2–5 months</td></tr>
<tr><td>Mid-core first release</td><td>4,000–10,000</td><td>6–14 months</td></tr>
<tr><td>Real-time multiplayer (add-on)</td><td>+300–1,200</td><td>+1–3 months</td></tr>
</tbody>
</table>
<p>Multiply the hours by the rate of the studio you're talking to. At our blended rate, see the live numbers on our <a href="{{root}}pricing.html">pricing page</a>.</p>

<h2>The six things that move the price most</h2>
<ol>
<li><strong>Scope of content.</strong> Ten levels versus two hundred is the single biggest cost driver. Procedural or data-driven content can reduce it.</li>
<li><strong>Multiplayer.</strong> Real-time multiplayer typically adds 30–60% and creates ongoing server costs. Async features (leaderboards, ghost races) give a social feel for far less.</li>
<li><strong>Art fidelity.</strong> Stylized low-poly art is cheaper to produce and runs better on low-end phones than realistic 3D.</li>
<li><strong>Platforms.</strong> iOS + Android from one Unity codebase adds roughly 10–20%, mostly for device testing and store compliance.</li>
<li><strong>Live-ops ambitions.</strong> Events, battle passes and economies need tooling and backend work before launch.</li>
<li><strong>Clarity of the brief.</strong> Unclear requirements cost money through rework. A paid discovery phase is usually the cheapest way to cut total cost.</li>
</ol>

<h2>Costs people forget</h2>
<ul>
<li><strong>Marketing and user acquisition</strong> — often equal to or larger than development for commercial mobile games.</li>
<li><strong>Post-launch maintenance</strong> — SDK updates, OS changes and store policy updates. Budget 10–20% of build cost per year minimum.</li>
<li><strong>Servers</strong> for online features, analytics and backend services.</li>
<li><strong>Engine and tool licences</strong> once you pass Unity Personal's thresholds.</li>
</ul>

<h2>Red flags in a quote</h2>
<ul>
<li>A single exact figure with no assumptions listed.</li>
<li>No mention of QA, device testing or store submission.</li>
<li>Large upfront payment (more than ~30%) before anything is playable.</li>
<li>The studio keeps the source code or IP.</li>
</ul>

<h2>How to spend less without cutting quality</h2>
<p>Start with a <a href="{{root}}services/hyper-casual-prototypes.html">prototype sprint</a> to validate the fun, ship an MVP with fewer levels and stronger core feel, and let real player data decide what to build next. Most successful mobile games were far smaller at launch than their founders imagined.</p>
<p><em>Want a number for your idea? Ask our chat assistant for an instant range, or <a href="{{root}}contact.html">send a brief</a> for a written estimate within 48 hours.</em></p>
`,
  },
  {
    slug: "unity-vs-unreal-which-engine",
    title: "Unity vs Unreal in 2026: Which Engine Fits Your Project?",
    description: "A practical, business-focused comparison of Unity and Unreal Engine for mobile, XR, web, enterprise and PC/console projects.",
    date: "2026-11-04",
    category: "Technology",
    keywords: ["unity vs unreal", "best game engine", "which game engine should I use"],
    readMins: 7,
    body: `
<p>Engine debates online are mostly about taste. For a business, the question is simpler: which engine gets <em>your</em> product to <em>your</em> users with the least cost and risk? Here's our honest take — and yes, sometimes the answer isn't Unity.</p>

<h2>Where Unity is the stronger choice</h2>
<ul>
<li><strong>Mobile games and apps.</strong> Smaller builds, better low-end device performance and the most mature ads/IAP ecosystem.</li>
<li><strong>Standalone VR and AR.</strong> Unity powers a large share of Meta Quest titles; AR Foundation targets ARKit and ARCore from one codebase; PolySpatial supports Apple Vision Pro.</li>
<li><strong>Web.</strong> Unity's Web export (WebGL, and WebGPU where supported) makes instant-play games and <a href="{{root}}services/3d-product-configurators.html">3D configurators</a> practical.</li>
<li><strong>Playable ads</strong> and lightweight marketing experiences.</li>
<li><strong>Enterprise 3D</strong> — training, digital twins, visualization — where breadth of platforms beats maximum fidelity.</li>
<li><strong>Hiring.</strong> C# and the large Unity talent pool make it easier to staff and hand over projects.</li>
</ul>

<h2>Where Unreal is the stronger choice</h2>
<ul>
<li>High-end photorealistic PC/console games built around Nanite and Lumen.</li>
<li>Virtual production and film pipelines.</li>
<li>Teams whose existing talent is already deep in Unreal.</li>
</ul>

<h2>Cost considerations</h2>
<p>Both engines have licence terms that change over time — Unity uses seat-based subscriptions above its free-tier thresholds; Unreal uses royalties above a revenue threshold for games. Always check the current official pricing pages before deciding, and model your costs at your <em>expected</em> revenue, not today's.</p>

<h2>What about Godot?</h2>
<p>Godot is excellent for small 2D and lightweight 3D games, especially for teams who value open source. Its XR, console and enterprise ecosystems are less mature, which matters for client projects with fixed deadlines.</p>

<h2>Our rule of thumb</h2>
<table>
<thead><tr><th>Your project</th><th>Our recommendation</th></tr></thead>
<tbody>
<tr><td>Mobile game, playable ad, web game</td><td>Unity</td></tr>
<tr><td>Quest / Vision Pro / AR app</td><td>Unity</td></tr>
<tr><td>Training sim, digital twin, configurator</td><td>Unity (or Unreal for photoreal automotive)</td></tr>
<tr><td>AAA-look PC/console game</td><td>Unreal</td></tr>
<tr><td>Small 2D indie game</td><td>Unity or Godot</td></tr>
</tbody>
</table>
<p>If Unreal fits your project better, we'll tell you — even though we're a Unity studio. A good partner protects your outcome, not their toolset.</p>
`,
  },
  {
    slug: "how-to-hire-a-unity-development-studio",
    title: "How to Hire a Unity Development Studio: 15 Questions to Ask Before You Sign",
    description: "A checklist for choosing a Unity outsourcing partner — ownership, process, pricing, risk and red flags — written by a Unity studio.",
    date: "2026-10-21",
    category: "Hiring",
    keywords: ["hire unity developer", "unity outsourcing", "game development company", "outsource game development"],
    readMins: 6,
    body: `
<p>Choosing a development partner is a bigger decision than choosing a technology. Here are the questions that separate dependable studios from expensive lessons — including the ones you should ask <em>us</em>.</p>

<h2>Ownership & legal</h2>
<ol>
<li><strong>Who owns the source code and IP, and when?</strong> The right answer: you do, on payment, with repository access from day one.</li>
<li><strong>Will you sign our NDA before we share details?</strong></li>
<li><strong>Which third-party assets or plugins will you use, and what are their licences?</strong> Asset Store licences have rules about redistribution.</li>
</ol>

<h2>Process & transparency</h2>
<ol start="4">
<li><strong>How often will I get a playable build?</strong> Weekly is a good standard. Monthly is too late to catch problems.</li>
<li><strong>Who will actually work on my project, and can I talk to them?</strong></li>
<li><strong>How do you report progress and budget burn?</strong></li>
<li><strong>What happens when something goes wrong?</strong> Ask for an example from a past project.</li>
</ol>

<h2>Pricing & contracts</h2>
<ol start="8">
<li><strong>Can you show the hours behind your estimate?</strong></li>
<li><strong>What's included — QA, store submission, documentation?</strong></li>
<li><strong>How are change requests priced?</strong></li>
<li><strong>What's the payment schedule?</strong> Milestone-based beats large upfront payments.</li>
<li><strong>Is there a warranty after launch?</strong></li>
<li><strong>Can I leave at a milestone and take everything with me?</strong></li>
</ol>

<h2>Technical depth</h2>
<ol start="14">
<li><strong>How will you hit performance targets on our lowest-end device?</strong> Listen for profiling, budgets and real-device testing.</li>
<li><strong>Can you show a project similar in genre or platform?</strong> If not, ask for a paid pilot sprint instead of trusting a pitch.</li>
</ol>

<h2>Red flags</h2>
<ul>
<li>Quotes that are dramatically lower than everyone else's.</li>
<li>Reluctance to give you repository access.</li>
<li>No written assumptions or exclusions.</li>
<li>Promises of guaranteed downloads, revenue or chart positions.</li>
</ul>
<p>We publish our answers to all of these on our <a href="{{root}}faq.html">FAQ page</a> — and we encourage you to compare.</p>
`,
  },
  {
    slug: "playable-ads-guide",
    title: "Playable Ads: What They Are, What They Cost and How to Make Ones That Convert",
    description: "A practical guide to playable ads for mobile games — formats, network limits, costs, timelines and creative best practices.",
    date: "2026-10-07",
    category: "Marketing",
    keywords: ["playable ads", "playable ad development", "mobile game user acquisition"],
    readMins: 6,
    body: `
<p>Playable ads let a potential player try your game inside the ad itself. Done well, they pre-qualify users — people who install after playing already know they like the game — which can improve retention as well as install rates.</p>

<h2>How playables work</h2>
<p>A playable is a small interactive HTML5 file, usually under a few megabytes, that runs inside an ad network's container. Each network has its own size limit, API (often MRAID) and rules about redirects and external requests. Unity developers can build them with Unity's Luna tooling, or with lightweight HTML5 libraries for the smallest builds.</p>

<h2>Anatomy of a converting playable</h2>
<ol>
<li><strong>Hook in the first 3 seconds</strong> — a clear tutorial hand or a tempting interaction.</li>
<li><strong>Core action, not menus</strong> — show the most satisfying moment of your game.</li>
<li><strong>Win or near-fail</strong> — both work; test them.</li>
<li><strong>End card with a clear call to install.</strong></li>
</ol>

<h2>Costs and timelines</h2>
<p>A first playable from existing game assets typically takes 1–2 weeks; additional variations (new hook, difficulty, end card) take one to a few days each. That's why we recommend producing playables in batches of 3–5 variations and testing them against each other. See our <a href="{{root}}services/playable-ads.html">playable ads service</a> for current pricing.</p>

<h2>Common mistakes</h2>
<ul>
<li>Showing a feature that isn't in the real game (also a store-policy risk).</li>
<li>Exceeding the network's file-size limit, forcing late cuts.</li>
<li>Testing only one variation — creative testing is a numbers game.</li>
<li>Ignoring the first 3 seconds, where most drop-off happens.</li>
</ul>
`,
  },
  {
    slug: "game-development-timeline-explained",
    title: "Game Development Timeline Explained: From Idea to Launch",
    description: "What happens in each phase of game development — discovery, prototype, production, QA, launch — and how long each realistically takes.",
    date: "2026-09-23",
    category: "Process",
    keywords: ["game development timeline", "how long does it take to make a game", "game development process"],
    readMins: 6,
    body: `
<p>Most game timelines slip for predictable reasons: unclear scope, late content, and testing squeezed at the end. Knowing the phases helps you plan budgets, marketing and investor conversations realistically.</p>

<h2>1. Discovery (1–2 weeks)</h2>
<p>Define the core loop, target audience, platforms, monetization and technical risks. Output: a design document, architecture plan, risk register and a reliable estimate. Skipping this phase is the most expensive way to save two weeks.</p>

<h2>2. Prototype (1–4 weeks)</h2>
<p>Prove the core mechanic is fun with placeholder art. Kill or pivot ideas here — it's cheap. For mobile, this is often when you run a marketability (CPI) test.</p>

<h2>3. Vertical slice (optional, 4–10 weeks)</h2>
<p>One small part of the game at final quality. Essential for larger projects and publisher or investor pitches because it proves both the vision and the team's velocity.</p>

<h2>4. Production (2–12+ months)</h2>
<p>Building content, features and systems in two-week sprints with weekly playable builds. Most of the budget lives here.</p>

<h2>5. QA, polish & soft launch (3–8 weeks)</h2>
<p>Device testing, performance tuning, store compliance and — for mobile games — a soft launch in a few markets to measure retention before spending on marketing.</p>

<h2>6. Launch & live ops (ongoing)</h2>
<p>Store submission, launch monitoring, then updates and events. Plan for ongoing maintenance from day one.</p>

<h2>Why we always add a buffer</h2>
<p>Every timeline we quote includes a 15% schedule buffer, and we list the specific things that could cause a delay — like late client feedback or third-party SDK issues. Read more on our <a href="{{root}}process.html">process page</a>.</p>
`,
  },
  {
    slug: "vr-training-simulation-roi",
    title: "VR Training Simulations: When They Pay Off (and When They Don't)",
    description: "How to evaluate the ROI of VR and 3D training simulations — use cases, costs, headset choices and how to measure learning outcomes.",
    date: "2026-09-09",
    category: "Enterprise",
    keywords: ["vr training", "vr training simulation cost", "enterprise vr", "serious games"],
    readMins: 7,
    body: `
<p>VR training is powerful — but not for everything. The best ROI comes from training that is dangerous, expensive, rare or hard to observe in real life. Here's how to decide if it's right for you.</p>

<h2>Strong use cases</h2>
<ul>
<li><strong>Hazardous procedures</strong> — working at height, chemical handling, electrical isolation.</li>
<li><strong>Expensive equipment</strong> — cranes, forklifts, production lines where downtime costs money.</li>
<li><strong>Rare events</strong> — emergencies, fire evacuations, equipment failures.</li>
<li><strong>Soft skills under pressure</strong> — difficult conversations, customer de-escalation.</li>
</ul>

<h2>Weak use cases</h2>
<ul>
<li>Information that a 5-minute video teaches just as well.</li>
<li>Content that changes every month (unless built with an editable scenario system).</li>
<li>Audiences without access to headsets or time to use them.</li>
</ul>

<h2>What drives the cost</h2>
<p>The number of scenarios, interaction realism, multi-user sessions, LMS integration and localization. A focused first module set is often far cheaper than a full curriculum — and lets you measure results before scaling. See our <a href="{{root}}services/training-simulations.html">training simulation service</a> for ranges.</p>

<h2>Choosing hardware</h2>
<p>Standalone headsets such as Meta Quest 3/3S are usually the most practical — no PC, easy to deploy with device management. PC VR is worth it only when you need very high visual fidelity. Building on OpenXR keeps your options open.</p>

<h2>Measuring ROI</h2>
<ul>
<li>Time to competency versus classroom training.</li>
<li>Error rates in assessed scenarios.</li>
<li>Reduction in incidents or equipment damage.</li>
<li>Trainer hours and travel saved.</li>
</ul>
<p>We report results via xAPI or SCORM into your LMS so L&D teams can track these metrics from day one.</p>
`,
  },
  {
    slug: "3d-product-configurator-for-ecommerce",
    title: "3D Product Configurators for E-commerce: Unity WebGL vs Lightweight Web 3D",
    description: "When a Unity-powered 3D configurator is worth it, when a lighter web viewer is enough, and how configurators affect sales.",
    date: "2026-08-26",
    category: "Enterprise",
    keywords: ["3d product configurator", "webgl configurator", "product visualization", "3d ecommerce"],
    readMins: 6,
    body: `
<p>3D configurators let customers build and see their exact product — the color, materials, options and price — before they buy. They are now common for cars, furniture, kitchens, bikes and industrial equipment.</p>

<h2>Two ways to build one</h2>
<h3>Lightweight web 3D (three.js, model-viewer)</h3>
<p>Best for simple products with a handful of options — fast to load and cheap to build. If that's all you need, we'll recommend it.</p>
<h3>Unity (Web, kiosk, tablet, AR)</h3>
<p>Best when you have complex option rules, many parts, high-end visuals, or want the same experience on your website, a showroom screen, a sales tablet and in AR — from one codebase.</p>

<h2>Features that matter most</h2>
<ul>
<li><strong>Rule engine</strong> — which options are compatible, and what they cost.</li>
<li><strong>Catalog integration</strong> — pull products and prices from Shopify, an ERP or a custom API so marketing can update without developers.</li>
<li><strong>Load time</strong> — show something interactive within seconds; stream the rest.</li>
<li><strong>Share & quote</strong> — let buyers save, share or export a configuration as a PDF quote.</li>
<li><strong>View in AR</strong> — for furniture and home products especially.</li>
</ul>

<h2>Getting started</h2>
<p>Start with your best-selling product and its most-asked-about options. Measure engagement and conversion, then expand. See our <a href="{{root}}services/3d-product-configurators.html">configurator service</a> for typical costs and timelines.</p>
`,
  },
];
