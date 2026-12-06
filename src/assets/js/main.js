(function () {
  "use strict";
  document.documentElement.classList.remove("no-js");

  // Mobile nav
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", function (e) { if (e.target.tagName === "A") nav.classList.remove("open"); });
  }

  // Reveal on scroll
  var els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add("in"); });

  // Filter chips (services, portfolio)
  document.querySelectorAll("[data-filter]").forEach(function (bar) {
    var grid = document.querySelector(bar.getAttribute("data-filter"));
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-f]");
      if (!b || !grid) return;
      bar.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      var f = b.getAttribute("data-f");
      grid.querySelectorAll("[data-cat]").forEach(function (c) { c.style.display = f === "all" || c.getAttribute("data-cat") === f ? "" : "none"; });
    });
  });

  // Hero embers (canvas particles) — lightweight, paused when off-screen or reduced motion
  var cv = document.getElementById("embers");
  if (cv && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var ctx = cv.getContext("2d"), W, H, dpr = Math.min(window.devicePixelRatio || 1, 2), parts = [], running = true;
    function size() { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function spawn(initial) {
      return { x: Math.random() * W, y: initial ? Math.random() * H : H + 10, r: Math.random() * 2 + 0.6, vy: -(Math.random() * 0.5 + 0.2), vx: (Math.random() - 0.5) * 0.25, life: Math.random() * 0.6 + 0.4, hue: Math.random() < 0.82 ? 22 + Math.random() * 18 : 172 };
    }
    size();
    var count = Math.min(90, Math.round(W / 14));
    for (var i = 0; i < count; i++) parts.push(spawn(true));
    window.addEventListener("resize", size);
    new IntersectionObserver(function (e) { running = e[0].isIntersecting; if (running) requestAnimationFrame(tick); }).observe(cv);
    function tick() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.x += p.vx + Math.sin((p.y + i) / 60) * 0.15; p.y += p.vy;
        var a = Math.max(0, Math.min(1, p.y / H)) * p.life;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
        ctx.fillStyle = "hsla(" + p.hue + ",100%,62%," + a + ")";
        ctx.shadowBlur = 8; ctx.shadowColor = "hsla(" + p.hue + ",100%,60%," + a + ")";
        ctx.fill();
        if (p.y < -10) parts[i] = spawn(false);
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // Pricing-page estimator
  var est = document.querySelector("[data-estimator]");
  if (est && window.Estimator && window.__KB) {
    var KB = window.__KB;
    var val = function (n) { var el = est.querySelector('input[name="' + n + '"]:checked'); return el ? el.value : null; };
    var out = function (k) { return est.querySelector('[data-out="' + k + '"]'); };
    var typeSel = est.querySelector("#e-type");
    var mpField = est.querySelector("[data-mp]");
    var run = function () {
      var svc = KB.services.find(function (s) { return s.slug === typeSel.value; });
      mpField.style.display = svc.multiplayer ? "" : "none";
      var r = Estimator.estimate(svc, { scope: val("e-scope"), platforms: +val("e-plat"), multiplayer: svc.multiplayer ? val("e-mp") : "none", art: val("e-art"), backend: val("e-be") === "1" }, KB.pricing);
      out("cost").textContent = r.costText;
      out("weeks").textContent = r.weeksText;
      out("team").textContent = r.team + " people";
      out("hours").textContent = r.hours[0].toLocaleString() + "–" + r.hours[1].toLocaleString() + " h";
      out("link").href = "contact.html?service=" + svc.slug + "&estimate=" + encodeURIComponent(r.costText + " / " + r.weeksText);
    };
    est.addEventListener("change", run);
    run();
  }

  // Contact form: prefill from query, submit via endpoint or mailto fallback
  var form = document.getElementById("contact-form");
  if (form) {
    var q = new URLSearchParams(location.search);
    if (q.get("service")) { var sel = form.querySelector("#c-service"); if (sel) sel.value = q.get("service"); }
    if (q.get("estimate")) { var ta = form.querySelector("#c-msg"); ta.value = "Estimator result: " + q.get("estimate") + "\n\n"; }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = form.querySelector(".form-status");
      if (!form.checkValidity()) { status.textContent = "Please fill in your name, a valid email and project details."; status.style.color = "#FFB347"; form.reportValidity(); return; }
      if (form._gotcha && form._gotcha.value) return;
      var data = new FormData(form);
      var endpoint = form.getAttribute("data-endpoint");
      if (endpoint) {
        status.textContent = "Sending…"; status.style.color = "";
        fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } })
          .then(function (r) { if (!r.ok) throw new Error(); status.textContent = "Thanks! We'll reply within 1 business day."; status.style.color = "#2DD4BF"; form.reset(); })
          .catch(function () { status.textContent = "Something went wrong — please email us directly."; status.style.color = "#FFB347"; });
      } else {
        var body = []; data.forEach(function (v, k) { if (k !== "_gotcha" && v) body.push(k + ": " + v); });
        location.href = "mailto:" + form.getAttribute("data-mailto") + "?subject=" + encodeURIComponent("Project inquiry — " + (data.get("company") || data.get("name"))) + "&body=" + encodeURIComponent(body.join("\n"));
        status.textContent = "Opening your email app…"; status.style.color = "#2DD4BF";
      }
    });
  }
})();
