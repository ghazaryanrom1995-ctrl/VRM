/* =====================================================================
   VRM — site chat
   - questions go to the AI agent (POST /api/chat, chat-agent.js); the conversation is saved there for the admin panel
   - when the agent is not available the same question gets a prepared answer from chat-i18n.js (matcher below)
   - prices, days and contacts in prepared answers are read live from VRM_PRICING / CONFIG
   - the visitor can leave contact details in a form at any time (kind "chat" → /api/lead: panel, e-mail, Telegram)
   - this tab keeps its copy of the conversation in sessionStorage
   Loaded after app-1.js, pricing*.js and vrm-apply.js; parts 1 and 2 are also used by chat-agent.js and tests/chat.test.mjs.
   Set ON to false to switch the chat off.
   ===================================================================== */
(function (root) {
  "use strict";
  const ON = true, D = root.VRM_CHAT_I18N;
  if (!D) return;

  /* ---------- 1. understanding the question ---------- */
  const TIER = { human: 3,
    ecom: 2, web: 2, landing: 2, uiux: 2, redesign: 2, care: 2, invite: 2, cv: 2, feat: 2, langs: 2, seo: 2, domain: 2, mobile: 2, revisions: 2, payment: 2, promo: 2, free: 2,
    hello: 0, thanks: 0, bye: 0 };                      /* everything else: 1. A specific topic wins over a general one, small talk comes last */
  const norm = s => String(s).toLowerCase().replace(/և/g, "եւ").replace(/ё/g, "е").replace(/[՞՜՛’'`]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const COMPILED = Object.keys(D).map(l => ({ l, items: Object.entries(D[l].k).map(([id, ks]) => ({ id, ks: ks.map(k => {
    const m = k[0] === "=" || k[0] === "~" ? k[0] : "", w = norm(m ? k.slice(1) : k);
    return { w, exact: m === "=", pts: m === "~" ? 0.3 : w.includes(" ") ? 2 : 1 };
  }) })) }));
  const scriptOf = s => /[\u0531-\u058F]/.test(s) ? "hy" : /[\u0400-\u04FF]/.test(s) ? "ru" : "";
  /* returns { id, lang }; id "unknown" when nothing fits */
  function understand(text, siteLang) {
    const q = " " + norm(text) + " ", words = q.trim().split(" "), script = scriptOf(text), best = [];
    COMPILED.forEach(({ l, items }) => items.forEach(({ id, ks }) => {
      let pts = 0, weak = true;
      ks.forEach(k => {
        const hit = k.w.includes(" ") ? q.includes(" " + k.w) : words.some(w => k.exact ? w === k.w : w.startsWith(k.w));
        if (hit) { pts += k.pts; if (k.pts >= 1) weak = false; }
      });
      if (pts) best.push({ id, l, pts, tier: weak ? 0.5 : (id in TIER ? TIER[id] : 1), home: l === siteLang ? 1 : 0 });
    }));
    best.sort((a, b) => b.tier - a.tier || b.pts - a.pts || b.home - a.home);
    const top = best[0];
    return { id: top ? top.id : "unknown", lang: script || (top ? top.l : siteLang) };
  }

  /* ---------- 2. answers ---------- */
  const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
  function vars(l, now) {
    const P = root.VRM_PRICING, C = root.VRM_CHAT_CONTACT || {}, X = D[l], money = n => P.fmt.money(n, l);
    const sale = reg => { const s = P.salePrice(reg, now); return s < reg ? fill(X.price.sale, { now: money(s), reg: money(reg) }) : money(reg); };
    const svc = (id, k) => { const e = P.services[id].find(x => x.k === (k || "")) || P.services[id][0]; return e.promo ? sale(e.from) : money(e.from); };
    const pk = P.packages, days = k => pk[k].days.join("–");
    let promo = "";
    if (P.promoOn(now)) {
      const PI = root.VRM_PRICING_I18N[l].promo, [y, m, d] = P.promo.ends.split("-").map(Number);
      promo = fill(X.price.until, { pct: P.promo.pct, date: fill(l === "hy" ? "{y} թ. {m} {d}-ը" : PI.date, { y, m: PI.months[m - 1], d }) });
    }
    return {
      launch: sale(pk.launch.base), business: sale(pk.business.base), ecom: sale(pk.ecom.base), promo, promoOrNone: promo || X.a.noPromo,
      dLaunch: days("launch"), dBusiness: days("business"), dEcom: days("ecom"),
      rLaunch: pk.launch.revisions, rBusiness: pk.business.revisions, supLaunch: pk.launch.supportDays, supBusiness: pk.business.supportDays,
      lLaunch: money(pk.launch.langExtra), lBusiness: money(pk.business.langExtra), lEcom: money(pk.ecom.langExtra), revision: money(P.revision),
      fPay: money(P.feat.pay), fBooking: money(P.feat.booking), fBlog: money(P.feat.blog), fCms: money(P.feat.cms), fCrm: money(P.feat.crm), fTgbot: money(P.feat.tgbot), fSeo: money(P.feat.seoAdv),
      mBasic: money(P.maint.basic), mBusiness: money(P.maint.business), mPremium: money(P.maint.premium),
      sLanding: svc("landing"), sUiux: svc("uiux"), sRedesign: svc("redesign"), sInvite: svc("invite", "classic"), sCv: svc("cv", "pdf"), sCvSite: svc("cv", "portfolio"),
      phone: C.phoneText || "", email: C.email || ""
    };
  }
  const answer = (id, l, now) => fill(D[l].a[id === "human" ? "contact" : id], vars(l, now)).replace(/\n{2,}/g, "\n").trim();
  /* buttons under an answer: [label key, kind, target] */
  const ACT = {
    price: [["calc", "sec", "calc"], ["free", "go", "free"]], promo: [["pricing", "go", "pricing"]], time: [["process", "go", "process"]], free: [["free", "go", "free"]],
    services: [["services", "go", "services"]], web: [["more", "go", "service-web"], ["free", "go", "free"]], ecom: [["more", "go", "service-ecom"], ["free", "go", "free"]],
    landing: [["more", "go", "service-landing"], ["free", "go", "free"]], uiux: [["more", "go", "service-uiux"]], redesign: [["more", "go", "service-redesign"], ["form", "form"]],
    care: [["more", "go", "service-care"]], invite: [["more", "go", "service-invite"], ["form", "form"]], cv: [["more", "go", "service-cv"], ["form", "form"]],
    feat: [["calc", "sec", "calc"], ["form", "form"]], langs: [["pricing", "go", "pricing"]], seo: [["form", "form"]], domain: [["form", "form"]], mobile: [["work", "go", "work"]],
    revisions: [["pricing", "go", "pricing"]], payment: [["form", "form"]], process: [["process", "go", "process"], ["free", "go", "free"]], work: [["work", "go", "work"]],
    start: [["start", "sec", "configurator"], ["free", "go", "free"], ["form", "form"]],
    contact: [["form", "form"], ["wa", "link", "wa"], ["call", "link", "call"], ["mail", "link", "mail"]],
    who: [["form", "form"], ["wa", "link", "wa"]], unknown: [["form", "form"], ["wa", "link", "wa"]]
  };
  ACT.human = ACT.contact;
  /* buttons the AI agent may use, by code */
  const BTN = { form: ["form", "form"], free: ["free", "go", "free"], start: ["start", "sec", "configurator"], calc: ["calc", "sec", "calc"], pricing: ["pricing", "go", "pricing"],
    services: ["services", "go", "services"], work: ["work", "go", "work"], process: ["process", "go", "process"], wa: ["wa", "link", "wa"], call: ["call", "link", "call"], mail: ["mail", "link", "mail"] };
  ["web", "ecom", "landing", "uiux", "redesign", "care", "invite", "cv"].forEach(k => { BTN["service-" + k] = ["more", "go", "service-" + k]; });
  const CHIPS = ["price", "free", "time", "services", "contact"];
  const parseContact = v => {
    v = String(v).trim();
    if (/^[^\s@<>"']{1,64}@[^\s@<>"']{1,190}\.[^\s@<>"']{2,24}$/.test(v)) return { email: v, phone: "" };
    if (/^[+()\d\s.-]+$/.test(v)) { const n = v.replace(/\D/g, "").length; if (n >= 8 && n <= 15) return { email: "", phone: v.slice(0, 40) }; }
    return null;
  };
  root.VRM_CHAT = { understand, answer, parseContact, scriptOf, ACT, BTN, CHIPS };

  if (!ON || typeof document === "undefined" || typeof CONFIG === "undefined") return;

  /* ---------- 3. interface ---------- */
  const C = CONFIG.contact, KEY = "vrm-chat", MAX = 60, MIN_MS = 2500;
  root.VRM_CHAT_CONTACT = { email: C.email, phoneText: C.phone.replace(/^(\+374)(\d{2})(\d{2})(\d{2})(\d{2})$/, "$1 $2 $3 $4 $5") };
  const L = () => (D[document.documentElement.lang] ? document.documentElement.lang : CONFIG.defaultLang);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const btn = (cls, txt) => { const b = el("button", cls, txt); b.type = "button"; return b; };
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const IC = { chat: svg('<path d="M4 5.5h16v11H11l-4.5 3.5v-3.5H4z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/>'), x: svg('<path d="M6 6l12 12M18 6L6 18"/>'), send: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'), redo: svg('<path d="M5 12a7 7 0 1 0 2.2-5.1M5 4.5v3.7h3.7"/>') };
  const small = root.matchMedia("(max-width:599px)");
  const mail = () => "mailto:" + C.email;
  const LINK = { wa: () => "https://wa.me/" + C.whatsapp, call: () => "tel:" + C.phone, mail };
  const has = { wa: !!C.whatsapp, call: !!C.phone, mail: !!C.email };

  let log = [];                                          /* { q: text } visitor · { r: text, b: button codes, l } agent · { id, l } prepared answer · { ok, name, l } sent message */
  try { const s = JSON.parse(sessionStorage.getItem(KEY) || "[]"); if (Array.isArray(s)) log = s.filter(m => m && (typeof m.q === "string" || (D[m.l] && (m.ok || typeof m.r === "string" || typeof D[m.l].a[m.id === "human" ? "contact" : m.id] === "string")))); } catch (e) { /* storage unavailable */ }
  const newId = () => { const id = crypto.randomUUID(); try { sessionStorage.setItem(KEY + "-id", id); } catch (e) { /* ignore */ } return id; };
  let chatId = ""; try { chatId = sessionStorage.getItem(KEY + "-id") || ""; } catch (e) { /* ignore */ }
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(log.slice(-MAX))); } catch (e) { /* ignore */ } };

  const wrap = el("div", "vch"), fab = btn("vch-fab"), panel = el("section", "vch-panel");
  fab.innerHTML = IC.chat; fab.setAttribute("aria-expanded", "false"); fab.setAttribute("aria-controls", "vchPanel");
  panel.id = "vchPanel"; panel.hidden = true; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-labelledby", "vchTitle");
  const head = el("div", "vch-head"), ttl = el("div", "vch-ttl"), h = el("b"), sub = el("small"), redo = btn("vch-ic"), x = btn("vch-ic");
  h.id = "vchTitle"; ttl.append(h, sub); redo.innerHTML = IC.redo; x.innerHTML = IC.x; head.append(ttl, redo, x);
  const list = el("div", "vch-log"); list.setAttribute("role", "log"); list.tabIndex = 0;
  const bar = el("form", "vch-bar"), inp = el("input"), snd = el("button", "vch-send"); snd.type = "submit"; snd.innerHTML = IC.send;
  inp.type = "text"; inp.maxLength = 600; inp.autocomplete = "off"; inp.enterKeyHint = "send"; bar.append(inp, snd);
  const note = el("p", "vch-note"), noteTxt = el("span"), noteLink = el("a"); noteLink.href = "/privacy"; noteLink.target = "_blank"; note.append(noteTxt, " ", noteLink);
  panel.append(head, list, bar, note); wrap.append(panel, fab); document.body.append(wrap);

  function labels() {
    const u = D[L()].ui; h.textContent = u.title; sub.textContent = u.sub; noteTxt.textContent = u.note; noteLink.textContent = u.privacy; inp.placeholder = u.ph; inp.setAttribute("aria-label", u.ph);
    snd.setAttribute("aria-label", u.send); list.setAttribute("aria-label", u.log); [[redo, u.restart], [x, u.close]].forEach(([b, s]) => { b.setAttribute("aria-label", s); b.title = s; });
    fab.setAttribute("aria-label", panel.hidden ? u.open : u.close);
  }
  function bubble(who, text, l) {
    const m = el("div", "vch-m " + who); m.lang = l; m.append(el("span", "sr-only", D[l].ui[who === "me" ? "you" : "bot"] + ": "), el("p", "", text)); list.append(m); return m;
  }
  function draw(m) {
    if (m.q != null) return bubble("me", m.q, m.l || L());
    if (m.ok) return bubble("bot", fill(D[m.l].form.ok, { name: m.name, id: m.ok }), m.l);
    const ai = m.r != null, box = bubble("bot", ai ? m.r : answer(m.id, m.l), m.l), acts = el("div", "vch-acts");
    (ai ? (m.b || []).map(k => BTN[k]).filter(Boolean) : ACT[m.id] || []).forEach(([label, kind, to]) => {
      if (kind === "link" && !has[to]) return;
      const a = kind === "link" ? el("a", "vch-a", D[m.l].act[label]) : btn("vch-a", D[m.l].act[label]);
      if (kind === "link") { a.href = LINK[to](); if (to === "wa") { a.target = "_blank"; a.rel = "noopener"; } }
      a.addEventListener("click", () => {
        track("chat_action", { action: label, topic: ai ? "ai" : m.id });
        if (kind === "form") return openForm(m.l);
        if (kind === "link") return;
        if (small.matches) close(false);
        if (kind === "go") go(to); else goSec2(to);
      });
      acts.append(a);
    });
    if (m.id === "hello" || m.id === "unknown") CHIPS.forEach(id => { const b = btn("vch-a vch-chip", D[m.l].chips[id]); b.addEventListener("click", () => ask(D[m.l].chips[id], id, m.l)); acts.append(b); });
    if (acts.childNodes.length) box.append(acts);
    return box;
  }
  /* the calculator is a block inside the pricing page */
  function goSec2(id) {
    if (id !== "calc") return goSec(id);
    if (route.name !== "pricing") go("pricing");
    setTimeout(() => { const c = document.querySelector("#calcTot"), b = c && (c.closest(".calc") || c); if (b) b.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" }); }, 350);
  }
  const toEnd = node => { list.scrollTop = node && node.offsetHeight > list.clientHeight ? node.offsetTop - 12 : list.scrollHeight; };
  function push(m) { log.push(m); if (log.length > MAX) log = log.slice(-MAX); save(); const n = draw(m); toEnd(n); return n; }
  let waiting = null;                                    /* the request in progress */
  async function ask(text, id, l) {
    if (waiting) return;
    const local = id ? { id, lang: l } : understand(text, L()), lang = scriptOf(text) || local.lang;
    push({ q: text, l: lang });
    if (!chatId) chatId = newId();
    const me = waiting = new AbortController(), to = setTimeout(() => me.abort(), 45000), dots = bubble("bot", D[lang].ui.typing, lang);
    dots.classList.add("is-typing"); toEnd(); snd.disabled = true;
    let out = { id: local.id, l: local.lang }, limited = false;
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat: chatId, text, language: L(), page: location.pathname }), signal: me.signal });
      const j = await res.json();
      if (res.status === 429) limited = true;
      else if (j.ok && typeof j.reply === "string") out = { r: j.reply, b: j.buttons || [], l: scriptOf(j.reply) || "en" };
      else if (j.ok && D[j.language] && D[j.language].a[j.topic === "human" ? "contact" : j.topic]) out = { id: j.topic, l: j.language };
    } catch (e) { /* offline or timeout: the prepared answer is shown */ }
    clearTimeout(to);
    if (waiting !== me) return;                          /* the visitor started over meanwhile */
    waiting = null; snd.disabled = false; dots.remove();
    push(limited ? { r: D[lang].ui.rate, b: ["form", "wa"], l: lang } : out);
    track("chat_question", { topic: out.r != null ? "ai" : out.id, language: out.l });      /* never the visitor's text */
  }

  /* ---------- 4. contact form inside the chat ---------- */
  let sending = false;
  function openForm(l) {
    const old = list.querySelector(".vch-form"); if (old) old.remove();
    const F = D[l].form, f = el("form", "vch-form"), born = Date.now(); f.noValidate = true; f.lang = l;
    const lastQ = (() => { for (let i = log.length - 1; i > 0; i--) if ((log[i].id === "unknown" || log[i].r != null) && log[i - 1].q) return log[i - 1].q; return ""; })();
    const fld = (key, label, input) => { const w = el("label", "vch-f"), e = el("span", "vch-e"); e.id = "vch-e-" + key; input.name = key; input.setAttribute("aria-describedby", e.id); w.append(el("span", "", label), input, e); f.append(w); return input; };
    f.append(el("b", "", F.title));
    const nm = fld("name", F.name, el("input")), ct = fld("contact", F.contact, el("input")), ms = fld("message", F.msg, el("textarea"));
    nm.autocomplete = "name"; nm.maxLength = 120; ct.maxLength = 160; ms.maxLength = 2000; ms.rows = 3; ms.value = lastQ;
    const hp = el("input"); hp.name = "website"; hp.tabIndex = -1; hp.autocomplete = "off"; const hw = el("div", "hp"); hw.setAttribute("aria-hidden", "true"); hw.append(hp); f.append(hw);
    const cw = el("label", "vch-c"), cb = el("input"), cs = el("span"), pl = el("a", "", F.privacy), ce = el("span", "vch-e"); cb.type = "checkbox"; cb.name = "consent"; ce.id = "vch-e-consent"; cb.setAttribute("aria-describedby", ce.id);
    pl.href = "/privacy"; pl.target = "_blank"; cs.append(F.consent + " ", pl); cw.append(cb, cs); f.append(cw, ce);
    if (log.some(m => m.q)) f.append(el("small", "", F.note));
    const err = el("div", "vch-err"), go2 = el("button", "btn btn-primary btn-sm", F.send); err.setAttribute("role", "alert"); go2.type = "submit"; f.append(err, go2);
    f.addEventListener("submit", async ev => {
      ev.preventDefault(); if (sending) return;
      const c = parseContact(ct.value), bad = [[nm, "name", !nm.value.trim() && F.eName], [ct, "contact", !c && F.eContact], [ms, "message", !ms.value.trim() && F.eMsg], [cb, "consent", !cb.checked && F.eConsent]];
      let first = null; err.textContent = "";
      bad.forEach(([i, k, msg]) => { f.querySelector("#vch-e-" + k).textContent = msg || ""; i.setAttribute("aria-invalid", msg ? "true" : "false"); if (msg && !first) first = i; });
      if (first) { first.focus(); return; }
      if (hp.value || Date.now() - born < MIN_MS) { err.textContent = I18N[l].form.errRate; return; }
      const asked = log.filter(m => m.q).map(m => m.q).slice(-15);
      sending = true; go2.disabled = true; go2.textContent = F.sending;
      try {
        const r = await submitLead({ kind: "chat", name: nm.value.trim(), email: c.email, phone: c.phone, company: "", message: ms.value.trim(), chat_questions: asked,
          language: l, consent: true, source: "chat", chat_id: chatId, page: location.href.split("#")[0], submitted_at: new Date().toISOString() });
        track("form_submit", { form: "chat", language: l });
        const name = nm.value.trim(); f.remove(); push({ ok: r.id, name, l }); inp.focus({ preventScroll: true });
      } catch (e) { showSendError(err, e && e.kind); }
      finally { sending = false; go2.disabled = false; go2.textContent = F.send; }
    });
    list.append(f); f.scrollIntoView({ block: "nearest" }); list.scrollTop = f.offsetTop - 12; nm.focus({ preventScroll: true });
    track("chat_form_open", { language: l });
  }

  /* ---------- 5. open / close, position ---------- */
  function redraw() { list.textContent = ""; if (!log.length) { log = [{ id: "hello", l: L() }]; } log.forEach(draw); toEnd(); }
  function open() {
    if (!panel.hidden) return;
    panel.hidden = false; document.documentElement.classList.add("vch-on"); fab.setAttribute("aria-expanded", "true"); labels();
    if (!list.childNodes.length || (log.length === 1 && log[0].id === "hello" && log[0].l !== L())) { if (log.length === 1 && log[0].id === "hello") log = []; redraw(); }
    toEnd(); (small.matches ? x : inp).focus({ preventScroll: true }); track("chat_open", {});
  }
  function close(focus) {
    if (panel.hidden) return;
    panel.hidden = true; document.documentElement.classList.remove("vch-on"); fab.setAttribute("aria-expanded", "false"); labels(); if (focus) fab.focus({ preventScroll: true });
  }
  fab.addEventListener("click", () => (panel.hidden ? open() : close(true)));
  x.addEventListener("click", () => close(true));
  redo.addEventListener("click", () => { if (sending) return; if (waiting) { waiting.abort(); waiting = null; snd.disabled = false; } chatId = ""; try { sessionStorage.removeItem(KEY + "-id"); } catch (e) { /* ignore */ } log = []; redraw(); save(); inp.focus({ preventScroll: true }); });
  panel.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); close(true); } });
  bar.addEventListener("submit", e => { e.preventDefault(); const v = inp.value.trim(); if (!v || waiting) return; inp.value = ""; ask(v); });
  /* keep the button above the cookie banner while it is shown */
  const ck = document.querySelector("#consent");
  const lift = () => wrap.style.setProperty("--vch-ck", ck && !ck.hidden && ck.offsetHeight ? ck.offsetHeight + 12 + "px" : "0px");
  if (ck) { new MutationObserver(lift).observe(ck, { attributes: true, attributeFilter: ["hidden"] }); if (root.ResizeObserver) new ResizeObserver(lift).observe(ck); }
  lift();
  /* phones: follow the visible area when the keyboard opens, and leave the page's own forms uncovered */
  const vv = root.visualViewport;
  if (vv) { const fit = () => { panel.style.setProperty("--vch-h", Math.round(vv.height) + "px"); panel.style.setProperty("--vch-t", Math.round(vv.offsetTop) + "px"); }; vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit); fit(); }
  const typing = e => wrap.classList.toggle("is-away", e.type === "focusin" && !wrap.contains(e.target) && e.target.matches("input:not([type=checkbox]):not([type=radio]):not([type=range]),textarea,select"));
  document.addEventListener("focusin", typing); document.addEventListener("focusout", typing);
  new MutationObserver(labels).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  labels();
})(typeof window !== "undefined" ? window : globalThis);
