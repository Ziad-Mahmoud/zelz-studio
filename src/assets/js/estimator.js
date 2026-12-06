/*  ZELZ honest estimator — shared by the build (Node) and the chatbot (browser).
    Every number is hours × blended rate. Ranges are deliberately wide: real
    scope is only known after discovery, and we say so. */
(function (root) {
  var SCOPE = {
    prototype: { k: 0.35, label: "Prototype / proof of concept" },
    mvp: { k: 1, label: "MVP / first public release" },
    full: { k: 2.1, label: "Full production with content & polish" },
  };
  var MULTIPLAYER = {
    none: { k: 1, label: "Single-player / single-user" },
    async: { k: 1.2, label: "Async (leaderboards, turn-based, trading)" },
    realtime: { k: 1.5, label: "Real-time multiplayer" },
  };
  var ART = {
    client: { k: 0.8, label: "You provide the art" },
    stylized: { k: 1, label: "Stylized 2D/3D by us" },
    premium: { k: 1.4, label: "High-fidelity 3D by us" },
  };

  function teamSize(h) {
    if (h < 60) return 1;
    if (h < 600) return 2;
    if (h < 1800) return 3;
    if (h < 4500) return 5;
    return 7;
  }

  function roundMoney(v) {
    var step = v < 5000 ? 250 : v < 30000 ? 500 : v < 150000 ? 1000 : 5000;
    return Math.round(v / step) * step;
  }

  function money(v, pricing) {
    var s = (pricing && pricing.symbol) || "$";
    if (v >= 1000) {
      var k = v / 1000;
      return s + (k >= 100 ? Math.round(k) : Math.round(k * 10) / 10) + "k";
    }
    return s + Math.round(v);
  }

  function blended(pricing) {
    return (pricing.rateLow + pricing.rateHigh) / 2;
  }

  function weeks(h) {
    var t = teamSize(h);
    return Math.max(1, Math.ceil(h / (t * 30)));
  }

  /** product: { hours:[lo,hi], ... }  opts: { scope, platforms, multiplayer, art, backend } */
  function estimate(product, opts, pricing) {
    opts = opts || {};
    var s = SCOPE[opts.scope || "mvp"] || SCOPE.mvp;
    var mp = MULTIPLAYER[opts.multiplayer || "none"] || MULTIPLAYER.none;
    var art = ART[opts.art || "stylized"] || ART.stylized;
    var platforms = Math.max(1, Math.min(6, opts.platforms || 1));
    var plat = 1 + 0.15 * (platforms - 1);
    var backend = opts.backend ? 1.15 : 1;
    var k = s.k * mp.k * art.k * plat * backend;
    var hLo = Math.round(product.hours[0] * k);
    var hHi = Math.round(product.hours[1] * k);
    // One blended rate (midpoint) for both ends, so the range reflects scope uncertainty only
    var rate = blended(pricing);
    var costLo = roundMoney(hLo * rate);
    var costHi = roundMoney(hHi * rate);
    var wLo = weeks(hLo);
    var wHi = Math.ceil(weeks(hHi) * 1.15); // 15% schedule buffer, always
    return {
      hours: [hLo, hHi],
      cost: [costLo, costHi],
      costText: money(costLo, pricing) + " – " + money(costHi, pricing),
      weeks: [wLo, wHi],
      weeksText: wLo === wHi ? wLo + " weeks" : wLo + "–" + wHi + " weeks",
      team: teamSize(hLo) === teamSize(hHi) ? String(teamSize(hLo)) : teamSize(hLo) + "–" + teamSize(hHi),
      factors: {
        scope: s.label,
        multiplayer: mp.label,
        art: art.label,
        platforms: platforms,
        backend: !!opts.backend,
      },
    };
  }

  /** Baseline (MVP, single platform, stylized art) used on pricing & service pages */
  function baseline(product, pricing) {
    if (!product.hours) return null;
    return estimate(product, { scope: "mvp" }, pricing);
  }

  var api = { estimate: estimate, baseline: baseline, money: money, blended: blended, SCOPE: SCOPE, MULTIPLAYER: MULTIPLAYER, ART: ART };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Estimator = api;
})(typeof window !== "undefined" ? window : this);
