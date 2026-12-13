/* =====================================================================
   VRM — Free 72-hour design preview + Industry solutions (add-on)
   Loads AFTER app-1.js (classic script, uses its globals:
   I18N, t, lang, PAGES, SEC_PAGE, track, goSec, applyI18n, submitLead,
   showSendError, turnstileToken, turnstileReset).
   Needs vrm-offer-i18n.js loaded before it.
   ===================================================================== */
(function () {
  "use strict";
  if (window.__vrmOffer) return; window.__vrmOffer = true;
  if (typeof I18N === "undefined" || typeof PAGES === "undefined" || !document.getElementById("v-home")) return;

  const D = document, $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => Array.from(r.querySelectorAll(s));
  const X = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const L = () => (typeof lang === "string" ? lang : (D.documentElement.lang || "hy"));
  const T = k => { try { return t("fo." + k); } catch (e) { return undefined; } };
  const TR = (name, params) => { try { if (typeof track === "function") track(name, params || {}); } catch (e) { /* ignore */ } };
  const RM = () => { try { return typeof reduceMotion === "function" ? reduceMotion() : matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };

  /* ---------- 1. translations: merge into I18N[*].fo + process steps ---------- */
  const SRC = window.VRM_OFFER_I18N || {};
  Object.keys(SRC).forEach(l => {
    if (!I18N[l]) return;
    I18N[l].fo = SRC[l];
    if (I18N[l].proc && SRC[l].proc) I18N[l].proc.items = SRC[l].proc.items;   /* new 6-stage journey, same layout */
  });

  /* ---------- 2. data ---------- */
  const IND = [
    { id: "food", lay: "menu" },
    { id: "beauty", lay: "booking", proj: "kora" },
    { id: "retail", lay: "shop", proj: "lumiere" },
    { id: "medical", lay: "team" },
    { id: "realty", lay: "listing" },
    { id: "hotel", lay: "rooms" },
    { id: "edu", lay: "schedule" },
    { id: "auto", lay: "price" },
    { id: "events", lay: "invite", svc: "invite" },
    { id: "personal", lay: "profile", svc: "cv" },
    { id: "build", lay: "gallery", proj: "atelier" },
    { id: "other", lay: "generic", proj: "orbit" }
  ];
  const idx = id => IND.findIndex(x => x.id === id);
  const indName = i => (T("ind.items." + i + ".t") || IND[i].id);

  const ICO = {
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    spark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z" fill="currentColor"/></svg>'
  };

  /* ---------- 3. mock website previews (wireframe illustrations, no photos) ---------- */
  const r = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const ln = (w, c = "") => `<i class="fo-ln ${c}" style="width:${w}%"></i>`;
  const MOD = {
    menu: () => `<div class="fo-m-menu">${r(4, i => `<div class="fo-row" style="--i:${i}"><span class="fo-dot"></span><span class="fo-txt">${ln(70 - i * 6, "h")}${ln(90)}</span><span class="fo-pill"></span></div>`)}</div>`,
    booking: () => `<div class="fo-m-book"><div class="fo-col">${r(4, i => `<span class="fo-chip ${i === 1 ? "on" : ""}" style="--i:${i}"></span>`)}</div><div class="fo-cal">${r(21, i => `<span class="${i === 10 ? "on" : ""} ${i % 7 > 4 ? "off" : ""}" style="--i:${i % 7}"></span>`)}</div><div class="fo-col">${r(3, i => `<span class="fo-slot ${i === 0 ? "on" : ""}" style="--i:${i}"></span>`)}</div></div>`,
    shop: () => `<div class="fo-m-grid c4">${r(4, i => `<div class="fo-card" style="--i:${i}"><span class="fo-img"></span>${ln(80, "h")}${ln(45)}<span class="fo-pill sm"></span></div>`)}</div>`,
    team: () => `<div class="fo-m-grid c3">${r(3, i => `<div class="fo-card ctr" style="--i:${i}"><span class="fo-ava"></span>${ln(70, "h")}${ln(50)}<span class="fo-btn sm"></span></div>`)}</div>`,
    listing: () => `<div class="fo-m-list"><div class="fo-filter">${r(3, i => `<span class="fo-chip ${i === 0 ? "on" : ""}" style="--i:${i}"></span>`)}<span class="fo-search"></span></div><div class="fo-m-grid c3">${r(3, i => `<div class="fo-card" style="--i:${i}"><span class="fo-img wide"></span>${ln(75, "h")}${ln(40)}</div>`)}</div></div>`,
    rooms: () => `<div class="fo-m-rooms"><div class="fo-datebar">${r(3, i => `<span style="--i:${i}"></span>`)}<span class="fo-btn"></span></div><div class="fo-m-grid c2">${r(2, i => `<div class="fo-card" style="--i:${i}"><span class="fo-img wide"></span>${ln(60, "h")}${ln(85)}</div>`)}</div></div>`,
    schedule: () => `<div class="fo-m-sched">${r(4, i => `<div class="fo-row" style="--i:${i}"><span class="fo-time"></span><span class="fo-txt">${ln(65 - i * 5, "h")}${ln(40)}</span><span class="fo-pill ${i === 1 ? "on" : ""}"></span></div>`)}</div>`,
    price: () => `<div class="fo-m-price">${r(5, i => `<div class="fo-row" style="--i:${i}">${ln(28 + (i % 3) * 8, "h")}<span class="fo-dots-line"></span><span class="fo-amt"></span></div>`)}</div>`,
    invite: () => `<div class="fo-m-invite"><div class="fo-inv" style="--i:0"><span class="fo-ring"></span>${ln(55, "h c")}${ln(35, "c")}<span class="fo-sep"></span>${ln(45, "c")}<span class="fo-btn c"></span></div></div>`,
    profile: () => `<div class="fo-m-prof"><div class="fo-me" style="--i:0"><span class="fo-ava lg"></span><span class="fo-txt">${ln(60, "h")}${ln(85)}${ln(70)}</span></div><div class="fo-m-grid c3">${r(3, i => `<span class="fo-img" style="--i:${i + 1}"></span>`)}</div></div>`,
    gallery: () => `<div class="fo-m-gal">${r(5, i => `<span class="fo-img g${i}" style="--i:${i}"></span>`)}</div>`,
    generic: () => `<div class="fo-m-grid c3">${r(3, i => `<div class="fo-card" style="--i:${i}"><span class="fo-ic"></span>${ln(70, "h")}${ln(90)}${ln(55)}</div>`)}</div>`
  };
  const mockHTML = (ind) => `<div class="fo-mk" data-lay="${ind.lay}">
    <div class="fo-mk-bar"><span class="fo-dots"><i></i><i></i><i></i></span><span class="fo-url">concept.vrm.am/${ind.id}</span></div>
    <div class="fo-mk-body">
      <div class="fo-mk-nav"><b></b><span><i></i><i></i><i></i></span><em></em></div>
      <div class="fo-mk-hero"><div>${ln(78, "h xl")}${ln(56, "h xl")}${ln(68)}<span class="fo-btn"></span></div><span class="fo-mk-vis"></span></div>
      <div class="fo-mk-mod">${MOD[ind.lay]()}</div>
    </div></div>`;

  /* ---------- 4. markup ---------- */
  const fpvSection = () => {
    const s = D.createElement("section");
    s.className = "sec sec-b fo-sec"; s.id = "fpv"; s.setAttribute("aria-labelledby", "fpvH");
    s.innerHTML = `<div class="container"><div class="fo-fpv">
      <div class="fo-fpv-copy fo-rv">
        <span class="eyebrow fo-eye" data-i18n="fo.fpv.eyebrow"></span>
        <h2 class="h2 fo-h2" id="fpvH" data-i18n-lines="fo.fpv.title"></h2>
        <div class="fo-72" aria-hidden="true"><span class="fo-72n" data-i18n="fo.fpv.big"></span><span class="fo-72u" data-i18n="fo.fpv.bigUnit"></span></div>
        <p class="fo-sub" data-i18n="fo.fpv.sub"></p>
        <p class="fo-desc" data-i18n="fo.fpv.desc"></p>
        <ul class="fo-ben">${r(4, i => `<li style="--i:${i}"><span class="fo-ck">${ICO.check}</span><span data-i18n="fo.fpv.benefits.${i}"></span></li>`)}</ul>
        <p class="fo-close" data-i18n="fo.fpv.closing"></p>
        <div class="fo-actions"><button type="button" class="btn btn-primary fo-cta" data-fo-open data-fo-src="why_free_preview"><span data-i18n="fo.fpv.cta"></span>${ICO.arrow}</button></div>
        <details class="fo-cond"><summary data-i18n="fo.fpv.condTitle"></summary><p data-i18n="fo.fpv.cond"></p><ul>${r(3, i => `<li data-i18n="fo.fpv.cond2.${i}"></li>`)}</ul></details>
      </div>
      <div class="fo-art fo-rv" role="img" data-i18n-aria="fo.fpv.art">
        <div class="fo-art-glow" aria-hidden="true"></div>
        <div class="fo-cv" aria-hidden="true">
          <div class="fo-cv-bar"><span class="fo-dots"><i></i><i></i><i></i></span><span class="fo-cv-url"></span></div>
          <div class="fo-cv-body">
            <div class="fo-cv-grid"></div>
            <span class="fo-cv-cursor"></span>
            <div class="fo-cv-nav fo-p"><b></b><span><i></i><i></i><i></i></span><em></em></div>
            <div class="fo-cv-hero fo-p"><div><i class="h"></i><i class="h s"></i><i class="t"></i><u></u></div><span class="fo-cv-img"></span></div>
            <div class="fo-cv-cards">${r(3, i => `<span class="fo-p" style="--i:${i}"><i></i><b></b><b class="s"></b></span>`)}</div>
          </div>
        </div>
        <ol class="fo-art-steps" aria-hidden="true">${r(3, i => `<li style="--i:${i}"><span>0${i + 1}</span><b data-i18n="fo.fpv.artSteps.${i}"></b></li>`)}</ol>
      </div>
    </div></div>`;
    return s;
  };

  const indSection = () => {
    const s = D.createElement("section");
    s.className = "sec sec-a fo-sec"; s.id = "industries"; s.setAttribute("aria-labelledby", "indH");
    s.innerHTML = `<div class="container">
      <div class="fo-ind-head fo-rv"><span class="eyebrow fo-eye" data-i18n="fo.ind.eyebrow"></span><h2 class="h2 fo-h2" id="indH" data-i18n-lines="fo.ind.title"></h2><p class="lead" data-i18n="fo.ind.desc"></p></div>
      <div class="fo-ind fo-rv">
        <div class="fo-ind-list" role="tablist" aria-orientation="vertical" data-i18n-aria="fo.ind.listLabel" id="foIndList">
          ${IND.map((x, i) => `<button type="button" role="tab" id="foTab-${x.id}" aria-controls="foIndPanel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-ind="${x.id}"><span class="fo-n">${String(i + 1).padStart(2, "0")}</span><span class="fo-t" data-i18n="fo.ind.items.${i}.t"></span></button>`).join("")}
        </div>
        <div class="fo-ind-panel" id="foIndPanel" role="tabpanel" aria-live="polite"></div>
      </div></div>`;
    return s;
  };

  let curInd = 0;
  function renderPanel(i, animate) {
    const p = $("#foIndPanel"); if (!p) return; const ind = IND[i]; curInd = i;
    const feats = T("ind.items." + i + ".f") || [];
    const sec = [];
    if (ind.proj) sec.push(`<a class="fo-link" href="#project-${ind.proj}" data-route="project-${ind.proj}">${X(T("ind.similar"))}${ICO.arrow}</a>`);
    if (ind.svc) sec.push(`<a class="fo-link" href="#service-${ind.svc}" data-route="service-${ind.svc}" data-track="cta_click" data-track-label="industry_service_${ind.svc}">${X(T("ind.svc"))}${ICO.arrow}</a>`);
    p.setAttribute("aria-labelledby", "foTab-" + ind.id);
    p.innerHTML = `<div class="fo-ind-vis">${mockHTML(ind)}<span class="fo-concept">${ICO.spark}${X(T("ind.concept"))}</span></div>
      <div class="fo-ind-info">
        <span class="fo-ind-num">${String(i + 1).padStart(2, "0")} / 12</span>
        <h3>${X(indName(i))}</h3>
        <p>${X(T("ind.items." + i + ".d"))}</p>
        <span class="fo-feats-l">${X(T("ind.feats"))}</span>
        <ul class="fo-feats">${feats.map((f, k) => `<li style="--i:${k}">${ICO.check}<span>${X(f)}</span></li>`).join("")}</ul>
        <div class="fo-actions"><button type="button" class="btn btn-primary btn-sm fo-cta" data-fo-open data-fo-ind="${ind.id}" data-fo-src="industry_${ind.id}"><span>${X(T("ind.cta"))}</span>${ICO.arrow}</button>${sec.join("")}</div>
      </div>`;
    if (animate && !RM()) { p.classList.remove("fo-swap"); void p.offsetWidth; p.classList.add("fo-swap"); }
    requestAnimationFrame(() => { const mk = $(".fo-mk", p); if (mk) mk.classList.add("in"); });
  }
  function selectInd(id, { focus = false, user = false } = {}) {
    const i = Math.max(0, idx(id)); if (i === curInd && $("#foIndPanel").innerHTML) return;
    $$("#foIndList [role=tab]").forEach((b, k) => { const on = k === i; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
    renderPanel(i, true);
    const list = $("#foIndList"), btn = $$("[role=tab]", list)[i];
    if (list && btn && list.scrollWidth > list.clientWidth + 4) list.scrollTo({ left: btn.offsetLeft - 16, behavior: RM() ? "auto" : "smooth" });
    if (user) TR("industry_select", { industry: IND[i].id });
  }

  const procNote = () => {
    const d = D.createElement("div"); d.className = "fo-pnote fo-rv";
    d.innerHTML = `<div class="fo-pnote-ic">${ICO.check}</div><div><h3 data-i18n="fo.proc.noteTitle"></h3><p data-i18n="fo.proc.note"></p></div>
      <div class="fo-actions"><button type="button" class="btn btn-primary btn-sm fo-cta" data-fo-open data-fo-src="process_note"><span data-i18n="fo.proc.ctaFree"></span>${ICO.arrow}</button>
      <a class="fo-link" href="#configurator" data-sec="configurator" data-track="cta_click" data-track-label="process_direct_start"><span data-i18n="fo.proc.ctaDirect"></span>${ICO.arrow}</a></div>`;
    return d;
  };

  const promo = () => {
    const d = D.createElement("div"); d.className = "fo-promo fo-rv"; d.id = "foPromo";
    d.innerHTML = `<span class="fo-promo-ring" aria-hidden="true"><b>72</b><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="20"/></svg></span>
      <div class="fo-promo-txt"><strong data-i18n="fo.promo.title"></strong><span data-i18n="fo.promo.line"></span></div>
      <a class="fo-link fo-promo-cta" href="#about" data-sec="fpv" data-fo-promo><span data-i18n="fo.promo.cta"></span>${ICO.arrow}</a>`;
    return d;
  };

  const dialog = () => {
    const d = D.createElement("dialog"); d.id = "fpvDlg"; d.className = "fo-dlg"; d.setAttribute("aria-labelledby", "fpvDlgT");
    const fld = (k, inner, req, cls = "") => `<div class="fo-fld ${cls}" data-f="${k}"><label for="fpv-${k}"><span data-i18n="fo.form.${k}"></span>${req ? ' <em aria-hidden="true">*</em>' : ""}</label>${inner}<div class="fo-msg" role="alert"></div></div>`;
    const inp = (k, type = "text", ac = "off", max = 200) => `<input id="fpv-${k}" name="${k}" type="${type}" autocomplete="${ac}" maxlength="${max}">`;
    d.innerHTML = `<div class="fo-dlg-in">
      <button type="button" class="fo-x" data-fo-close data-i18n-aria="fo.form.close">${ICO.x}</button>
      <div id="fpvBody">
        <span class="eyebrow fo-eye">72 · 0 · 0</span>
        <h2 id="fpvDlgT" data-i18n="fo.form.title"></h2>
        <p class="fo-dlg-lead" data-i18n="fo.form.lead"></p>
        <form id="fpvForm" novalidate>
          <div class="fo-grid">
            ${fld("name", inp("name", "text", "name", 120), true)}
            ${fld("biz", inp("biz", "text", "organization", 160), true)}
            ${fld("industry", `<select id="fpv-industry" name="industry"></select>`, true)}
            ${fld("contact", `<input id="fpv-contact" name="contact" type="text" autocomplete="email" maxlength="160" data-fo-ph="fo.form.contactPh">`, true)}
            ${fld("desc", `<textarea id="fpv-desc" name="desc" maxlength="3000" rows="4" data-fo-ph="fo.form.descPh"></textarea>`, true, "full")}
          </div>
          <details class="fo-opt"><summary data-i18n="fo.form.opt"></summary><div class="fo-grid">
            ${fld("site", inp("site", "url", "url"))}${fld("social", inp("social", "text", "off"))}
            ${fld("style", inp("style"))}${fld("colors", inp("colors"))}
            ${fld("refs", inp("refs", "text", "off", 500), false, "full")}
            ${fld("func", `<textarea id="fpv-func" name="func" maxlength="1500" rows="2"></textarea>`, false, "full")}
            ${fld("comments", `<textarea id="fpv-comments" name="comments" maxlength="1500" rows="2"></textarea>`, false, "full")}
          </div></details>
          <div class="hp" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
          <div class="fo-fld full" data-f="consent"><label class="fo-chk"><input type="checkbox" id="fpv-consent" name="consent"><span class="fo-bx">${ICO.check}</span><span><span data-i18n="form.consent"></span> <a href="#privacy" data-route="privacy" data-i18n="form.privacy"></a><span data-i18n="form.end"></span></span></label><div class="fo-msg" role="alert"></div></div>
          <div class="ts-box" data-ts></div>
          <p class="fo-cond-s" data-i18n="fo.fpv.cond"></p>
          <div class="alert fo-alert" id="fpvErr" role="alert"></div>
          <button class="btn btn-primary fo-submit" id="fpvBtn" type="submit"><span id="fpvBtnTxt" data-i18n="fo.form.send"></span></button>
        </form>
      </div>
      <div class="fo-ok" id="fpvOk" tabindex="-1" role="status" hidden><span class="fo-ok-ic">${ICO.check}</span><h2 data-i18n="fo.form.okTitle"></h2><p data-i18n="fo.form.okText"></p><button type="button" class="btn btn-primary btn-sm" data-fo-close data-i18n="fo.form.close"></button></div>
    </div>`;
    return d;
  };

  /* ---------- 5. dynamic text (placeholders, select) ---------- */
  function fillDynamic() {
    $$("[data-fo-ph]").forEach(el => { const v = t(el.dataset.foPh); if (typeof v === "string") el.placeholder = v; });
    const sel = $("#fpv-industry");
    if (sel) { const v = sel.value; sel.innerHTML = `<option value="">${X(T("form.industryPh"))}</option>` + IND.map((x, i) => `<option value="${x.id}">${X(indName(i))}</option>`).join(""); sel.value = v; }
    const procTags = T("proc.tags") || [];
    $$("#proc .ps").forEach((ps, i) => { const tg = $(".fo-ptag", ps); if (tg) tg.textContent = procTags[i] || ""; });
    renderPanel(curInd, false);
  }

  /* ---------- 6. dialog logic ---------- */
  const EMAIL_OK = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const PHONE_OK = v => /^\+?[\d\s().-]{7,22}$/.test(v) && v.replace(/\D/g, "").length >= 8;
  let opener = null, shownAt = 0, lastSend = 0;
  function openFpv(indId, src) {
    const d = $("#fpvDlg"); opener = D.activeElement; shownAt = Date.now();
    $("#fpvBody").hidden = false; $("#fpvOk").hidden = true; $("#fpvErr").classList.remove("show"); $("#fpvErr").textContent = "";
    showErrs({});
    if (indId && idx(indId) >= 0) $("#fpv-industry").value = indId;
    try { d.showModal(); } catch (e) { d.setAttribute("open", ""); }
    D.documentElement.classList.add("fo-lock");
    setTimeout(() => $("#fpv-name").focus(), 60);
    TR("free_preview_form_open", { source: src || "unknown", industry: indId || "" });
  }
  function closeFpv() { const d = $("#fpvDlg"); try { d.close(); } catch (e) { d.removeAttribute("open"); onClose(); } }
  function onClose() { D.documentElement.classList.remove("fo-lock"); if (opener && D.contains(opener)) opener.focus(); opener = null; }
  function showErrs(errs) {
    $$("#fpvForm .fo-fld[data-f]").forEach(w => { const m = errs[w.dataset.f]; w.classList.toggle("err", !!m); $(".fo-msg", w).textContent = m || ""; const i = $("input,textarea,select", w); if (i) i.setAttribute("aria-invalid", String(!!m)); });
  }
  function validateF(f) {
    const v = n => (f.elements[n].value || "").trim(), e = {};
    if (!v("name")) e.name = T("form.errName");
    if (!v("biz")) e.biz = T("form.errBiz");
    if (!v("industry")) e.industry = T("form.errInd");
    if (!(EMAIL_OK(v("contact")) || PHONE_OK(v("contact")))) e.contact = T("form.errContact");
    if (v("desc").length < 20) e.desc = T("form.errDesc");
    if (!f.elements.consent.checked) e.consent = t("form.errConsent");
    return e;
  }
  function sendErr(kind) {
    const el = $("#fpvErr");
    if (typeof showSendError === "function") { try { showSendError(el, kind); return; } catch (e) { /* fall through */ } }
    el.textContent = t("form.errServer") || t("form.errSend") || "Error"; el.classList.add("show");
  }
  async function onSubmit(ev) {
    ev.preventDefault();
    const f = $("#fpvForm"), errs = validateF(f); showErrs(errs); const err = $("#fpvErr"); err.classList.remove("show"); err.textContent = "";
    const first = Object.keys(errs)[0];
    if (first) { const w = $(`.fo-fld[data-f="${first}"]`, f); const i = $("input,textarea,select", w); if (i) i.focus(); return; }
    if (f.elements.website.value || Date.now() - shownAt < (typeof MIN_FILL_MS === "number" ? MIN_FILL_MS : 2500)) { $("#fpvBody").hidden = true; $("#fpvOk").hidden = false; f.reset(); return; } /* bot: silent */
    if (Date.now() - lastSend < 8000) { sendErr("rate"); return; }
    let tsTok = ""; try { if (typeof turnstileToken === "function") tsTok = turnstileToken(f) || ""; } catch (e) { /* ignore */ }
    if (typeof CONFIG !== "undefined" && CONFIG.turnstileSiteKey && !tsTok) { sendErr("captcha"); return; }
    const v = n => (f.elements[n].value || "").trim();
    const indId = v("industry"), contact = v("contact"), isMail = EMAIL_OK(contact);
    const opt = [["site", "Existing website"], ["social", "Social media"], ["style", "Preferred style"], ["colors", "Preferred colors"], ["refs", "Reference websites"], ["func", "Required functionality"], ["comments", "Comments"]]
      .filter(([k]) => v(k)).map(([k, lbl]) => lbl + ": " + v(k));
    const p = {
      kind: "free_design_preview", request_type: "free_design_preview",
      name: v("name"), company: v("biz"), industry: indId, industry_label: indName(Math.max(0, idx(indId))),
      email: isMail ? contact : "", phone: isMail ? "" : contact, contact_method: isMail ? "email" : "phone",
      message: ["FREE 72H DESIGN PREVIEW REQUEST", "Business / project: " + v("biz"), "Industry: " + indId, "Contact: " + contact, "", v("desc")].concat(opt.length ? [""].concat(opt) : []).join("\n"),
      details: { existing_website: v("site"), social: v("social"), style: v("style"), colors: v("colors"), references: v("refs"), functionality: v("func"), comments: v("comments") },
      language: L(), consent: true, source: "website-v2", page: location.href.split("#")[0], submitted_at: new Date().toISOString()
    };
    if (tsTok) p["cf-turnstile-response"] = tsTok;
    const btn = $("#fpvBtn"), txt = $("#fpvBtnTxt"); btn.disabled = true; txt.textContent = T("form.sending");
    try {
      const res = await submitLead(p); lastSend = Date.now();
      if (!res || res.demo) {                                   /* PREVIEW MODE: nothing was sent — never show success */
        err.textContent = T("form.preview"); err.classList.add("show");
        TR("free_preview_submit_error", { reason: "preview_mode", industry: indId });
        return;
      }
      TR("free_preview_submit_success", { industry: indId, language: L() });
      TR("generate_lead", { form: "free_design_preview", industry: indId });
      $("#fpvBody").hidden = true; const ok = $("#fpvOk"); ok.hidden = false; ok.focus(); f.reset();
    } catch (e2) {
      sendErr(e2 && e2.kind); TR("free_preview_submit_error", { reason: (e2 && e2.kind) || "unknown", industry: indId });
    } finally {
      try { if (typeof turnstileReset === "function") turnstileReset(f); } catch (e) { /* ignore */ }
      btn.disabled = false; txt.textContent = T("form.send");
    }
  }

  /* ---------- 7. reveal + canvas animation trigger ---------- */
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); $$(".h2", e.target).forEach(h => h.classList.add("in")); }
    if (e.target.classList.contains("fo-art")) e.target.classList.toggle("play", e.isIntersecting);
  }), { threshold: 0.18 }) : null;
  const observe = root => $$(".fo-rv", root).forEach(el => { if (io) io.observe(el); else el.classList.add("in", "play"); });

  /* ---------- 8. mount ---------- */
  function mount() {
    const home = $("#v-home"), why = $("#why"), faq = $("#faq");
    if (!why) return;
    const s1 = fpvSection(), s2 = indSection();
    why.after(s1); s1.after(s2);
    [s1, s2].forEach(s => { s.hidden = !(typeof route === "object" && route && route.name === "free"); });
    /* routing: page "free" = free preview → industries */
    /* own page "free" (Free mockup): free preview → industries */
    if (!PAGES.free) PAGES.free = [];
    PAGES.free.push("fpv", "industries");
    SEC_PAGE.fpv = "free"; SEC_PAGE.industries = "free";

    /* process page: tags + note, layout untouched */
    const proc = $("#proc");
    if (proc) {
      $$(".ps", proc).forEach((ps, i) => {
        const n = $(".n", ps); const tg = D.createElement("span");
        tg.className = "fo-ptag " + (i < 2 ? "free" : i === 2 ? "decide" : "paid"); if (n) n.after(tg); else ps.prepend(tg);
        if (i === 1) ps.classList.add("fo-free-step");
      });
      proc.after(procNote());
    }
    /* homepage: one compact promo inside the "collaboration" block */
    const collab = $("#collab .container") || $("#cta .container");
    if (collab) collab.appendChild(promo());

    D.body.appendChild(dialog());
    applyI18n(D);
    fillDynamic();
    renderPanel(0, false);
    observe(D);

    /* if the page loaded on #about with a section hint, keep router behaviour */
    /* deep links: #free, #fpv, #industries (the router ran before these sections existed) */
    const hn = location.hash.replace("#", "").split("-")[0];
    if (hn === "free" || hn === "fpv" || hn === "industries") {
      try { showRoute("free", null, { scroll: true }); if (hn !== "free") setTimeout(() => goSec(hn), 400); } catch (e) { /* ignore */ }
    }
  }

  /* ---------- 9. events ---------- */
  D.addEventListener("click", e => {
    const op = e.target.closest("[data-fo-open]");
    if (op) { e.preventDefault(); TR("free_preview_cta_click", { location: op.dataset.foSrc || "", industry: op.dataset.foInd || "" }); openFpv(op.dataset.foInd, op.dataset.foSrc); return; }
    if (e.target.closest("[data-fo-promo]")) TR("free_preview_cta_click", { location: "home_promo" });
    if (e.target.closest("[data-fo-close]")) { e.preventDefault(); closeFpv(); return; }
    const tab = e.target.closest("#foIndList [role=tab]"); if (tab) selectInd(tab.dataset.ind, { user: true });
    const dlg = $("#fpvDlg"); if (dlg && e.target === dlg) closeFpv();   /* backdrop click */
  }, true);
  D.addEventListener("keydown", e => {
    const tab = e.target.closest && e.target.closest("#foIndList [role=tab]"); if (!tab) return;
    const tabs = $$("#foIndList [role=tab]"), i = tabs.indexOf(tab); let n = -1;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") n = (i + 1) % tabs.length;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") n = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") n = 0; else if (e.key === "End") n = tabs.length - 1;
    if (n >= 0) { e.preventDefault(); selectInd(tabs[n].dataset.ind, { focus: true, user: true }); }
  });
  D.addEventListener("submit", e => { if (e.target && e.target.id === "fpvForm") onSubmit(e); });
  D.addEventListener("close", e => { if (e.target && e.target.id === "fpvDlg") onClose(); }, true);
  new MutationObserver(() => fillDynamic()).observe(D.documentElement, { attributes: true, attributeFilter: ["lang"] });

  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", mount); else mount();
  window.VRMOffer = { open: openFpv, selectIndustry: id => selectInd(id, { user: false }) };
})();
