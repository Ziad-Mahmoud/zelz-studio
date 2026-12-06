/*  ZELZ assistant — a fully client-side FAQ + honest-estimate chatbot.
    No API keys, no server, no data leaves the browser. Knowledge comes from
    kb.js, which the build generates from the same content as the website.  */
(function () {
  "use strict";
  var KB = window.__KB, E = window.Estimator;
  if (!KB || !E) return;
  var me = document.currentScript && document.currentScript.src;
  var ROOT = me ? me.replace(/assets\/js\/chatbot\.js.*$/, "") : "";
  var P = KB.pricing, S = KB.site;
  var STORE = "zelz-chat-v1";

  // ───── UI ─────
  var ico = {
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    reset: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 2.6-6.4L3 8"/><path d="M3 3v5h5"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/></svg>',
    bot: '<svg viewBox="0 0 40 40"><path d="M8.5 10.5h18.5L10.5 29.5h21" fill="none" stroke="#1a0d05" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="33.6" cy="10.5" r="3.1" fill="#1a0d05"/></svg>',
  };
  var launcher = el("button", "chat-launcher", '<span class="dot"></span>' + ico.chat + '<span class="lbl">Ask about cost & timeline</span>');
  launcher.setAttribute("aria-label", "Open chat assistant");
  var panel = el("section", "chat-panel");
  panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", S.name + " assistant");
  panel.innerHTML =
    '<div class="chat-head"><div class="bot-av">' + ico.bot + '</div><div><b>' + esc(S.name.split(" ")[0]) + ' Assistant</b><small><span class="live-dot"></span>Instant answers · honest estimates</small></div>' +
    '<button type="button" data-reset aria-label="Restart conversation" title="Restart" style="margin-left:auto">' + ico.reset + '</button><button type="button" data-close aria-label="Close chat" style="margin-left:0">' + ico.close + "</button></div>" +
    '<div class="chat-log" aria-live="polite"></div><div class="quick"></div>' +
    '<form class="chat-form"><input type="text" placeholder="Ask about price, timeline, AR, VR…" aria-label="Your message" autocomplete="off" maxlength="400"><button type="submit" aria-label="Send">' + ico.send + "</button></form>" +
    '<div class="chat-foot">Automated assistant · estimates are ranges, not quotes · a human replies within ' + esc(S.responseTime) + "</div>";
  document.body.appendChild(launcher);
  document.body.appendChild(panel);
  var log = panel.querySelector(".chat-log"), quick = panel.querySelector(".quick"), form = panel.querySelector("form"), input = form.querySelector("input");

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function link(path, text) { return '<a href="' + ROOT + path + '">' + text + "</a>"; }
  function save() { try { sessionStorage.setItem(STORE, JSON.stringify({ log: log.innerHTML, chips: lastChips, flow: flow })); } catch (e) {} }

  var lastChips = [];
  function chips(list) {
    lastChips = list || [];
    quick.innerHTML = "";
    lastChips.forEach(function (c) {
      var b = el("button", "", esc(c.label));
      b.type = "button";
      b.addEventListener("click", function () { userSay(c.label); handle(c.value != null ? c.value : c.label, true); });
      quick.appendChild(b);
    });
  }
  function add(html, who) {
    var m = el("div", "msg " + who, html);
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    save();
    return m;
  }
  function userSay(t) { add(esc(t), "user"); }
  function botSay(html, nextChips) {
    chips([]);
    var t = el("div", "msg bot typing", "<i></i><i></i><i></i>");
    log.appendChild(t);
    log.scrollTop = log.scrollHeight;
    setTimeout(function () { t.remove(); add(html, "bot"); chips(nextChips || DEFAULT_CHIPS); }, Math.min(900, 280 + html.length * 1.2));
  }

  var DEFAULT_CHIPS = [
    { label: "💰 Estimate my project", value: "__estimate" },
    { label: "What can you build?", value: "__services" },
    { label: "How long does it take?" },
    { label: "Who owns the IP?" },
    { label: "Talk to a human", value: "__human" },
  ];

  // ───── NLU (keyword scoring — simple, predictable, private) ─────
  var STOP = "a an the is are am do does did i we you to of for in on and or my our your it me can could would will with how what which who about please be this that there have has".split(" ");
  function norm(t) { return " " + t.toLowerCase().replace(/[^a-z0-9+&\s-]/g, " ").replace(/\s+/g, " ").trim() + " "; }
  function has(t, phrase) { return t.indexOf(" " + phrase.toLowerCase() + " ") !== -1 || (phrase.length > 4 && t.indexOf(phrase.toLowerCase()) !== -1); }
  function words(t) { return t.trim().split(" ").filter(function (w) { return w.length > 2 && STOP.indexOf(w) === -1; }); }

  function scoreService(t) {
    var best = null, bs = 0;
    KB.services.forEach(function (s) {
      var sc = 0;
      s.keywords.forEach(function (k) { if (has(t, k)) sc += k.indexOf(" ") > -1 ? 3 : 2; });
      if (has(t, s.name.toLowerCase())) sc += 4;
      if (sc > bs) { bs = sc; best = s; }
    });
    return { s: best, score: bs };
  }
  function scoreFaq(t) {
    var best = null, bs = 0, tw = words(t);
    KB.faq.forEach(function (f) {
      var sc = 0;
      f.k.forEach(function (k) { if (has(t, k)) sc += k.indexOf(" ") > -1 ? 3 : 2; });
      var qw = words(norm(f.q));
      tw.forEach(function (w) { if (qw.indexOf(w) > -1) sc += 1; });
      if (sc > bs) { bs = sc; best = f; }
    });
    return { f: best, score: bs };
  }
  var RX = {
    hi: /^\s*(hi|hello|hey|salam|salaam|good (morning|afternoon|evening)|yo|marhaba)\b/,
    thanks: /\b(thanks|thank you|thx|cheers|appreciate)\b/,
    bye: /\b(bye|goodbye|see you|that's all|thats all)\b/,
    price: /\b(cost|costs|price|prices|pricing|budget|how much|quote|estimate|rate|rates|expensive|cheap|afford)\b/,
    time: /\b(how long|timeline|time|duration|weeks|months|deadline|when can|how fast|how quickly)\b/,
    human: /\b(human|person|someone|call|phone|email|contact|talk to|speak|meeting|book|whatsapp|reach)\b/,
    services: /\b(what (can|do) you (build|make|do|offer)|services|what do you offer|capabilities|what kind)\b/,
    portfolio: /\b(portfolio|previous work|past work|examples|case stud|projects you|your work|showreel|demo)\b/,
    unsure: /\b(not sure|don'?t know|no idea|help me decide|recommend)\b/,
  };

  // ───── Estimator flow ─────
  var flow = null; // { step, svc, opts }
  var TYPE_CHIPS = ["mobile-game-development", "hyper-casual-prototypes", "pc-console-games", "vr-development", "ar-app-development", "training-simulations", "3d-product-configurators", "playable-ads", "webgl-browser-games", "digital-twins", "gamification-advergames", "edutainment", "mid-core-games", "interactive-installations", "porting-optimization"];
  function svcBy(slug) { return KB.services.find(function (s) { return s.slug === slug; }); }

  function startEstimate(slug) {
    flow = { step: "type", opts: {} };
    if (slug && svcBy(slug) && svcBy(slug).hours) { flow.svc = svcBy(slug); return askScope(); }
    botSay("Let's get you an honest range. <b>What are you building?</b><br><span class='small'>Pick the closest — you can describe it in your own words too.</span>",
      TYPE_CHIPS.map(function (s) { return { label: svcBy(s).name, value: "__t:" + s }; }).slice(0, 10).concat([{ label: "Something else", value: "__t:other" }]));
  }
  function askScope() {
    flow.step = "scope";
    botSay("<b>" + esc(flow.svc.name) + "</b> — got it. <b>What stage are you aiming for?</b><ul><li><b>Prototype</b> — prove the idea / pitch investors</li><li><b>MVP</b> — first public release</li><li><b>Full production</b> — content-rich, polished launch</li></ul>",
      [{ label: "Prototype", value: "__s:prototype" }, { label: "MVP / first release", value: "__s:mvp" }, { label: "Full production", value: "__s:full" }]);
  }
  function askPlatforms() {
    flow.step = "plat";
    botSay("<b>How many platforms?</b> (e.g. iOS + Android = 2, Quest + PC VR = 2, Web only = 1)",
      [{ label: "1 platform", value: "__p:1" }, { label: "2 platforms", value: "__p:2" }, { label: "3 platforms", value: "__p:3" }, { label: "4+ platforms", value: "__p:4" }]);
  }
  function askMultiplayer() {
    if (!flow.svc.multiplayer) { flow.opts.multiplayer = "none"; return askArt(); }
    flow.step = "mp";
    botSay("<b>Do users interact with each other?</b>",
      [{ label: "No — single player", value: "__m:none" }, { label: "Async (leaderboards, turns)", value: "__m:async" }, { label: "Real-time multiplayer", value: "__m:realtime" }]);
  }
  function askArt() {
    flow.step = "art";
    botSay("<b>Who provides the art?</b>",
      [{ label: "We have the art", value: "__a:client" }, { label: "You — stylized", value: "__a:stylized" }, { label: "You — high-fidelity 3D", value: "__a:premium" }]);
  }
  function askBackend() {
    flow.step = "be";
    botSay("Last one: <b>do you need accounts, cloud saves, analytics dashboards or live-ops tools</b> (events, remote config)?",
      [{ label: "Yes", value: "__b:1" }, { label: "No / not sure yet", value: "__b:0" }]);
  }
  function showEstimate() {
    var r = E.estimate(flow.svc, flow.opts, P);
    var f = r.factors;
    var txt = flow.svc.name + " — " + r.costText + ", " + r.weeksText;
    var disc = P.foundingClient ? "<p class='small'>🔥 Founding-client offer: " + P.foundingClient.discountPercent + "% off for our first " + P.foundingClient.slots + " clients (in exchange for a case study).</p>" : "";
    var html =
      "<p>Here's an honest range for your project:</p>" +
      "<div class='est'><span class='small' style='color:var(--muted)'>" + esc(flow.svc.name) + "</span><b class='big'>" + r.costText + "</b>" +
      "<div class='row'><span>Timeline</span><b>" + r.weeksText + "</b></div>" +
      "<div class='row'><span>Team</span><b>" + r.team + " people</b></div>" +
      "<div class='row'><span>Effort</span><b>" + r.hours[0].toLocaleString() + "–" + r.hours[1].toLocaleString() + " h</b></div>" +
      "<div class='row'><span>Scope</span><b>" + esc(f.scope.split(" /")[0]) + "</b></div>" +
      "<div class='row'><span>Platforms</span><b>" + f.platforms + "</b></div>" +
      (flow.svc.multiplayer ? "<div class='row'><span>Multiplayer</span><b>" + esc(f.multiplayer.split(" (")[0]) + "</b></div>" : "") +
      "<div class='row'><span>Art</span><b>" + esc(f.art) + "</b></div></div>" +
      "<p class='small'><b>Why a range?</b> The low end assumes a tight, well-defined scope; the high end covers the unknowns projects like this typically hit. Both use our blended team rate of ~" + P.symbol + E.blended(P) + "/h. Includes QA, project management, store submission and a 15% schedule buffer. <b>Excludes</b> marketing, server hosting and third-party licences.</p>" +
      "<p class='small'><b>Honest advice:</b> " + advice(flow.svc, flow.opts, r) + "</p>" + disc +
      "<p>Want a written quote? " + link("contact.html?service=" + flow.svc.slug + "&estimate=" + encodeURIComponent(r.costText + " / " + r.weeksText), "Send us a brief") + " — you'll get it within " + esc(S.estimateTurnaround) + ".</p>";
    flow = null;
    botSay(html, [{ label: "📩 Get a written quote", value: "__go:contact.html" }, { label: "Estimate another project", value: "__estimate" }, { label: "How do payments work?" }, { label: "What's a discovery sprint?" }]);
    try { sessionStorage.setItem("zelz-last-estimate", txt); } catch (e) {}
  }
  function advice(svc, o, r) {
    if (o.scope === "full") return "Most successful projects ship smaller first. Consider an MVP to validate with real users, then scale — it usually cuts risk and the first invoice by half.";
    if (o.multiplayer === "realtime") return "Real-time multiplayer is the biggest cost and risk driver here. Async features (leaderboards, ghost races, trading) give a social feel for a fraction of the cost — worth discussing.";
    if (o.platforms >= 3) return "Launching on fewer platforms first lets you learn faster and spend less; Unity makes adding platforms later relatively cheap.";
    if (r.cost[1] > 60000) return "At this size, start with our " + P.symbol + P.discoverySprint.price.toLocaleString() + " discovery sprint — it turns this range into a fixed or capped price, and it's credited to the build.";
    if (o.scope === "prototype") return "Great way to start. A prototype answers 'is it fun / does it work?' before you commit a production budget.";
    return "This range is typical for a focused first release. A short discovery sprint will narrow it to a fixed or capped price.";
  }

  // ───── Responses ─────
  function serviceAnswer(s, mode) {
    var body = "<p><b>" + esc(s.name) + "</b> — " + esc(s.short) + "</p>" +
      "<div class='est'><div class='row'><span>Typical range</span><b>" + esc(s.priceText) + "</b></div><div class='row'><span>Timeline</span><b>" + esc(s.timeText) + "</b></div><div class='row'><span>Billed</span><b>" + esc(s.unit) + "</b></div></div>" +
      (mode === "time" ? "<p class='small'>Timelines include a 15% buffer. The biggest drivers are content volume, platforms, multiplayer and how quickly feedback comes back from your side.</p>" : "") +
      "<p class='small'>Tech: " + s.stack.map(esc).join(", ") + ". " + link("services/" + s.slug + ".html", "Full details →") + "</p>";
    var next = [];
    if (s.hours) next.push({ label: "Estimate my " + s.name.split(" ")[0] + " project", value: "__est:" + s.slug });
    next.push({ label: "See the service page", value: "__go:services/" + s.slug + ".html" }, { label: "Talk to a human", value: "__human" });
    botSay(body, next);
  }
  function servicesOverview() {
    var cats = {};
    KB.services.forEach(function (s) { (cats[s.category] = cats[s.category] || []).push(s); });
    var html = "<p>Anything Unity can ship. The main areas:</p><ul>" + Object.keys(cats).map(function (c) {
      return "<li><b>" + esc(c) + ":</b> " + cats[c].map(function (s) { return link("services/" + s.slug + ".html", esc(s.name)); }).join(", ") + "</li>";
    }).join("") + "</ul><p class='small'>Tell me about your idea and I'll point you to the right one.</p>";
    botSay(html, [{ label: "Mobile games" }, { label: "VR / AR" }, { label: "Training simulations" }, { label: "3D configurators" }, { label: "💰 Estimate my project", value: "__estimate" }]);
  }
  function human() {
    botSay("Of course. Real people, real answers:<ul><li>📩 New projects: <a href='mailto:" + esc(S.salesEmail) + "'>" + esc(S.salesEmail) + "</a></li><li>💬 General: <a href='mailto:" + esc(S.email) + "'>" + esc(S.email) + "</a></li>" +
      (S.bookingUrl ? "<li>📅 <a href='" + esc(S.bookingUrl) + "' target='_blank' rel='noopener'>Book a 30-min call</a></li>" : "") +
      "<li>📝 " + link("contact.html", "Project form") + " — written estimate within " + esc(S.estimateTurnaround) + "</li></ul><p class='small'>We reply within " + esc(S.responseTime) + ". " + esc(S.timezoneNote) + "</p>",
      [{ label: "Open the contact form", value: "__go:contact.html" }, { label: "Can you sign an NDA?" }, { label: "💰 Estimate my project", value: "__estimate" }]);
  }
  function fallback() {
    botSay("I'm a simple assistant, so I might have missed that — sorry. I'm good at <b>pricing, timelines, services, process, ownership and payment questions</b>. For anything else, a human will answer at <a href='mailto:" + esc(S.email) + "'>" + esc(S.email) + "</a> within " + esc(S.responseTime) + ".", DEFAULT_CHIPS);
  }

  // ───── Router ─────
  function handle(raw, fromChip) {
    var v = String(raw);
    // control values from chips
    if (v.indexOf("__") === 0) {
      var cmd = v.slice(2), arg = cmd.split(":")[1];
      if (cmd === "estimate") return startEstimate();
      if (cmd === "services") return servicesOverview();
      if (cmd === "human") return human();
      if (cmd.indexOf("go:") === 0) { location.href = ROOT + cmd.slice(3); return; }
      if (cmd.indexOf("est:") === 0) return startEstimate(arg);
      if (flow) {
        if (cmd.indexOf("t:") === 0) {
          if (arg === "other") { flow = null; return botSay("No problem — describe it in a sentence (e.g. “a museum touch table” or “a multiplayer quiz app”) and I'll match it, or " + link("contact.html", "send us a brief") + " and we'll scope it with you.", DEFAULT_CHIPS); }
          flow.svc = svcBy(arg); return askScope();
        }
        if (cmd.indexOf("s:") === 0) { flow.opts.scope = arg; return askPlatforms(); }
        if (cmd.indexOf("p:") === 0) { flow.opts.platforms = +arg; return askMultiplayer(); }
        if (cmd.indexOf("m:") === 0) { flow.opts.multiplayer = arg; return askArt(); }
        if (cmd.indexOf("a:") === 0) { flow.opts.art = arg; return askBackend(); }
        if (cmd.indexOf("b:") === 0) { flow.opts.backend = arg === "1"; return showEstimate(); }
      }
      return fallback();
    }

    var t = norm(v);
    // free text during the estimate flow: try to interpret it
    if (flow) {
      if (flow.step === "type") { var m = scoreService(t); if (m.score >= 2 && m.s.hours) { flow.svc = m.s; return askScope(); } }
      if (flow.step === "scope") { if (/proto|poc|proof|demo|pitch/.test(t)) return handle("__s:prototype"); if (/mvp|first|basic|small|launch/.test(t)) return handle("__s:mvp"); if (/full|complete|big|polish/.test(t)) return handle("__s:full"); }
      if (flow.step === "plat") { var n = t.match(/\d/); if (n) return handle("__p:" + Math.min(4, +n[0])); if (/both|ios and android|android and ios/.test(t)) return handle("__p:2"); }
      if (flow.step === "mp") { if (/real|live|pvp|co-?op|online/.test(t)) return handle("__m:realtime"); if (/async|leader|turn/.test(t)) return handle("__m:async"); if (/no|single|solo|offline/.test(t)) return handle("__m:none"); }
      if (flow.step === "art") { if (/(we|i) (have|provide|own)|our art|have art/.test(t)) return handle("__a:client"); if (/real|high|aaa|photo/.test(t)) return handle("__a:premium"); if (/styl|cartoon|low|simple|you/.test(t)) return handle("__a:stylized"); }
      if (flow.step === "be") { if (/\byes|need|sure|yep|yeah/.test(t)) return handle("__b:1"); if (/\bno|not|nope|later/.test(t)) return handle("__b:0"); }
      if (/cancel|stop|nevermind|never mind|restart/.test(t)) { flow = null; return botSay("No problem — estimate cancelled. What else can I help with?"); }
      // otherwise fall through and answer the question, keeping the flow alive
    }

    if (RX.hi.test(t) && words(t).length <= 3) return botSay("Hi! 👋 I can give you honest price and timeline ranges, explain how we work, or connect you with the team. What are you planning to build?");
    if (RX.thanks.test(t) && words(t).length <= 4) return botSay("You're welcome! Anything else — or shall I connect you with the team?");
    if (RX.bye.test(t)) return botSay("Thanks for stopping by! When you're ready, " + link("contact.html", "send us a brief") + " and you'll get a written estimate within " + esc(S.estimateTurnaround) + ". 👋");

    var sm = scoreService(t), fm = scoreFaq(t);
    var wantsPrice = RX.price.test(t), wantsTime = RX.time.test(t);

    if (/\b(human|person|real people|contact you|contact|email|phone|call me|whatsapp|book a call|meeting|sales)\b/.test(t) && sm.score < 2) return human();
    if (RX.human.test(t) && fm.score < 4 && sm.score < 2) return human();
    if (RX.services.test(t)) return servicesOverview();
    if (RX.portfolio.test(t) && sm.score < 2) return botSay("We're a new studio, so we're upfront about it: our " + link("portfolio.html", "Work page") + " shows internal R&D demos — one per Unity vertical — built to prove our pipeline, clearly labelled as such. We'll happily send a test build to your own device. Client case studies are added as projects launch.", [{ label: "Why should we trust a new studio?" }, { label: "💰 Estimate my project", value: "__estimate" }, { label: "Talk to a human", value: "__human" }]);

    if (sm.score >= 2 && wantsPrice && sm.s.hours) {
      botSay("<b>" + esc(sm.s.name) + "</b> typically runs <b>" + esc(sm.s.priceText) + "</b> over <b>" + esc(sm.s.timeText) + "</b> for a first release on one platform. Want a range for <i>your</i> scope? Four quick questions:", [{ label: "Yes, estimate it", value: "__est:" + sm.s.slug }, { label: "See the service page", value: "__go:services/" + sm.s.slug + ".html" }]);
      return;
    }
    if (sm.score >= 2 && (sm.score >= fm.score || wantsTime)) return serviceAnswer(sm.s, wantsTime ? "time" : "");
    if (wantsPrice && fm.score < 5) {
      var pf = KB.faq[0];
      return botSay(esc(pf.a), [{ label: "💰 Estimate my project", value: "__estimate" }, { label: "Payment terms?" }, { label: "Why ranges?" }, { label: "Any discounts?" }]);
    }
    if (fm.score >= 2) {
      var extra = fm.f.group === "Pricing & payment" ? [{ label: "💰 Estimate my project", value: "__estimate" }] : [];
      return botSay(esc(fm.f.a) + (flow ? "<p class='small'>(Your estimate is still in progress — pick an option below to continue.)</p>" : ""), flow ? lastFlowChips() : extra.concat(relatedChips(fm.f)));
    }
    if (RX.unsure.test(t)) return botSay("Happy to help you decide. What's the <b>goal</b> — entertain players, train people, sell a product, or market a brand? Tell me in a sentence, or explore by area:", [{ label: "Entertain players", value: "Mobile games" }, { label: "Train people", value: "Training simulations" }, { label: "Sell a product", value: "3D configurators" }, { label: "Market a brand", value: "Advergames" }]);
    return fallback();
  }
  function lastFlowChips() {
    var map = { type: startEstimate, scope: askScope, plat: askPlatforms, mp: askMultiplayer, art: askArt, be: askBackend };
    setTimeout(function () { (map[flow.step] || startEstimate)(); }, 1200);
    return [];
  }
  function relatedChips(f) {
    var pool = KB.faq.filter(function (x) { return x.group === f.group && x.q !== f.q; }).slice(0, 2).map(function (x) { return { label: x.q }; });
    return pool.concat([{ label: "Talk to a human", value: "__human" }]);
  }

  // ───── Wiring ─────
  var started = false;
  function open(topic) {
    panel.hidden = false; launcher.hidden = true;
    if (!started) {
      started = true;
      var restored = false;
      try { var st = JSON.parse(sessionStorage.getItem(STORE) || "null"); if (st && st.log) { log.innerHTML = st.log; flow = st.flow; chips(st.chips); restored = true; log.scrollTop = log.scrollHeight; } } catch (e) {}
      if (!restored && !topic) greet();
      if (!restored && topic) add("Hi! 👋 I'm the " + esc(S.name) + " assistant.", "bot");
    }
    if (topic === "estimate") { userSay("I'd like an estimate"); startEstimate(); }
    else if (topic && svcBy(topic)) { userSay("Estimate a " + svcBy(topic).name + " project"); startEstimate(topic); }
    setTimeout(function () { input.focus({ preventScroll: true }); }, 50);
  }
  function greet() {
    add("Hi! 👋 I'm the " + esc(S.name) + " assistant. I give <b>honest price & timeline ranges</b> and answer common questions instantly — no sales pitch, no email required.", "bot");
    botSay("What would you like to know?", DEFAULT_CHIPS);
  }
  function close() { panel.hidden = true; launcher.hidden = false; launcher.focus(); }
  launcher.addEventListener("click", function () { open(); });
  panel.querySelector("[data-close]").addEventListener("click", close);
  panel.querySelector("[data-reset]").addEventListener("click", function () { flow = null; log.innerHTML = ""; try { sessionStorage.removeItem(STORE); } catch (e) {} greet(); });
  panel.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = input.value.trim();
    if (!v) return;
    input.value = "";
    userSay(v);
    handle(v);
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-open-chat]");
    if (b) { e.preventDefault(); open(b.getAttribute("data-chat-topic")); }
  });
  // restore open state across pages
  try { if (sessionStorage.getItem(STORE + "-open") === "1") open(); } catch (e) {}
  new MutationObserver(function () { try { sessionStorage.setItem(STORE + "-open", panel.hidden ? "0" : "1"); } catch (e) {} }).observe(panel, { attributes: true, attributeFilter: ["hidden"] });
})();
