/* VRM pricing add-on v2 (2026-12-21: promotion prices). Loads AFTER app-1.js, vrm-offer*.js, vrm-overrides.js, vrm-apply.js and after
   vrm-pricing-config.js + vrm-pricing-i18n.js. Uses the site's own globals (I18N, t, esc, icon, $, $$, lang, track, CFG, PACKAGES,
   cfgState, setPackage, goSec, submitLead, openSvc, renderRoute, renderCalc, buildPackages, setLang, applyI18n, route, SERVICES).
   Replaces only pricing: package cards, calculator, service prices, configurator budget/maintenance options, estimate in leads.
   Prefix for classes/ids: vp- */
(() => {
  "use strict";
  const P = window.VRM_PRICING, L = window.VRM_PRICING_I18N;
  if (!P || !L || typeof I18N === "undefined" || typeof CFG === "undefined" || typeof PACKAGES === "undefined") { console.warn("[VRM pricing] site globals missing, add-on not applied"); return; }

  /* ---------- helpers ---------- */
  const dig = (o, p) => p.split(".").reduce((a, k) => (a == null ? a : a[k]), o);
  const V = k => { const v = dig(L[lang] || L.hy, k); return v !== undefined ? v : dig(L.en, k); };
  const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => (o[k] != null ? o[k] : ""));
  const N = n => { const s = Math.round(n).toLocaleString("en-US"); return lang === "ru" ? s.replace(/,/g, " ") : s; };
  const CUR = () => (lang === "en" ? "AMD" : "֏");
  const money = n => N(n) + " " + CUR();
  const fromM = n => V("from") + " " + money(n);
  const range = (a, b) => N(a) + " – " + N(b) + " " + CUR();
  const ref = p => dig(P, p);
  const INFO = '<svg class="vp-i" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="8.25" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 9v5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="10" cy="6.1" r="1.05" fill="currentColor"/></svg>';
  const pkgName = k => (k === "custom" ? V("custom.n") : t("price.pkgs." + k + ".n"));
  /* promotion: regular price crossed out + price in force. Everything is empty when the promotion is off or over */
  const promo = () => P.promoOn();
  const onSale = k => promo() && P.pkgPrice(k) < P.packages[k].base;
  const promoDate = () => { const d = P.promo.ends.split("-"); return fill(V("promo.date"), { d: +d[2], m: V("promo.months")[+d[1] - 1], y: d[0] }); };
  const promoFill = k => fill(V("promo." + k), { p: P.promo.pct, d: promoDate() });
  const oldAmt = n => `<span class="vp-sr">${esc(V("promo.regular"))} </span><s class="vp-old">${esc(money(n))}</s>`;
  const oldHTML = k => oldAmt(P.packages[k].base);
  const newSr = () => `<span class="vp-sr"> ${esc(V("promo.now"))} </span>`;
  P.fmt = { money: (n, l) => { const o = lang; lang = l || o; try { return money(n); } finally { lang = o; } }, range: (a, b, l) => { const o = lang; lang = l || o; try { return range(a, b); } finally { lang = o; } } };

  /* ---------- 1. texts into the site dictionary (old keys kept for history, e.g. price.pkgs.signature, budget b1..b5) ---------- */
  ["hy", "en", "ru"].forEach(l => {
    const I = I18N[l], X = L[l]; if (!I || !X) return;
    I.vp = X;
    if (I.price) {
      I.price.lead = X.lead; I.price.note = X.note;
      ["launch", "business", "ecom"].forEach(k => { I.price.pkgs[k] = Object.assign({}, I.price.pkgs[k] || {}, { tag: X.pkgs[k].tag, d: X.pkgs[k].d }, X.pkgs[k].n ? { n: X.pkgs[k].n } : {}); });
      I.price.pkgs.custom = { n: X.custom.n, tag: X.custom.tag, d: X.custom.d };
    }
    if (I.cfg && I.cfg.opts) {
      I.cfg.opts.type.custom = X.cfgCustom;
      I.cfg.opts.budget = Object.assign({}, I.cfg.opts.budget, X.budget);
      I.cfg.opts.maint = Object.assign({}, I.cfg.opts.maint, X.cfgMaint);
    }
    if (I.faq && I.faq.items && I.faq.items[1]) I.faq.items[1].a = X.faqA;
  });

  /* ---------- 2. shared lists (same arrays the site already uses) ---------- */
  PACKAGES.splice(0, PACKAGES.length, "launch", "business", "ecom", "custom");
  CFG.budget.splice(0, CFG.budget.length, ...P.budget.map(b => b.k));
  CFG.maint.splice(0, CFG.maint.length, "none", "basic", "business", "premium");
  if (typeof CALC === "object") {   /* old USD draft constants are no longer used; mirror AMD values for anything that still reads CALC */
    CALC.cur = "AMD"; CALC.spread = [1, P.range.upper];
    CALC.type = { landing: P.pkgPrice("launch"), business: P.pkgPrice("business"), ecom: P.pkgPrice("ecom"), custom: 0 };
    CALC.inc = { landing: P.packages.launch.pages, business: P.packages.business.pages, ecom: P.packages.ecom.pages, custom: 0 }; CALC.page = P.page.std;
    CALC.design = Object.assign({}, P.design); CALC.anim = Object.assign({}, P.anim); CALC.feat = Object.assign({}, P.feat); CALC.maint = Object.assign({}, P.maint);
  }

  /* ---------- 3. package cards + blocks around them ---------- */
  const amtAttrs = root => {
    $$("[data-vp-amt]", root).forEach(el => { el.textContent = money(ref(el.dataset.vpAmt)); });
    $$("[data-vp-pkg]", root).forEach(el => { el.textContent = money(P.pkgPrice(el.dataset.vpPkg)); });
    $$("[data-vp-was]", root).forEach(el => { const k = el.dataset.vpWas; el.innerHTML = onSale(k) ? `${oldHTML(k)}<span class="vp-off">−${P.promo.pct}%</span>${newSr()}` : ""; });
    $$("[data-vp-save]", root).forEach(el => { const k = el.dataset.vpSave; el.textContent = onSale(k) ? fill(V("promo.save"), { p: money(P.packages[k].base - P.pkgPrice(k)) }) : ""; });
    $$("[data-vp-promo]", root).forEach(el => { el.textContent = promo() ? promoFill(el.dataset.vpPromo) : ""; });
    $$("[data-vp-from]", root).forEach(el => { el.textContent = fromM(ref(el.dataset.vpFrom)); });
    $$("[data-vp-mo]", root).forEach(el => { el.textContent = money(ref(el.dataset.vpMo)); });
    $$("[data-vp-days]", root).forEach(el => { const d = P.packages[el.dataset.vpDays].days; el.textContent = fill(V("delivery"), { a: d[0], b: d[1] }); });
    $$("[data-vp-hour]", root).forEach(el => { el.textContent = fill(V("care.hourly"), { p: money(P.hourlyFrom) }); });
  };
  buildPackages = function () {
    const el = $("#pcards"); if (!el) return;
    el.classList.add("vp-cards");
    el.innerHTML = P.order.map((k, i) => {
      const pk = P.packages[k], nf = L.hy.pkgs[k].f.length;
      return `<article class="pc vp-pc${k === P.recommended ? " vp-is-rec" : ""}" data-pkg="${k}" style="--i:${i}">
      ${k === P.recommended ? '<span class="vp-rec" data-i18n="vp.rec"></span>' : ""}
      <span class="pc-tag" data-i18n="price.pkgs.${k}.tag"></span><h3 data-i18n="price.pkgs.${k}.n"></h3>
      ${onSale(k) ? `<div class="vp-was" data-vp-was="${k}"></div>` : ""}
      <div class="vp-price"><span class="vp-from" data-i18n="vp.from"></span><b class="vp-amt" data-vp-pkg="${k}"></b></div>
      ${onSale(k) ? `<p class="vp-save" data-vp-save="${k}"></p>` : ""}
      <p class="vp-days"><span data-vp-days="${k}"></span><small data-i18n="vp.deliveryNote"></small></p>
      <p class="pc-d" data-i18n="price.pkgs.${k}.d"></p>
      <button class="btn pcbtn mag" type="button" data-sec="configurator" data-pkg="${k}" data-cfgtype="${pk.cfgType}" data-track="cta_click" data-track-label="request_quote_${k}"><span data-i18n="vp.request"></span>${icon("arrow", "ic ic-arrow")}</button>
      <div class="pc-sec" data-i18n="price.inc2"></div>
      <ul class="pc-rows vp-rows">${Array.from({ length: nf }, (_, j) => `<li class="${j >= 6 ? "xr" : ""}">${icon("check")}<span data-i18n="vp.pkgs.${k}.f.${j}"></span></li>`).join("")}</ul>
      ${k === "ecom" ? '<p class="vp-opt" data-i18n="vp.pkgs.ecom.opt"></p>' : ""}
      <button class="pc-vm" type="button" aria-expanded="false"><span data-i18n="price.viewMore">View more</span>${icon("chev")}</button>
    </article>`; }).join("");
    mountExtras();
    applyI18n(el); amtAttrs(el);
  };
  function mountExtras() {
    const cards = $("#pcards"), calc = $("#calc"); if (!cards) return;
    if (promo() && !$("#vpPromo")) cards.insertAdjacentHTML("beforebegin", `<div id="vpPromo" class="vp-promo" role="note">
      <span class="vp-promo-tag" data-i18n="vp.promo.tag"></span><b data-vp-promo="title"></b><span class="vp-promo-d" data-vp-promo="until"></span><small data-i18n="vp.promo.scope"></small></div>`);
    if (!$("#vpTop")) cards.insertAdjacentHTML("afterend", `<div id="vpTop" class="vp-top">
      <div class="vp-clar" role="note">${INFO}<p data-i18n="vp.clar"></p></div>
      <article class="vp-custom" data-pkg="custom">
        <div><span class="pc-tag" data-i18n="vp.custom.tag"></span><h3 data-i18n="vp.custom.n"></h3><p data-i18n="vp.custom.d"></p></div>
        <div class="vp-custom-r"><b class="vp-q" data-i18n="vp.quote"></b><button class="btn btn-primary glow" type="button" data-sec="configurator" data-pkg="custom" data-cfgtype="custom" data-track="cta_click" data-track-label="request_quote_custom"><span data-i18n="vp.request"></span>${icon("arrow", "ic ic-arrow")}</button></div>
      </article>
      <div class="vp-free"><div><b data-i18n="vp.free.t"></b><p data-i18n="vp.free.d"></p></div><button type="button" class="btn btn-ghost" data-fo-open data-fo-src="pricing"><span data-i18n="vp.free.cta"></span>${icon("arrow", "ic ic-arrow")}</button></div>
    </div>`);
    if (calc && !$("#vpBottom")) {
      const row = (lbl, val) => `<div><dt data-i18n="${lbl}"></dt>${val}</div>`;
      const amt = p => `<dd data-vp-amt="${p}"></dd>`, frm = p => `<dd data-vp-from="${p}"></dd>`, inc = '<dd class="vp-inc-v" data-i18n="vp.included"></dd>';
      calc.insertAdjacentHTML("afterend", `<div id="vpBottom" class="vp-bottom">
        <div class="vp-head"><span class="eyebrow" data-i18n="vp.more.eyebrow"></span><h3 class="vp-h" data-i18n="vp.more.t"></h3><p class="vp-l" data-i18n="vp.more.l"></p></div>
        <div class="vp-tables">
          <section class="vp-tc"><h4 data-i18n="vp.tPages"></h4><dl>
            ${row("vp.rows.pageStd", amt("page.std"))}${row("vp.rows.pageCx", amt("page.complex"))}
            ${row("vp.rows.langL", amt("packages.launch.langExtra"))}${row("vp.rows.langB", amt("packages.business.langExtra"))}${row("vp.rows.langE", amt("packages.ecom.langExtra"))}
            ${row("vp.rows.content", frm("contentPerPageFrom"))}${row("vp.rows.transl", '<dd data-i18n="vp.quote"></dd>')}</dl>
            <p class="vp-n" data-i18n="vp.langNote"></p></section>
          <section class="vp-tc"><h4 data-i18n="vp.tDesign"></h4><dl>
            ${Object.keys(P.design).map(k => row("vp.design." + k, P.design[k] ? amt("design." + k) : inc)).join("")}</dl><dl class="vp-gap">
            ${Object.keys(P.anim).map(k => row("vp.anim." + k, !P.anim[k] ? inc : P.animFrom.includes(k) ? frm("anim." + k) : amt("anim." + k))).join("")}
            ${row("vp.rows.revision", amt("revision"))}</dl>
            <p class="vp-n" data-i18n="vp.levelNote"></p></section>
          <section class="vp-tc vp-wide"><h4 data-i18n="vp.tFeat"></h4><dl class="vp-2col">
            ${row("vp.feat.msgr", inc)}${Object.keys(P.feat).map(k => row("vp.feat." + k, amt("feat." + k))).join("")}</dl>
            <p class="vp-n" data-i18n="vp.featNote"></p></section>
        </div>
        <div class="vp-head vp-head2"><span class="eyebrow" data-i18n="vp.care.eyebrow"></span><h3 class="vp-h" data-i18n="vp.care.t"></h3><p class="vp-l" data-i18n="vp.care.l"></p></div>
        <div class="vp-care">${["basic", "business", "premium"].map(k => `<section class="vp-tc vp-cc"><h4 data-i18n="vp.care.${k}.n"></h4>
          <div class="vp-price"><b class="vp-amt" data-vp-mo="maint.${k}"></b><span class="vp-from" data-i18n="vp.perMo"></span></div>
          <ul class="vp-ul">${L.hy.care[k].f.map((_, j) => `<li>${icon("check")}<span data-i18n="vp.care.${k}.f.${j}"></span></li>`).join("")}</ul></section>`).join("")}</div>
        <p class="vp-n vp-center"><b data-vp-hour></b></p>
        <p class="vp-n vp-center" data-i18n="vp.care.diff"></p>
        <div class="vp-infra" role="note">${INFO}<div><b data-i18n="vp.infra"></b><p data-i18n="vp.infraList"></p></div></div>
      </div>`);
    }
    const pro = $("#vpPromo"), top = $("#vpTop"), bot = $("#vpBottom");
    [pro, top, bot].forEach(x => { if (x) { applyI18n(x); amtAttrs(x); } });
  }

  /* ---------- 4. calculator ---------- */
  const vs = { pkg: "business", pages: P.packages.business.pages, complex: 0, langs: ["hy"], design: "std", anim: "basic", feat: [], maint: "none", notice: [] };
  let vpSnap = null;
  const C = k => V("calc." + k);
  const chip = (g, v, html, on, cls = "", extra = "") => `<button type="button" class="${cls}" data-vg="${g}" data-vv="${v}" aria-pressed="${on}"${extra}>${html}</button>`;
  const two = (a, b) => `<span>${esc(a)}</span><small>${esc(b)}</small>`;
  function leftHTML() {
    const custom = vs.pkg === "custom", pk = P.packages[vs.pkg] || P.packages.business, st = P.featState(vs.pkg, vs.feat);
    const extra = Math.max(0, vs.pages - pk.pages);
    const pkgs = P.order.concat("custom").map(k => chip("pkg", k, k !== "custom" && onSale(k) ? `<span>${esc(pkgName(k))}</span><small>${oldHTML(k)}${newSr()} ${esc(fromM(P.pkgPrice(k)))}</small>` : two(pkgName(k), k === "custom" ? V("quote") : fromM(P.pkgPrice(k))), vs.pkg === k, "vp-chip")).join("");
    const lv = (g, obj) => Object.keys(obj).map(k => chip(g, k, two(V(g + "." + k), obj[k] ? (P.animFrom.includes(k) && g === "anim" ? "+" + fromM(obj[k]) : "+" + money(obj[k])) : V("included")), vs[g] === k, "vp-chip")).join("");
    const feats = Object.keys(P.feat).map(k => {
      const on = vs.feat.includes(k), cov = on && st.covered[k], req = P.requiresPkg[k], na = !!(req && !req.includes(vs.pkg));
      const sub = cov ? fill(C("coveredBy"), { x: V("feat." + st.covered[k]) }) : na ? C("needEcom") : "+" + money(P.feat[k]);
      return chip("feat", k, two(V("feat." + k), sub), on && !na, "vp-chip" + (cov ? " vp-cov" : "") + (na ? " vp-na" : ""), na ? ' aria-disabled="true"' : "");
    }).join("");
    const incl = P.included.all.concat(vs.pkg === "ecom" ? P.included.ecom : []).map(k => `<li>${icon("check")}<span>${esc(V("inc." + k))}</span></li>`).join("");
    const maint = Object.keys(P.maint).map(k => chip("maint", k, two(k === "none" ? C("maints.none") : V("care." + k + ".n"), k === "none" ? "" : money(P.maint[k]) + V("perMo")), vs.maint === k, "vp-chip")).join("");
    return `<h3>${esc(C("h"))}</h3><p class="cl">${esc(C("l"))}</p>
      <div class="cg"><h4>${esc(C("pkg"))}</h4><div class="co" role="group" aria-label="${esc(C("pkg"))}">${pkgs}</div></div>
      ${custom ? `<div class="cg"><p class="vp-hint vp-hint-c">${esc(C("customD"))}</p></div>` : `
      <div class="cg"><h4><label for="vpPages">${esc(C("pages"))}</label></h4><div class="cr"><input type="range" id="vpPages" min="1" max="30" value="${vs.pages}"><output id="vpPagesO" for="vpPages">${vs.pages}</output></div>
        <p class="vp-hint">${esc(fill(vs.pkg === "ecom" ? C("pagesHintE") : C("pagesHint"), { n: pk.pages, p: money(P.page.std) }))}</p></div>
      <div class="cg" id="vpCx"${extra ? "" : " hidden"}><h4>${esc(C("complex"))}</h4><div class="vp-step"><button type="button" data-vstep="-1" aria-label="−">−</button><output id="vpCxO">${Math.min(vs.complex, extra)}</output><button type="button" data-vstep="1" aria-label="+">+</button><span class="vp-hint">/ ${extra}</span></div>
        <p class="vp-hint">${esc(fill(C("complexHint"), { p: money(P.page.complex) }))}</p></div>
      <div class="cg"><h4>${esc(C("langsH"))}</h4><div class="co" role="group" aria-label="${esc(C("langsH"))}">${["hy", "en", "ru"].map(l => chip("langs", l, esc(C("langs." + l)), vs.langs.includes(l))).join("")}</div>
        <p class="vp-hint">${esc(fill(C("langHint"), { p: money(pk.langExtra) }))}</p></div>
      <div class="cg"><h4>${esc(C("design"))}</h4><div class="co" role="radiogroup" aria-label="${esc(C("design"))}">${lv("design", P.design)}</div></div>
      <div class="cg"><h4>${esc(C("anim"))}</h4><div class="co" role="radiogroup" aria-label="${esc(C("anim"))}">${lv("anim", P.anim)}</div></div>
      <div class="cg"><h4>${esc(C("feat"))}</h4><div class="co" role="group" aria-label="${esc(C("feat"))}">${feats}</div></div>
      <div class="cg vp-inc"><h4>${esc(C("inc"))}</h4><ul>${incl}</ul></div>
      <div class="cg"><h4>${esc(C("maint"))}</h4><div class="co" role="radiogroup" aria-label="${esc(C("maint"))}">${maint}</div></div>`}`;
  }
  renderCalc = function () {
    const el = $("#calc"); if (!el) return;
    if (!$("#vpLeft", el)) {
      el.classList.add("vp-calc");
      el.innerHTML = `<div id="vpLeft"></div><aside class="cres vp-res" aria-live="polite"><span class="cl vp-res-h" id="vpResH"></span><div class="tot" id="calcTot"></div>
        <p class="vp-disc" id="vpDisc"></p><dl id="calcDl"></dl><div id="vpMonthly"></div><p class="cl" id="vpTime"></p><div class="vp-flags" id="vpFlags"></div>
        <button class="btn btn-primary mag" type="button" id="vpCta" data-sec="configurator" data-vp-cta data-track="cta_click" data-track-label="calc_quote"><span></span>${icon("arrow", "ic ic-arrow")}</button></aside>`;
    }
    $("#vpLeft", el).innerHTML = leftHTML();
    el.classList.toggle("vp-cmode", vs.pkg === "custom");
    $("#vpResH").textContent = C("res");
    $("#vpDisc").innerHTML = `${INFO}<span>${esc(C("disc"))}</span>`; $("#vpDisc").setAttribute("title", C("pricesInfo"));
    $("#vpCta span").textContent = V("request");
    updateCalc();
    amtAttrs(document);   /* language switch: refresh prices in cards and tables too */
  };
  updateCalc = function () {
    const r = P.calc(vs), tot = $("#calcTot"); if (!tot) return;
    const cta = $("#vpCta"); cta.dataset.pkg = vs.pkg; cta.dataset.cfgtype = vs.pkg === "custom" ? "custom" : P.packages[vs.pkg].cfgType;
    if (r.custom) {
      tot.textContent = C("customT"); $("#calcDl").innerHTML = `<p class="vp-hint">${esc(C("customD"))}</p>`;
      $("#vpMonthly").innerHTML = ""; $("#vpTime").textContent = ""; $("#vpFlags").innerHTML = ""; return;
    }
    tot.textContent = range(r.lo, r.hi);
    const B = k => C("b." + k), rows = [[B("base") + " · " + pkgName(vs.pkg), money(r.regBase)]];
    if (r.promoOff) rows.push([fill(V("promo.row"), { p: P.promo.pct }), "−" + money(r.promoOff), "vp-prow"]);
    if (r.extra) rows.push([B("pages") + " (" + fill(C("pagesDet"), { s: r.std, c: r.complex }) + ")", "+" + money(r.pagesCost)]);
    if (r.la) rows.push([B("langs") + " (" + (r.nLang - 1) + ")", "+" + money(r.la)]);
    if (r.d) rows.push([B("design") + " · " + V("design." + vs.design), "+" + money(r.d)]);
    if (r.an) rows.push([B("anim") + " · " + V("anim." + vs.anim), "+" + (P.animFrom.includes(vs.anim) ? fromM(r.an) : money(r.an))]);
    r.charged.forEach(k => rows.push([B("feat") + " · " + V("feat." + k), "+" + money(P.feat[k])]));
    const incRows = [[V("design.std"), vs.design === "std"], [V("anim.basic"), vs.anim === "basic"], [C("langs." + vs.langs[0]), true]].filter(x => x[1]).map(x => x[0])
      .concat(Object.keys(r.covered).filter(k => vs.feat.includes(k)).map(k => V("feat." + k)));
    $("#calcDl").innerHTML = rows.map(([k, v, c]) => `<div${c ? ` class="${c}"` : ""}><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")
      + incRows.map(k => `<div class="vp-incr"><dt>${esc(k)}</dt><dd>${esc(B("inc"))}</dd></div>`).join("");
    $("#vpMonthly").innerHTML = r.monthly ? `<div class="vp-mo"><span>${esc(C("monthly"))} · ${esc(V("care." + vs.maint + ".n"))}</span><b>${esc(money(r.monthly) + V("perMo"))}</b><small>${esc(C("monthlyNote"))}</small></div>` : "";
    $("#vpTime").innerHTML = `${esc(C("time"))}: <b style="color:var(--text)">${r.days[0]}–${r.days[1]} ${esc(V("days"))}</b>`;
    const fl = [];
    vs.notice.forEach(k => fl.push(fill(C("removed"), { x: V("feat." + k) })));
    if (P.animFrom.includes(vs.anim)) fl.push(C("fromNote"));
    if (r.assess) fl.push(C("assess"));
    fl.push(C("range"));
    $("#vpFlags").innerHTML = fl.map(x => `<p>${esc(x)}</p>`).join("");
  };
  calcTotals = function () { const r = P.calc(vs); return Object.assign({ base: 0, extraP: 0, d: 0, an: 0, f: 0, la: 0, lo: 0, hi: 0, sum: 0, wk: 1 }, r.custom ? {} : { base: r.base, extraP: r.pagesCost, d: r.d, an: r.an, f: r.f, la: r.la, lo: r.lo, hi: r.hi, sum: r.lo }); };

  const rerender = focusSel => {
    $("#vpLeft").innerHTML = leftHTML(); $("#calc").classList.toggle("vp-cmode", vs.pkg === "custom"); updateCalc();
    if (focusSel) { const f = $(focusSel); if (f) f.focus({ preventScroll: true }); }
  };
  function setCalcPkg(k) {
    if (k !== "custom" && !P.packages[k]) return false;
    if (vs.pkg === k) return false;
    vs.pkg = k; vs.notice = [];
    if (P.packages[k]) { vs.pages = P.packages[k].pages; vs.complex = 0; const st = P.featState(k, vs.feat); if (st.blocked.length) { vs.notice = st.blocked.slice(); vs.feat = vs.feat.filter(x => !st.blocked.includes(x)); } }
    return true;
  }
  P.state = vs; P.setCalcPkg = k => { if (setCalcPkg(k) && $("#vpLeft")) rerender(); };
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("#calc [data-vg]");
    if (b) {
      const g = b.dataset.vg, v = b.dataset.vv;
      if (g === "pkg") { if (!setCalcPkg(v)) return; }
      else if (g === "langs") { const i = vs.langs.indexOf(v); if (i >= 0) { if (vs.langs.length === 1) return; vs.langs.splice(i, 1); } else vs.langs.push(v); vs.notice = []; }
      else if (g === "feat") { if (b.getAttribute("aria-disabled") === "true") return; const i = vs.feat.indexOf(v); if (i >= 0) vs.feat.splice(i, 1); else vs.feat.push(v); vs.notice = []; }
      else { vs[g] = v; vs.notice = []; }
      rerender(`#calc [data-vg="${g}"][data-vv="${v}"]`);
      track("calc_change", { group: g, value: v });
      return;
    }
    const s = e.target.closest && e.target.closest("#calc [data-vstep]");
    if (s) { const pk = P.packages[vs.pkg], extra = Math.max(0, vs.pages - pk.pages); vs.complex = Math.max(0, Math.min(extra, vs.complex + +s.dataset.vstep)); $("#vpCxO").textContent = vs.complex; updateCalc(); return; }
    const c = e.target.closest && e.target.closest("[data-vp-cta]");
    if (c) { const r = P.calc(vs); vpSnap = { s: JSON.parse(JSON.stringify(vs)), r }; setTimeout(() => { try { renderSummary(); } catch (x) { /* ignore */ } }, 0); }
  }, true);
  document.addEventListener("input", e => {
    if (e.target.id !== "vpPages") return;
    const pk = P.packages[vs.pkg]; vs.pages = +e.target.value; $("#vpPagesO").textContent = vs.pages;
    const extra = Math.max(0, vs.pages - pk.pages); vs.complex = Math.min(vs.complex, extra);
    const cx = $("#vpCx"); if (cx) { cx.hidden = !extra; $("#vpCxO").textContent = vs.complex; const h = $(".vp-step .vp-hint", cx); if (h) h.textContent = "/ " + extra; }
    updateCalc();
  });

  /* package cards / configurator select keep the calculator on the same package */
  const _setPackage = setPackage;
  setPackage = function (k) { _setPackage(k); if (k && P.setCalcPkg) P.setCalcPkg(k); };

  /* ---------- 5. service pop-ups and service pages ---------- */
  function svcPriceHTML(id) {
    const tiers = P.services[id]; if (!tiers) return "";
    const rows = tiers.map(x => { const pk = x.ref && /^packages\.(\w+)\.base$/.exec(x.ref), reg = x.ref ? ref(x.ref) : x.from, v = pk || x.promo ? P.salePrice(reg) : reg, sale = v < reg, lbl = x.k ? V("svc.tiers." + x.k) : ""; return `<li>${lbl ? `<span>${esc(lbl)}</span>` : ""}${sale ? oldAmt(reg) + newSr() : ""}<b>${esc(fromM(v) + (x.per ? V("perMo") : ""))}</b>${sale ? `<span class="vp-off">−${P.promo.pct}%</span>` : ""}</li>`; }).join("");
    const saleNote = promo() && tiers.some(x => x.promo || /^packages\./.test(x.ref || "")) ? `<p class="vp-svc-n vp-svc-p">${esc(promoFill("until"))}</p>` : "";
    const note = V("svc.notes." + id);
    return `<div class="vp-svc"><p class="eyebrow">${esc(V("svc.h"))}</p><ul class="vp-svc-l${tiers.length > 1 ? " multi" : ""}">${rows}</ul>${saleNote}${note ? `<p class="vp-svc-n">${esc(note)}</p>` : ""}<p class="vp-svc-c">${INFO}<span>${esc(V("svc.common"))}</span></p></div>`;
  }
  P.svcPriceHTML = svcPriceHTML;
  const _openSvc = openSvc;
  openSvc = function (i) { _openSvc(i); try { const s = SERVICES[i], cta = $("#svcDlg .sd-cta"); if (s && cta && !$("#svcDlg .vp-svc")) cta.insertAdjacentHTML("beforebegin", svcPriceHTML(s.id)); } catch (e) { console.warn("[VRM pricing] svc", e); } };
  const _renderRoute = renderRoute;
  renderRoute = function () { _renderRoute.apply(this, arguments); try { if (route.name === "service") { const x = $("#v-detail .pg-cta"); if (x && !$("#v-detail .vp-svc")) x.insertAdjacentHTML("beforebegin", svcPriceHTML(route.slug)); } } catch (e) { console.warn("[VRM pricing] route", e); } };

  /* ---------- 6. configurator: budget (AMD, no overlaps) + maintenance options ---------- */
  function rebuildCfg(g) {
    const w = $(`[data-g-wrap="${g}"] .opts`); if (!w) return;
    w.innerHTML = CFG[g].map(v => `<button class="opt" type="button" data-g="${g}" data-v="${v}" aria-pressed="false" data-i18n="cfg.opts.${g}.${v}"></button>`).join("");
    if (g === "budget" && !$(".vp-bnote", w.parentNode)) w.insertAdjacentHTML("afterend", '<p class="vp-bnote" data-i18n="vp.budgetNote"></p>');
  }
  rebuildCfg("budget"); rebuildCfg("maint");
  if (typeof cfgState === "object") { if (cfgState.budget && !CFG.budget.includes(cfgState.budget)) cfgState.budget = null; if (cfgState.maint && !CFG.maint.includes(cfgState.maint)) cfgState.maint = null; }
  /* show the calculator estimate in the configurator summary (and therefore in the e-mail summary) */
  const _cfgRows = cfgRows;
  cfgRows = function () {
    const rows = _cfgRows();
    if (vpSnap && cfgKind() === "site") {
      const r = vpSnap.r;
      rows.push([C("res"), r.custom ? C("customT") : range(r.lo, r.hi)]);
      if (!r.custom && r.monthly) rows.push([C("monthly"), money(r.monthly) + V("perMo")]);
    }
    return rows;
  };
  /* estimate fields on configurator leads (flat, so form services show them); never a contractual price */
  const _submitLead = submitLead;
  submitLead = function (p) {
    try {
      if (p && p.kind === "configurator") {
        p.pricing_version = P.version; p.currency = "AMD";
        const b = P.budget.find(x => x.k === (p.config && p.config.budget));
        if (b) { p.budget_min_amd = b.min; p.budget_max_amd_exclusive = b.max; }
        if (vpSnap && cfgKind() === "site") {
          const s = vpSnap.s, r = vpSnap.r;
          Object.assign(p, { est_package: s.pkg, est_pages: r.custom ? null : r.pages, est_complex_pages: r.custom ? null : r.complex, est_languages: s.langs.join(","), est_design: s.design, est_animation: s.anim,
            est_features: (r.charged || []).join(","), est_features_included: Object.keys(r.covered || {}).filter(k => s.feat.includes(k)).join(","),
            est_min_amd: r.custom ? null : r.lo, est_max_amd: r.custom ? null : r.hi, est_promo_pct: r.promoOff ? P.promo.pct : null, est_promo_discount_amd: r.promoOff || null, est_promo_ends: r.promoOff ? P.promo.ends : null, est_monthly_maintenance: s.maint, est_monthly_amd: r.custom ? null : r.monthly, est_custom_quote: !!r.custom,
            est_note: "Preliminary indicative estimate from the website calculator. Not a quotation or contractual price." });
        }
      }
    } catch (e) { console.warn("[VRM pricing] lead", e); }
    return _submitLead(p).then(res => { if (p && p.kind === "configurator") vpSnap = null; return res; });
  };

  /* ---------- 7. first render (the site already ran init(); re-render the affected parts once) ---------- */
  try {
    buildPackages();
    renderCalc();
    setLang(lang, { write: false });
    setPackage(pkg || "");
    if (typeof observeReveals === "function") observeReveals();
  } catch (e) { console.error("[VRM pricing] render failed", e); }
  document.documentElement.dataset.vpPricing = P.version;
})();
