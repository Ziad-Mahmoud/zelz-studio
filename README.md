# ZELZ Studios — company website

A fast, SEO-ready static website for a Unity development studio, with a built-in FAQ and estimate chatbot. **No frameworks and no dependencies.** A ~600-line Node script turns the content files into plain HTML that runs on any host.

```
npm run build    # src/ → dist/
npm run serve    # http://localhost:4173
```

## What's inside

| Area | Where it comes from |
|---|---|
| Brand, contact, pricing model, team, testimonials | `src/config.mjs` ← **edit this first** |
| 19 Unity services (each one is its own SEO landing page) | `src/content/services.mjs` |
| 10 industry pages with pain point, offer and a low-risk first step | `src/content/industries.mjs` |
| Portfolio (labelled as internal R&D demos) | `src/content/portfolio.mjs` |
| FAQ (page + FAQPage schema + chatbot knowledge) | `src/content/faq.mjs` |
| 7 SEO articles | `src/content/articles.mjs` |
| Page templates | `build.mjs` |
| Design system | `src/assets/css/styles.css` |
| Chatbot | `src/assets/js/chatbot.js` (knowledge auto-generated into `kb.js`) |
| Estimator formula (shared by pricing page, chatbot and all price labels) | `src/assets/js/estimator.js` |

**Pages generated (41):** Home, Services plus 19 service pages, Industries, Work, Pricing (with live estimator), Process, About (vision, mission, values, team, stack), FAQ, Insights plus 7 articles, Contact, Careers, Brand & press kit, Privacy, Terms, 404. Also `sitemap.xml`, `robots.txt`, an RSS `feed.xml`, a web manifest, and an OG share image.

### How pricing stays honest
Every price on the site is computed as **team-hours × blended rate** (`pricing.rateLow`/`rateHigh` in config). Nothing is typed by hand. Change the rate or a service's hours, rebuild, and the pricing table, service pages, FAQ answers, schema markup and chatbot all update together.

### The chatbot
- Runs 100% in the browser. No API key, no server costs, and no visitor data leaves the page.
- Answers FAQs, explains services, and runs a 5-question estimate flow: product → scope → platforms → multiplayer → art → backend. The result shows a cost range, a timeline, team size, hours, assumptions, exclusions and one honest piece of advice.
- Hands off to a human (email, booking link, contact form), with the estimate pre-filled into the form.
- Optional upgrade: swap `handle()`'s fallback for a call to an LLM API through a small serverless function, keeping `kb.js` as its grounding context. Don't put API keys in front-end code.

## ⚠️ Before launch — must change
1. `src/config.mjs`: legal name, domain (`url`), emails, location, social links, `bookingUrl` (Calendly/Cal.com), `formEndpoint` (Formspree/Web3Forms; without it the form falls back to `mailto:`).
2. `team`: real names, photos and LinkedIn links. Real faces are the single biggest trust signal for a new studio.
3. **Check the name:** domain, a trademark search (WIPO Global Brand Database plus your national office), and handles on LinkedIn, X, YouTube and ArtStation. To rename, change `name`/`shortName` in config, then the text inside `src/assets/img/logo.svg` and `og-image.svg`, and re-render `og-image.png`.
4. **Pricing:** set `rateLow`/`rateHigh` to your real blended cost-plus-margin. The defaults are $30–45/h.
5. **Portfolio:** build the demos (see `GROWTH-PLAYBOOK.md`) or replace them. Never present a demo as client work.
6. **Legal:** have a lawyer review `privacy.html`/`terms.html`, and draft your MSA, SOW and NDA templates. The site promises IP transfer, a 60-day warranty and milestone billing, so your contracts must say the same.
7. Add analytics (Plausible or Umami are privacy-friendly with no cookie banner) and verify the site in Google Search Console and Bing Webmaster Tools, then submit `sitemap.xml`.

## Deploy
`dist/` is plain static files. Deploy to Cloudflare Pages, Netlify, Vercel or GitHub Pages with build command `node build.mjs` and output directory `dist`. Set `404.html` as the not-found page.

### Live hosting (current setup)
The site is hosted on **GitHub Pages** from the `Ziad-Mahmoud/zelz-studio` repository. Every push to `main` triggers `.github/workflows/deploy.yml`, which runs `node build.mjs` and publishes `dist/`. You don't need to commit `dist/`.

**Moving to your own domain later:** add the domain under the repo's *Settings → Pages → Custom domain*, point your DNS at GitHub, then change `site.url` in `src/config.mjs` and push.
