/* VRM pricing — SINGLE SOURCE OF TRUTH for every active price on the site (AMD, numbers only).
   Used by: package cards, Custom Project strip, additional-price tables, maintenance cards, service pop-ups / pages,
   project calculator, configurator budget + maintenance options, lead payload. Labels live in vrm-pricing-i18n.js.
   Historical leads / old "signature" package keys are NOT changed. Version goes into every submitted estimate. */
window.VRM_PRICING = {
  version: "2026-12-25.v3-promo",
  currency: "AMD",
  packages: {
    launch:   { base: 49900,  pages: 1, langExtra: 14900, days: [3, 7],   revisions: 2, supportDays: 14, cfgType: "landing" },
    business: { base: 139900, pages: 5, langExtra: 24900, days: [7, 14],  revisions: 3, supportDays: 30, cfgType: "business" },
    ecom:     { base: 249900, pages: 5, langExtra: 39900, days: [14, 25], revisions: 3, supportDays: 30, cfgType: "ecom" }
  },
  /* PROMOTION: the numbers in packages.*.base (and services with promo: true) stay the REGULAR prices and are shown crossed out;
     the promotional price is calculated from "pct" (see salePrice). starts/ends are Yerevan dates, both days included.
     After "ends", or with on: false, the site shows the regular prices again by itself.
     Only package starting prices are discounted: extra pages, languages, features and maintenance are not. */
  promo: { on: true, pct: 30, starts: "2026-12-25", ends: "2027-01-31" },
  order: ["launch", "business", "ecom"],
  recommended: "business",
  custom: { quote: true, cfgType: "custom" },          /* Custom Project: never a number */
  page: { std: 9900, complex: 19900 },
  contentPerPageFrom: 4900,
  revision: 9900,
  design: { std: 0, brand: 29900, prem: 59900 },        /* mutually exclusive */
  anim: { basic: 0, adv: 19900, inter: 39900, cin: 79900 }, /* mutually exclusive; "cin" is a starting-from price */
  animFrom: ["cin"],
  feat: {
    advForm: 9900, calc: 24900, blog: 24900, cms: 39900, booking: 39900, search: 19900, pay: 49900, promo: 19900,
    dash: 59900, auth: 39900, crm: 49900, tgbot: 29900, emailauto: 19900, db: 29900, admin: 79900, seoAdv: 29900
  },
  /* package-aware rules (no duplicate charges) */
  covers: { dash: ["auth"], admin: ["cms"] },           /* selecting the key makes the listed features "included" */
  requiresPkg: { promo: ["ecom"] },                     /* promo codes only make sense with a shop */
  included: { all: ["design", "resp", "seo", "form", "social", "ga", "anim", "msgr"], ecom: ["catalog", "prod", "cart", "order"] },
  maint: { none: 0, basic: 9900, business: 24900, premium: 49900 },   /* per month, never added to the one-time estimate */
  hourlyFrom: 7900,
  range: { upper: 1.2, round: 1000 },
  /* configurator budget classes: [min, max) in AMD, max null = open; "unsure" has no range */
  budget: [
    { k: "amd0",   min: 0,      max: 100000 },
    { k: "amd100", min: 100000, max: 150000 },
    { k: "amd150", min: 150000, max: 250000 },
    { k: "amd250", min: 250000, max: 400000 },
    { k: "amd400", min: 400000, max: 750000 },
    { k: "amd750", min: 750000, max: null },
    { k: "unsure", min: null,   max: null }
  ],
  services: {
    web:      [{ k: "", ref: "packages.launch.base" }],
    landing:  [{ k: "", from: 49900, promo: true }],
    uiux:     [{ k: "", from: 39900 }],
    ecom:     [{ k: "", ref: "packages.ecom.base" }],
    redesign: [{ k: "", from: 59900 }],
    care:     [{ k: "", ref: "maint.basic", per: "mo" }],
    invite:   [{ k: "classic", from: 4900 }, { k: "premium", from: 9900 }, { k: "luxury", from: 19900 }],
    cv:       [{ k: "pdf", from: 4900 }, { k: "premium", from: 9900 }, { k: "interactive", from: 24900 }, { k: "portfolio", from: 49900 }]
  }
};

/* is the promotion running at the given time (default: now) */
window.VRM_PRICING.promoOn = function (now) {
  const p = window.VRM_PRICING.promo, n = now == null ? Date.now() : +now;
  return !!(p && p.on && p.pct > 0 && n >= Date.parse(p.starts + "T00:00:00+04:00") && n <= Date.parse(p.ends + "T23:59:59+04:00"));
};
/* price in force for a regular price: rounded DOWN to ...900, so the discount is never smaller than advertised */
window.VRM_PRICING.salePrice = function (reg, now) {
  const P = window.VRM_PRICING;
  if (!P.promoOn(now)) return reg;
  const s = Math.floor((reg * (100 - P.promo.pct) / 100 + 100) / 1000) * 1000 - 100;
  return s > 0 && s < reg ? s : reg;
};
window.VRM_PRICING.pkgPrice = function (k, now) { return window.VRM_PRICING.salePrice(window.VRM_PRICING.packages[k].base, now); };

/* Pure calculation (no DOM) — used by the calculator, the lead payload and the tests. */
window.VRM_PRICING.calc = function (s, now) {
  const P = window.VRM_PRICING;
  if (s.pkg === "custom" || !P.packages[s.pkg]) return { custom: true };
  const pk = P.packages[s.pkg];
  const pages = Math.max(1, Math.round(+s.pages || pk.pages));
  const extra = Math.max(0, pages - pk.pages);
  const complex = Math.min(Math.max(0, Math.round(+s.complex || 0)), extra);   /* a page is either standard or complex, never both */
  const pagesCost = (extra - complex) * P.page.std + complex * P.page.complex;
  const nLang = Math.max(1, (s.langs || []).length);
  const la = (nLang - 1) * pk.langExtra;                                      /* first language is included */
  const d = P.design[s.design] || 0, an = P.anim[s.anim] || 0;
  const st = P.featState(s.pkg, s.feat || []);
  const f = st.charged.reduce((a, k) => a + P.feat[k], 0);
  const base = P.pkgPrice(s.pkg, now), regBase = pk.base, promoOff = regBase - base;
  const lo = base + pagesCost + la + d + an + f;
  const hi = Math.max(lo, Math.round(lo * P.range.upper / P.range.round) * P.range.round);
  const m = P.maint[s.maint] || 0;
  const assess = s.anim === "cin" || st.charged.length >= 5 || (st.sel.includes("admin") && st.sel.includes("dash")) || pages > 20 || (nLang >= 3 && pages > 10);
  return { custom: false, base, regBase, promoOff, pages, extra, complex, std: extra - complex, pagesCost, nLang, la, d, an, f, lo, hi, monthly: m, charged: st.charged, covered: st.covered, blocked: st.blocked, assess, days: pk.days };
};
/* which selected features are charged, covered by another selection, or not available for the package */
window.VRM_PRICING.featState = function (pkg, sel) {
  const P = window.VRM_PRICING, covered = {}, blocked = [];
  sel.forEach(k => (P.covers[k] || []).forEach(c => { covered[c] = k; }));
  const ok = sel.filter(k => { const r = P.requiresPkg[k]; if (r && !r.includes(pkg)) { blocked.push(k); return false; } return true; });
  /* a feature that covers another is itself never covered (dash+auth: dash charged, auth included; admin+cms: admin charged, cms included) */
  const charged = ok.filter(k => P.feat[k] != null && !covered[k]);
  return { sel: ok, charged, covered, blocked };
};

/* Admin overrides (window.VRM_OVERRIDES.pricing = { "dotted.path": number }), applied before any price is rendered.
   VRM_PRICING_BASE keeps the built-in values for the admin panel. */
(function () {
  const P = window.VRM_PRICING; if (!P) return;
  try { window.VRM_PRICING_BASE = JSON.parse(JSON.stringify(P)); } catch (e) { /* ignore */ }
  const O = (window.VRM_OVERRIDES && window.VRM_OVERRIDES.pricing) || {};
  Object.keys(O).forEach(path => {
    const ks = path.split("."); let o = P;
    for (let i = 0; i < ks.length - 1; i++) { if (o == null || typeof o !== "object" || !(ks[i] in o)) return; o = o[ks[i]]; }
    const k = ks[ks.length - 1], v = Number(O[path]);
    if (o && typeof o === "object" && typeof o[k] === "number" && isFinite(v) && v >= 0) o[k] = v;
  });
})();
