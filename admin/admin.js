/* VRM admin panel — leads, texts, prices, history. Talks to /api/admin/* (same origin, session cookie). */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const LANGS = ["hy", "en", "ru"], LANG_N = { hy: "Հայերեն", en: "English", ru: "Русский" };
  const STATUS = { new: "Նոր", in_progress: "Աշխատանքում", done: "Ավարտված", spam: "Սպամ" };
  const KIND = { configurator: "Կոնֆիգուրատոր", contact: "Արագ հաղորդագրություն", free_design_preview: "72ժ անվճար մակետ", chat: "Չաթ" };

  async function api(path, opts = {}) {
    const init = { method: opts.method || "GET", credentials: "same-origin", headers: {} };
    if (opts.body !== undefined) { init.headers["content-type"] = "application/json"; init.body = JSON.stringify(opts.body); }
    if (init.method !== "GET") init.headers["x-vrm-admin"] = "1";
    const r = await fetch("/api/admin" + path, init);
    const j = await r.json().catch(() => ({}));
    if (r.status === 401 && path !== "/login") { showLogin(); throw new Error("auth"); }
    if (!r.ok || j.ok === false) { const e = new Error(j.error || "http " + r.status); e.status = r.status; throw e; }
    return j;
  }
  let toastT;
  function toast(msg, bad = false) { const t = $("#toast"); t.innerHTML = msg; t.classList.toggle("bad", bad); t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), bad ? 7000 : 5000); }
  const fmtDate = iso => { try { return new Date(iso).toLocaleString("hy-AM", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }); } catch (e) { return iso; } };

  /* ---------------- auth ---------------- */
  function showLogin() { $("#app").hidden = true; $("#login").hidden = false; $("#pw").focus(); }
  $("#loginForm").addEventListener("submit", async e => {
    e.preventDefault(); $("#loginErr").textContent = "";
    try { await api("/login", { method: "POST", body: { password: $("#pw").value } }); $("#pw").value = ""; start(); }
    catch (err) { $("#loginErr").textContent = err.status === 429 ? "Չափազանց շատ փորձեր։ Փորձեք 15 րոպեից։" : "Սխալ գաղտնաբառ։"; }
  });
  $("#logout").addEventListener("click", async () => { if (dirtyCount() && !confirm("Չպահպանված փոփոխությունները կկորչեն։ Դուրս գա՞լ։")) return; await api("/logout", { method: "POST", body: {} }).catch(() => {}); location.reload(); });

  let ME = { github: false };
  async function start() {
    try { ME = await api("/me"); } catch (e) { return; }
    $("#login").hidden = true; $("#app").hidden = false;
    $("#ghStatus").innerHTML = ME.github ? `Միացված է՝ <b>${esc(ME.repo)}</b>։ Տեքստերի և գների փոփոխությունները պահվում են GitHub-ում և հրապարակվում են ավտոմատ։`
      : `<span style="color:var(--warn)">GitHub-ը միացված չէ</span>․ տեքստերը և գները կարելի է դիտել, բայց պահպանելու համար անհրաժեշտ է <code>GITHUB_TOKEN</code> գաղտնի արժեքը Cloudflare-ում։`;
    loadLeads(); tab(location.hash.slice(1) || "leads");
  }

  /* ---------------- tabs ---------------- */
  function tab(name) {
    if (!$("#pane-" + name)) name = "leads";
    $$(".tabs button").forEach(b => b.setAttribute("aria-selected", String(b.dataset.tab === name)));
    $$(".pane").forEach(p => p.hidden = p.id !== "pane-" + name);
    history.replaceState(null, "", "#" + name);
    if (name === "texts" || name === "prices" || name === "contacts") loadContent();
    if (name === "history") loadHistory();
    if (name === "stats") loadStats();
    if (name === "chats") loadChats();
    if (name === "settings") loadTg();
    syncSaveBar();
  }
  $(".tabs").addEventListener("click", e => { const b = e.target.closest("button[data-tab]"); if (b) tab(b.dataset.tab); });

  /* ================= CHATS ================= */
  let chatQ = "", chatT, chatLast = "";
  async function loadChats(more = false) {
    const qs = new URLSearchParams(); if (chatQ) qs.set("q", chatQ); if (more) qs.set("before", chatLast);
    let d; try { d = await api("/chats?" + qs); } catch (e) { if (e.message !== "auth") toast("Զրույցները չհաջողվեց բեռնել։", true); return; }
    const rows = d.chats.map(c => `<tr data-id="${esc(c.id)}"><td>${esc(fmtDate(c.updated_at))}<br><small>${esc(LANG_N[c.language] || "")}</small></td><td>${esc((c.first || "").slice(0, 140))}</td><td>${c.n}</td><td>${c.lead_id ? esc(c.lead_id) : ""}</td></tr>`).join("");
    const tb = $("#chatsTbl tbody"); if (more) tb.insertAdjacentHTML("beforeend", rows); else tb.innerHTML = rows;
    if (d.chats.length) chatLast = d.chats[d.chats.length - 1].updated_at;
    $("#chatsMore").hidden = !d.more; $("#chatsEmpty").hidden = !!tb.children.length;
  }
  $("#chatsMore").addEventListener("click", () => loadChats(true));
  $("#chatSearch").addEventListener("input", e => { clearTimeout(chatT); chatT = setTimeout(() => { chatQ = e.target.value.trim(); loadChats(); }, 300); });
  function closeChat() { $("#chatDetail").hidden = true; $("#chatsWrap").classList.remove("open"); $$("#chatsTbl tr").forEach(r => r.classList.remove("sel")); }
  $("#chatsTbl tbody").addEventListener("click", async e => {
    const tr = e.target.closest("tr[data-id]"); if (!tr) return;
    let d; try { d = await api("/chats/" + tr.dataset.id); } catch (err) { if (err.message !== "auth") toast("Զրույցը չհաջողվեց բացել։", true); return; }
    $$("#chatsTbl tr").forEach(r => r.classList.toggle("sel", r === tr));
    const box = $("#chatDetail"), c = d.chat;
    box.innerHTML = `<button class="btn ghost x" id="closeChat" aria-label="Փակել">✕</button><h3>Զրույց</h3><small class="muted">${esc(fmtDate(c.created_at))} · ${esc(c.page || "")}</small>
      ${c.lead_id ? `<p>Թողել է հայտ՝ <button class="link" id="chatLead" type="button">${esc(c.lead_id)}</button></p>` : ""}
      <div class="talk">${d.messages.map(m => `<div class="msg ${m.role === "visitor" ? "me" : ""}"><small>${m.role === "visitor" ? "Այցելու" : m.source === "ai" ? "AI ագենտ" : "Պատրաստի պատասխան"} · ${esc(fmtDate(m.created_at))}</small><p>${esc(m.body)}</p></div>`).join("")}</div>
      <button class="btn ghost" id="delChat" type="button">Ջնջել զրույցը</button>`;
    box.hidden = false; $("#chatsWrap").classList.add("open");
    $("#closeChat").onclick = closeChat;
    if (c.lead_id) $("#chatLead").onclick = () => { tab("leads"); openLead(c.lead_id); };
    $("#delChat").onclick = async () => {
      if (!confirm("Ջնջե՞լ այս զրույցը։ Հետ բերել հնարավոր չի լինի։")) return;
      try { await api("/chats/" + c.id, { method: "DELETE", body: {} }); closeChat(); toast("Ջնջված է։"); loadChats(); } catch (err) { toast("Չհաջողվեց ջնջել։", true); }
    };
  });

  /* ================= LEADS ================= */
  let leadFilter = "", leadQ = "", leadSel = null, searchT;
  const IND_N = { food: "Ռեստորաններ և սրճարաններ", beauty: "Գեղեցկության սրահներ", retail: "Խանութներ և վաճառք", medical: "Բժշկական կենտրոններ", realty: "Անշարժ գույք", hotel: "Հյուրանոցներ և տուրիզմ",
    edu: "Կրթություն", auto: "Ավտոսպասարկում", events: "Միջոցառումներ", personal: "Անհատ մասնագետներ", build: "Շինարարություն և ինտերիեր", other: "Այլ ոլորտներ" };
  function leadQS() {
    const qs = new URLSearchParams(); if (leadFilter) qs.set("status", leadFilter); if (leadQ) qs.set("q", leadQ);
    [["kind", "#fKind"], ["industry", "#fInd"], ["from", "#fFrom"], ["to", "#fTo"]].forEach(([k, sel]) => { const v = $(sel) && $(sel).value; if (v) qs.set(k, v); });
    return qs;
  }
  async function loadLeads() {
    const qs = leadQS(); $("#exportCsv").href = "/api/admin/leads/export?" + qs;
    let d; try { d = await api("/leads?" + qs); } catch (e) { if (e.message !== "auth") toast("Հայտերը չհաջողվեց բեռնել։", true); return; }
    const c = d.counts || {}, all = Object.values(c).reduce((a, b) => a + b, 0);
    $("#newCount").textContent = c.new || "";
    $("#statusChips").innerHTML = [["", "Բոլորը", all], ...Object.entries(STATUS).map(([k, v]) => [k, v, c[k] || 0])]
      .map(([k, v, n]) => `<button data-st="${k}" aria-pressed="${k === leadFilter}">${esc(v)} · ${n}</button>`).join("");
    const tb = $("#leadsTbl tbody");
    tb.innerHTML = d.leads.map(l => `<tr data-id="${esc(l.id)}" class="${l.id === leadSel ? "sel" : ""}"><td>${esc(fmtDate(l.created_at))}<br><small>${esc(l.id)}</small></td>
      <td>${esc(l.name)}${l.company ? `<br><small>${esc(l.company)}</small>` : ""}</td><td>${esc(KIND[l.kind] || l.kind)}${l.industry ? `<br><small>${esc(IND_N[l.industry] || l.industry)}</small>` : ""}</td>
      <td>${esc(l.email || "")}${l.phone ? `<br><small>${esc(l.phone)}</small>` : ""}</td><td><span class="st ${esc(l.status)}">${esc(STATUS[l.status] || l.status)}</span>${l.notes ? " 📝" : ""}</td></tr>`).join("");
    $("#leadsEmpty").hidden = d.leads.length > 0;
    const fi = $("#fInd"), keep = fi.value;
    fi.innerHTML = '<option value="">Բոլորը</option>' + (d.industries || []).map(r => `<option value="${esc(r.i)}">${esc(IND_N[r.i] || r.i)} · ${r.n}</option>`).join("");
    fi.value = keep;
  }
  ["#fKind", "#fInd", "#fFrom", "#fTo"].forEach(sel => $(sel).addEventListener("change", () => loadLeads()));
  $("#fReset").addEventListener("click", () => { ["#fKind", "#fInd", "#fFrom", "#fTo"].forEach(sel => { $(sel).value = ""; }); loadLeads(); });
  $("#statusChips").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; leadFilter = b.dataset.st; loadLeads(); });
  $("#leadSearch").addEventListener("input", e => { clearTimeout(searchT); searchT = setTimeout(() => { leadQ = e.target.value.trim(); loadLeads(); }, 300); });
  $("#leadsTbl tbody").addEventListener("click", e => { const tr = e.target.closest("tr[data-id]"); if (tr) openLead(tr.dataset.id); });

  async function openLead(id) {
    leadSel = id; $$("#leadsTbl tr").forEach(r => r.classList.toggle("sel", r.dataset.id === id));
    let d; try { d = await api("/leads/" + encodeURIComponent(id)); } catch (e) { return; }
    const l = d.lead, p = d.payload || {}, box = $("#leadDetail");
    const cfg = p.config ? Object.entries(p.config).filter(([, v]) => v !== null && v !== "" && v !== false && !(Array.isArray(v) && !v.length)) : [];
    box.innerHTML = `<button class="btn ghost x" id="closeLead">✕</button><h3>${esc(l.name)}</h3><small class="muted">${esc(l.id)} · ${esc(fmtDate(l.created_at))}</small>
      <dl><dt>Տեսակ</dt><dd>${esc(KIND[l.kind] || l.kind)}</dd>
      ${l.email ? `<dt>Email</dt><dd><a class="link" href="mailto:${esc(l.email)}?subject=${encodeURIComponent("VRM · " + l.id)}">${esc(l.email)}</a></dd>` : ""}
      ${l.phone ? `<dt>Հեռախոս</dt><dd><a class="link" href="tel:${esc(l.phone.replace(/\s/g, ""))}">${esc(l.phone)}</a></dd>` : ""}
      ${l.company ? `<dt>Ընկերություն</dt><dd>${esc(l.company)}</dd>` : ""}
      ${p.industry_label ? `<dt>Ոլորտ</dt><dd>${esc(p.industry_label)}</dd>` : ""}
      ${p.package ? `<dt>Փաթեթ</dt><dd>${esc(p.package)}</dd>` : ""}
      <dt>Լեզու</dt><dd>${esc(l.language || "")}</dd><dt>Էջ</dt><dd>${esc(l.page || "")}</dd>
      <dt>Email ծանուցում</dt><dd>${esc(l.mail_status || "")}</dd></dl>
      ${p.message ? `<b>Հաղորդագրություն</b><pre>${esc(p.message)}</pre>` : ""}
      ${cfg.length ? `<b>Կոնֆիգուրատոր</b><pre>${esc(cfg.map(([k, v]) => k + ": " + (Array.isArray(v) ? v.join(", ") : v)).join("\n"))}</pre>` : ""}
      ${p.summary ? `<details><summary class="muted">Ամփոփում կայքից</summary><pre>${esc(p.summary)}</pre></details>` : ""}
      <label class="muted" for="leadStatus">Կարգավիճակ</label>
      <select id="leadStatus">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}"${k === l.status ? " selected" : ""}>${esc(v)}</option>`).join("")}</select>
      <label class="muted" for="leadNotes" style="display:block;margin-top:12px">Նշումներ</label>
      <textarea id="leadNotes" rows="4" maxlength="5000">${esc(l.notes || "")}</textarea>
      <div class="row"><button class="btn primary" id="saveLead">Պահպանել</button>${l.updated_at ? `<small class="muted">Թարմացված՝ ${esc(fmtDate(l.updated_at))}</small>` : ""}</div>`;
    box.hidden = false; $(".leads-wrap").classList.add("open");
    $("#closeLead").onclick = () => { box.hidden = true; leadSel = null; $(".leads-wrap").classList.remove("open"); $$("#leadsTbl tr").forEach(r => r.classList.remove("sel")); };
    $("#saveLead").onclick = async () => {
      try { await api("/leads/" + encodeURIComponent(id), { method: "PATCH", body: { status: $("#leadStatus").value, notes: $("#leadNotes").value } }); toast("Պահպանված է։"); loadLeads(); openLead(id); }
      catch (e) { if (e.message !== "auth") toast("Չհաջողվեց պահպանել։", true); }
    };
  }
  setInterval(() => { if (!$("#app").hidden && !$("#pane-leads").hidden) loadLeads(); }, 60000);

  /* ================= CONTENT (texts + prices) ================= */
  let BASE = null, CUR = null, SHA = null, DRAFT = null, contentLoading = null;
  const blank = () => ({ version: 0, i18n: { hy: {}, en: {}, ru: {} }, ct: { hy: {}, en: {}, ru: {} }, calc: {}, pricing: {}, contact: {} });
  const clone = v => JSON.parse(JSON.stringify(v));

  function probe() {   /* the real site in a hidden frame gives the built-in texts and prices (VRM_BASE) */
    return new Promise((ok, no) => {
      const f = $("#probe"); let n = 0;
      f.src = "/?vrm-probe=1&t=" + Date.now();
      const iv = setInterval(() => {
        try { const w = f.contentWindow; if (w && w.VRM_BASE) { clearInterval(iv); ok(clone(w.VRM_BASE)); f.src = "about:blank"; return; } } catch (e) { /* not ready */ }
        if (++n > 150) { clearInterval(iv); no(new Error("probe")); }
      }, 200);
    });
  }
  function loadContent(force) {
    if (contentLoading && !force) return contentLoading;
    contentLoading = (async () => {
      try {
        const [b, c] = await Promise.all([BASE && !force ? BASE : probe(), api("/content")]);
        BASE = b; CUR = Object.assign(blank(), c.overrides || {}); SHA = c.sha; DRAFT = clone(CUR);
        BASE.pricing = BASE.pricing || {}; BASE.contact = BASE.contact || {}; CUR.pricing = CUR.pricing || {}; CUR.contact = CUR.contact || {}; DRAFT = clone(CUR);
        buildGroups(); renderPrices(); renderContacts(); syncSaveBar();
      } catch (e) { if (e.message !== "auth") { $("#fieldList").innerHTML = `<p class="err">Տեքստերը չհաջողվեց բեռնել (${esc(e.message)})։ Թարմացրեք էջը։</p>`; } contentLoading = null; }
    })();
    return contentLoading;
  }

  /* flatten one language: string leaves and string arrays become editable fields */
  function flatten(obj, pre = "", out = {}) {
    if (typeof obj === "string") { out[pre] = obj; return out; }
    if (Array.isArray(obj)) {
      if (obj.every(x => typeof x === "string")) { out[pre] = obj; return out; }
      obj.forEach((v, i) => flatten(v, pre ? pre + "." + i : String(i), out)); return out;
    }
    if (obj && typeof obj === "object") Object.entries(obj).forEach(([k, v]) => flatten(v, pre ? pre + "." + k : k, out));
    return out;
  }
  const GROUP_NAMES = {
    hero: "Գլխավոր էջ · Hero", h7: "Գլխավոր էջ · բաժիններ", svc: "Ծառայություններ", sp: "Ծառայության էջ", price: "Փաթեթներ",
    work: "Աշխատանքներ", proj: "Նախագծերի էջեր", proc: "Գործընթաց", why: "Ինչու VRM", faq: "Հաճախ տրվող հարցեր", cta: "Վերջնական կոչ (CTA)",
    comm: "Համայնք / կապ", cfg: "Կոնֆիգուրատոր", form: "Ձևեր", dlg: "Արագ հաղորդագրություն", foot: "Footer", nav: "Մենյու", meta: "SEO (որոնողական համակարգեր)",
    fo: "72ժ անվճար մակետ / ոլորտներ", vp: "Գներ · տեքստեր", v3: "Լրացուցիչ տեքստեր (hero, WhatsApp, գործընթաց)", legal: "Իրավական էջեր", cookie: "Cookie պատուհան", a11y: "Հասանելիություն", ct: "Գների հաշվիչ · տեքստեր"
  };
  let FIELDS = [], curGroup = "hero";
  function buildGroups() {
    const per = {}; LANGS.forEach(l => { per[l] = flatten(BASE.i18n[l] || {}); per["ct-" + l] = flatten(BASE.ct[l] || {}); });
    const keys = new Set([...Object.keys(per.hy), ...Object.keys(per.en), ...Object.keys(per.ru)]);
    FIELDS = [...keys].map(k => ({ root: "i18n", path: k, group: k.split(".")[0], base: Object.fromEntries(LANGS.map(l => [l, per[l][k]])) }));
    const ck = new Set([...Object.keys(per["ct-hy"]), ...Object.keys(per["ct-en"])]);
    FIELDS = FIELDS.concat([...ck].map(k => ({ root: "ct", path: k, group: "ct", base: Object.fromEntries(LANGS.map(l => [l, per["ct-" + l][k]])) })));
    const groups = [...new Set(FIELDS.map(f => f.group))].sort((a, b) => (GROUP_NAMES[a] ? 0 : 1) - (GROUP_NAMES[b] ? 0 : 1) || Object.keys(GROUP_NAMES).indexOf(a) - Object.keys(GROUP_NAMES).indexOf(b) || a.localeCompare(b));
    if (!groups.includes(curGroup)) curGroup = groups[0];
    $("#groupList").innerHTML = groups.map(g => { const n = FIELDS.filter(f => f.group === g && isOvr(DRAFT, f)).length;
      return `<li><button data-g="${esc(g)}" aria-current="${g === curGroup}">${esc(GROUP_NAMES[g] || g)}${n ? `<i>${n}</i>` : ""}</button></li>`; }).join("");
    renderFields();
  }
  const ovrVal = (o, f, l) => ((o[f.root] || {})[l] || {})[f.path];
  const isOvr = (o, f) => LANGS.some(l => ovrVal(o, f, l) !== undefined);
  const curVal = (f, l) => { const v = ovrVal(DRAFT, f, l); return v !== undefined ? v : f.base[l]; };
  const asText = v => Array.isArray(v) ? v.join("\n") : (v == null ? "" : v);

  function renderFields() {
    const q = $("#textSearch").value.trim().toLowerCase();
    const list = q ? FIELDS.filter(f => f.path.toLowerCase().includes(q) || LANGS.some(l => asText(curVal(f, l)).toLowerCase().includes(q))).slice(0, 200)
      : FIELDS.filter(f => f.group === curGroup);
    $$("#groupList button").forEach(b => b.setAttribute("aria-current", String(!q && b.dataset.g === curGroup)));
    $("#fieldList").innerHTML = list.length ? list.map(f => {
      const id = f.root + ":" + f.path, arr = LANGS.some(l => Array.isArray(f.base[l])), ovr = isOvr(DRAFT, f), dirty = fieldDirty(f);
      return `<div class="fld${ovr ? " ovr" : ""}${dirty ? " dirty" : ""}" data-id="${esc(id)}"><div class="fld-h"><span>${esc(f.path)}</span>${ovr ? '<span class="tag">փոփոխված</span>' : ""}${ovr ? '<button class="reset" type="button">Վերադարձնել սկզբնականը</button>' : ""}</div>
        <div class="langs">${LANGS.map(l => { const v = asText(curVal(f, l)), rows = Math.min(8, Math.max(arr ? 2 : 1, Math.ceil(v.length / 52), v.split("\n").length));
          return `<label>${LANG_N[l]}<textarea data-l="${l}" rows="${rows}" ${f.base[l] === undefined ? "disabled" : ""}>${esc(v)}</textarea></label>`; }).join("")}</div>
        ${arr ? '<p class="hint">Յուրաքանչյուր տող՝ առանձին տող/կետ։</p>' : ""}</div>`;
    }).join("") : `<p class="muted">Ոչինչ չի գտնվել։</p>`;
  }
  $("#groupList").addEventListener("click", e => { const b = e.target.closest("button[data-g]"); if (!b) return; curGroup = b.dataset.g; $("#textSearch").value = ""; renderFields(); window.scrollTo({ top: 0 }); });
  let tsT; $("#textSearch").addEventListener("input", () => { clearTimeout(tsT); tsT = setTimeout(renderFields, 250); });
  const fieldOf = el => { const id = el.closest(".fld").dataset.id, [root, ...p] = id.split(":"); return FIELDS.find(f => f.root === root && f.path === p.join(":")); };
  $("#fieldList").addEventListener("input", e => {
    const ta = e.target.closest("textarea[data-l]"); if (!ta) return;
    const f = fieldOf(ta), l = ta.dataset.l, base = f.base[l];
    const val = Array.isArray(base) ? ta.value.split("\n").map(s => s.trim()).filter(Boolean) : ta.value;
    const same = JSON.stringify(val) === JSON.stringify(base);
    DRAFT[f.root][l] = DRAFT[f.root][l] || {};
    if (same) delete DRAFT[f.root][l][f.path]; else DRAFT[f.root][l][f.path] = val;
    const box = ta.closest(".fld"); box.classList.toggle("dirty", fieldDirty(f)); box.classList.toggle("ovr", isOvr(DRAFT, f));
    syncSaveBar();
  });
  $("#fieldList").addEventListener("click", e => {
    if (!e.target.closest(".reset")) return;
    const f = fieldOf(e.target); LANGS.forEach(l => { if (DRAFT[f.root][l]) delete DRAFT[f.root][l][f.path]; });
    renderFields(); syncSaveBar();
  });
  const fieldDirty = f => LANGS.some(l => JSON.stringify(ovrVal(DRAFT, f, l)) !== JSON.stringify(ovrVal(CUR, f, l)));

  /* ---------------- prices (AMD, VRM_PRICING) ---------------- */
  const PRICE_LABELS = {
    "packages.launch.base": "Launch — սկսած", "packages.business.base": "Business — սկսած", "packages.ecom.base": "E-Commerce — սկսած",
    "packages.launch.langExtra": "Launch — ամեն լրացուցիչ լեզու", "packages.business.langExtra": "Business — ամեն լրացուցիչ լեզու", "packages.ecom.langExtra": "E-Commerce — ամեն լրացուցիչ լեզու",
    "packages.launch.pages": "Launch — ներառված էջեր", "packages.business.pages": "Business — ներառված էջեր", "packages.ecom.pages": "E-Commerce — ներառված էջեր",
    "page.std": "Լրացուցիչ ստանդարտ էջ", "page.complex": "Լրացուցիչ բարդ էջ", contentPerPageFrom: "Բովանդակություն մեկ էջի համար՝ սկսած", revision: "Լրացուցիչ ուղղումների փուլ", hourlyFrom: "Ժամային աշխատանք՝ սկսած",
    "range.upper": "Գնային միջակայքի վերին գործակից (×)", "range.round": "Կլորացում (դրամ)"
  };
  const PRICE_GROUPS_AMD = [
    ["Փաթեթներ", p => p.startsWith("packages.") && !/\.(days|revisions|supportDays)/.test(p)],
    ["Էջեր, բովանդակություն, ուղղումներ", p => /^(page\.|contentPerPageFrom|revision|hourlyFrom)/.test(p)],
    ["Դիզայնի մակարդակ", p => p.startsWith("design.")], ["Անիմացիա", p => p.startsWith("anim.")], ["Ֆունկցիաներ", p => p.startsWith("feat.")],
    ["Սպասարկում (ամսական)", p => p.startsWith("maint.")], ["Ծառայությունների գներ («սկսած»)", p => p.startsWith("services.")], ["Հաշվարկ", p => p.startsWith("range.")]
  ];
  const numLeaves = (o, pre = "", out = []) => { if (typeof o === "number") out.push(pre); else if (o && typeof o === "object" && !Array.isArray(o)) Object.entries(o).forEach(([k, v]) => numLeaves(v, pre ? pre + "." + k : k, out)); else if (Array.isArray(o)) o.forEach((v, i) => { if (v && typeof v === "object") numLeaves(v, pre + "." + i, out); }); return out; };
  const getP = (o, p) => p.split(".").reduce((a, k) => (a == null ? a : a[k]), o);
  function priceLabel(p) {
    if (PRICE_LABELS[p]) return PRICE_LABELS[p];
    const vp = ((BASE.i18n || {}).hy || {}).vp || {}, ks = p.split(".");
    const look = (...path) => path.reduce((a, k) => (a == null ? a : a[k]), vp);
    if (ks[0] === "services") { const item = getP(BASE.pricing, ks.slice(0, 3).join(".")) || {}; const name = look("svcNames", ks[1]) || ks[1]; return name + (item.k ? " · " + item.k : "") + " — սկսած"; }
    const lab = look(ks[0], ks[1]) || look(ks[0] + "N", ks[1]) || look("labels", ks[1]);
    return (typeof lab === "string" ? lab : ks[1] || p);
  }
  function renderPrices() {
    if (!BASE) return;
    const P = BASE.pricing || {}; if (!P.packages) { $("#priceList").innerHTML = '<p class="muted">Գները չհաջողվեց կարդալ կայքից։</p>'; return; }
    const all = numLeaves(P).filter(p => !/^(budget\.|packages\.\w+\.(days|revisions|supportDays))/.test(p));
    $("#priceList").innerHTML = PRICE_GROUPS_AMD.map(([title, test]) => {
      const rows = all.filter(test); if (!rows.length) return "";
      return `<div class="pgroup"><h3>${esc(title)}</h3>${rows.map(p => {
        const base = getP(P, p), ov = DRAFT.pricing[p], val = ov !== undefined ? ov : base, unit = /pages$/.test(p) ? "էջ" : p === "range.upper" ? "×" : "֏";
        return `<div class="prow${ov !== undefined ? " ovr" : ""}${JSON.stringify(ov) !== JSON.stringify(CUR.pricing[p]) ? " dirty" : ""}" data-p="${esc(p)}"><span>${esc(priceLabel(p))}</span>
          <input type="number" min="0" step="${p === "range.upper" ? "0.01" : "100"}" value="${esc(val)}" aria-label="${esc(priceLabel(p))}"><span class="def">${unit} · սկզբնական՝ ${esc(Number(base).toLocaleString("en-US"))}</span></div>`;
      }).join("")}</div>`;
    }).join("");
  }
  $("#priceList").addEventListener("input", e => {
    const row = e.target.closest(".prow"); if (!row) return;
    const p = row.dataset.p, base = getP(BASE.pricing, p), n = Number(e.target.value);
    if (e.target.value === "" || !isFinite(n) || n === base) delete DRAFT.pricing[p]; else DRAFT.pricing[p] = n;
    row.classList.toggle("ovr", DRAFT.pricing[p] !== undefined); row.classList.toggle("dirty", JSON.stringify(DRAFT.pricing[p]) !== JSON.stringify(CUR.pricing[p]));
    syncSaveBar();
  });

  /* ---------------- contacts ---------------- */
  const CONTACT_F = [["email", "Էլ. փոստ", "info@vrm.am"], ["phone", "Հեռախոս", "+374..."], ["whatsapp", "WhatsApp համար", "374..."], ["instagram", "Instagram հղում", "https://instagram.com/..."], ["instagramHandle", "Instagram անուն", "@..."], ["linkedin", "LinkedIn հղում", "https://linkedin.com/..."]];
  function renderContacts() {
    if (!BASE) return; const C = BASE.contact || {};
    $("#contactList").innerHTML = `<div class="pgroup"><h3>Կոնտակտներ</h3>${CONTACT_F.map(([k, lab, ph]) => {
      const ov = DRAFT.contact[k], val = ov !== undefined ? ov : (C[k] || "");
      return `<div class="prow${ov !== undefined ? " ovr" : ""}${JSON.stringify(ov) !== JSON.stringify(CUR.contact[k]) ? " dirty" : ""}" data-k="${esc(k)}"><span>${esc(lab)}</span>
        <input type="text" value="${esc(val)}" placeholder="${esc(ph)}" maxlength="200" aria-label="${esc(lab)}"><span class="def">սկզբնական՝ ${esc(C[k] || "—")}</span></div>`;
    }).join("")}</div>`;
  }
  $("#contactList").addEventListener("input", e => {
    const row = e.target.closest(".prow"); if (!row) return;
    const k = row.dataset.k, base = (BASE.contact || {})[k] || "", v = e.target.value.trim();
    if (v === base) delete DRAFT.contact[k]; else DRAFT.contact[k] = v;
    row.classList.toggle("ovr", DRAFT.contact[k] !== undefined); row.classList.toggle("dirty", JSON.stringify(DRAFT.contact[k]) !== JSON.stringify(CUR.contact[k]));
    syncSaveBar();
  });

  /* ---------------- save / publish ---------------- */
  function dirtyCount() {
    if (!DRAFT) return 0; let n = 0;
    for (const root of ["i18n", "ct"]) for (const l of LANGS) { const a = DRAFT[root][l] || {}, b = CUR[root][l] || {};
      new Set([...Object.keys(a), ...Object.keys(b)]).forEach(k => { if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) n++; }); }
    for (const root of ["calc", "pricing", "contact"]) { const a = DRAFT[root] || {}, b = CUR[root] || {};
      new Set([...Object.keys(a), ...Object.keys(b)]).forEach(k => { if (a[k] !== b[k]) n++; }); }
    return n;
  }
  function syncSaveBar() {
    const n = dirtyCount(), show = n > 0 && ["texts", "prices", "contacts"].includes((location.hash || "#").slice(1));
    $("#saveBar").hidden = !show; $("#saveInfo").textContent = n + " փոփոխություն";
    $("#publish").disabled = !ME.github; $("#publish").title = ME.github ? "" : "GitHub-ը միացված չէ";
  }
  $("#discard").addEventListener("click", () => { if (!confirm("Չեղարկե՞լ բոլոր չպահպանված փոփոխությունները։")) return; DRAFT = clone(CUR); buildGroups(); renderPrices(); renderContacts(); syncSaveBar(); });
  $("#publish").addEventListener("click", async () => {
    const btn = $("#publish"); btn.disabled = true; btn.textContent = "Պահպանվում է…";
    try {
      const r = await api("/content", { method: "PUT", body: { overrides: DRAFT, sha: SHA, message: $("#saveMsg").value.trim() || "update texts/prices/contacts" } });
      CUR = Object.assign(blank(), r.overrides); DRAFT = clone(CUR); SHA = r.sha; $("#saveMsg").value = "";
      buildGroups(); renderPrices(); renderContacts(); syncSaveBar();
      toast(`Պահպանված է։ Կայքը կթարմանա մոտ 2 րոպեում։${r.commit && r.commit.url ? ` <a class="link" href="${esc(r.commit.url)}" target="_blank" rel="noopener">GitHub commit ↗</a>` : ""}`);
    } catch (e) {
      if (e.message === "conflict") toast("Այս ընթացքում փոփոխություններ են եղել։ Թարմացրեք էջը և կրկնեք։", true);
      else if (e.message !== "auth") toast("Չհաջողվեց պահպանել (" + esc(e.message) + ")։", true);
    } finally { btn.textContent = "Հրապարակել"; syncSaveBar(); }
  });
  window.addEventListener("beforeunload", e => { if (dirtyCount()) { e.preventDefault(); e.returnValue = ""; } });

  /* ================= HISTORY ================= */
  async function loadHistory() {
    const ol = $("#historyList"); ol.innerHTML = `<li class="muted">Բեռնվում է…</li>`;
    let d; try { d = await api("/history"); } catch (e) { ol.innerHTML = `<li class="err">Պատմությունը չհաջողվեց բեռնել։</li>`; return; }
    if (!d.github) { ol.innerHTML = `<li class="muted">GitHub-ը միացված չէ։</li>`; return; }
    if (!d.commits.length) { ol.innerHTML = `<li class="muted">Դեռ փոփոխություններ չկան։</li>`; return; }
    ol.innerHTML = d.commits.map((c, i) => `<li><time>${esc(fmtDate(c.date))}</time><span class="msg">${esc(c.message.split("\n")[0])}</span>
      <a class="link" href="${esc(c.url)}" target="_blank" rel="noopener">GitHub ↗</a>${i ? `<button class="btn ghost" data-restore="${esc(c.sha)}">Վերադարձնել</button>` : '<span class="muted">ընթացիկ</span>'}</li>`).join("");
  }
  $("#historyList").addEventListener("click", async e => {
    const b = e.target.closest("[data-restore]"); if (!b) return;
    if (!confirm("Վերադարձնե՞լ կայքի տեքստերն ու գները այս տարբերակին։ Սա կստեղծի նոր պահպանում, պատմությունը չի ջնջվի։")) return;
    b.disabled = true;
    try {
      const [old, cur] = await Promise.all([api("/content?ref=" + encodeURIComponent(b.dataset.restore)), api("/content")]);
      await api("/content", { method: "PUT", body: { overrides: Object.assign(blank(), old.overrides, { version: (cur.overrides || {}).version || 0 }), sha: cur.sha, message: "restore version " + b.dataset.restore.slice(0, 7) } });
      toast("Վերադարձված է։ Կայքը կթարմանա մոտ 2 րոպեում։"); contentLoading = null; BASE && loadContent(true); loadHistory();
    } catch (err) { if (err.message !== "auth") toast("Չհաջողվեց վերադարձնել (" + esc(err.message) + ")։", true); b.disabled = false; }
  });

  /* ================= SETTINGS ================= */
  $("#pwForm").addEventListener("submit", async e => {
    e.preventDefault(); const f = e.target, m = $("#pwMsg"); m.textContent = "";
    try { await api("/password", { method: "POST", body: { current: f.current.value, next: f.next.value } }); f.reset(); m.style.color = "var(--ok)"; m.textContent = "Գաղտնաբառը փոխված է։"; }
    catch (err) { m.style.color = ""; m.textContent = err.message === "weak" ? "Նոր գաղտնաբառը պետք է լինի առնվազն 10 նիշ։" : err.message === "wrong-current" ? "Ներկայիս գաղտնաբառը սխալ է։" : "Չհաջողվեց։"; }
  });

  /* ================= STATS ================= */
  let statDays = 30;
  const nf = n => Number(n || 0).toLocaleString("en-US");
  const DEVICE = { desktop: "Համակարգիչ", mobile: "Հեռախոս", tablet: "Պլանշետ", smartphone: "Հեռախոս" };
  function barChart(days, series, from) {   /* series: [{ key, map: {date: n}, cls }] */
    const dates = []; const d0 = new Date(from + "T00:00:00Z");
    for (let i = 0; i < days; i++) dates.push(new Date(d0.getTime() + i * 864e5).toISOString().slice(0, 10));
    const W = 600, H = 170, pad = 22, bw = (W - pad) / dates.length, max = Math.max(1, ...series.flatMap(s => dates.map(d => s.map[d] || 0)));
    const bars = series.map((s, si) => dates.map((d, i) => { const v = s.map[d] || 0, h = (H - 24) * v / max, w = Math.max(1, bw / series.length - 1.5);
      return v ? `<rect class="${s.cls}" x="${pad + i * bw + si * (bw / series.length)}" y="${H - 18 - h}" width="${w}" height="${h}" rx="1.5"><title>${d}: ${v}</title></rect>` : ""; }).join("")).join("");
    const step = Math.ceil(dates.length / 6), labels = dates.map((d, i) => i % step ? "" : `<text x="${pad + i * bw}" y="${H - 4}">${d.slice(5)}</text>`).join("");
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img"><line class="ax" x1="${pad}" y1="${H - 18}" x2="${W}" y2="${H - 18}"/><text x="0" y="10">${max}</text>${bars}${labels}</svg>`;
  }
  const hlist = (rows, label = x => x) => { if (!rows || !rows.length) return `<p class="muted">Տվյալներ դեռ չկան։</p>`; const m = Math.max(...rows.map(r => r.n));
    return `<ul class="hlist">${rows.map(r => `<li><span title="${esc(r.k)}">${esc(label(r.k) || "—")}</span><em>${nf(r.n)}</em><i style="width:${Math.max(3, 100 * r.n / m)}%"></i></li>`).join("")}</ul>`; };
  const delta = (a, b) => { if (!b) return a ? `<small class="up">նոր</small>` : ""; const p = Math.round(100 * (a - b) / b); return `<small class="${p >= 0 ? "up" : "down"}">${p >= 0 ? "+" : ""}${p}% նախորդ ժամանակահատվածի համեմատ</small>`; };
  const mins = s => { s = Math.round(s || 0); return `${Math.floor(s / 60)}ր ${s % 60}վ`; };
  async function loadStats() {
    const body = $("#statsBody"); body.innerHTML = `<p class="muted">Բեռնվում է…</p>`;
    let d; try { d = await api("/stats?days=" + statDays); } catch (e) { if (e.message !== "auth") body.innerHTML = `<p class="err">Չհաջողվեց բեռնել վիճակագրությունը։</p>`; return; }
    const L = d.leads, C = d.cf, G = d.ga, map = (arr, k, v) => Object.fromEntries((arr || []).map(x => [x[k], x[v]]));
    const visits = C.connected && !C.error ? C.visits : (G.connected && !G.error ? G.sessions : 0);
    let h = `<div class="kpis">
      <div class="kpi"><small>Հայտեր</small><b>${nf(L.total)}</b>${delta(L.total, L.prevTotal)}</div>
      ${C.connected && !C.error ? `<div class="kpi"><small>Այցելություններ (Cloudflare)</small><b>${nf(C.visits)}</b><small>${nf(C.views)} էջադիտում</small></div>` : ""}
      ${G.connected && !G.error ? `<div class="kpi"><small>Օգտատերեր (GA4)</small><b>${nf(G.users)}</b><small>${nf(G.sessions)} սեսիա · ${nf(G.views)} դիտում</small></div>` : ""}
      ${visits ? `<div class="kpi"><small>Հայտ / այցելություն</small><b>${(100 * L.total / visits).toFixed(1)}%</b><small>քանի այցելությունից է գալիս հայտ</small></div>` : ""}
      ${G.connected && !G.error ? `<div class="kpi"><small>Ներգրավվածություն (GA4)</small><b>${Math.round(100 * G.engagement)}%</b><small>միջին սեսիա՝ ${mins(G.avgDuration)}</small></div>` : ""}
    </div>
    <div class="sgrid"><div class="sbox" style="grid-column:1/-1"><h3>Հայտեր ըստ օրերի</h3>${barChart(d.days, [{ map: map(L.daily, "d", "n"), cls: "bar2" }], d.from)}</div>
      <div class="sbox"><h3>Հայտերի տեսակներ</h3>${hlist(L.byKind, k => KIND[k] || k)}</div>
      <div class="sbox"><h3>Կարգավիճակներ</h3>${hlist(L.byStatus, k => STATUS[k] || k)}</div></div>`;

    h += `<div class="src-h"><h3>Cloudflare Web Analytics</h3><span class="tag">բոլոր այցելուները, առանց cookie-ների</span></div>`;
    if (!C.connected) h += `<div class="note">Միացված չէ։ Անհրաժեշտ է <code>CF_API_TOKEN</code> (Account Analytics: Read)։</div>`;
    else if (C.error) h += `<div class="note">Սխալ՝ ${esc(C.error)}</div>`;
    else h += `<div class="sgrid"><div class="sbox" style="grid-column:1/-1"><h3>Այցելություններ և էջադիտումներ ըստ օրերի</h3>${barChart(d.days, [{ map: map(C.daily, "d", "visits"), cls: "bar2" }, { map: map(C.daily, "d", "views"), cls: "bar" }], d.from)}
      <div class="legend"><span><i style="background:var(--ac)"></i>Այցելություններ</span><span><i style="background:var(--ac2)"></i>Էջադիտումներ</span></div></div>
      <div class="sbox"><h3>Աղբյուրներ <small>· ուղիղ մուտք՝ ${nf(C.direct)}</small></h3>${hlist(C.sources)}</div><div class="sbox"><h3>Երկրներ</h3>${hlist(C.countries)}</div>
      <div class="sbox"><h3>Սարքեր</h3>${hlist(C.devices, k => DEVICE[k] || k)}</div><div class="sbox"><h3>Էջեր</h3>${hlist(C.pages)}</div></div>`;

    h += `<div class="src-h"><h3>Google Analytics 4</h3><span class="tag">միայն cookie-ներ ընդունած այցելուները</span></div>`;
    if (!G.connected) h += `<div class="note">Միացված չէ։ Անհրաժեշտ են <code>GA_SA_KEY</code> (service account) և <code>GA_PROPERTY_ID</code>։</div>`;
    else if (G.error) h += `<div class="note">Սխալ՝ ${esc(G.error)}</div>`;
    else h += `<div class="sgrid"><div class="sbox" style="grid-column:1/-1"><h3>Օգտատերեր և սեսիաներ ըստ օրերի</h3>${barChart(d.days, [{ map: map(G.daily, "d", "users"), cls: "bar2" }, { map: map(G.daily, "d", "sessions"), cls: "bar" }], d.from)}
      <div class="legend"><span><i style="background:var(--ac)"></i>Օգտատերեր</span><span><i style="background:var(--ac2)"></i>Սեսիաներ</span></div></div>
      <div class="sbox"><h3>Աղբյուր / միջոց</h3>${hlist(G.sources)}</div><div class="sbox"><h3>Երկրներ</h3>${hlist(G.countries)}</div><div class="sbox"><h3>Սարքեր</h3>${hlist(G.devices, k => DEVICE[k] || k)}</div></div>`;
    body.innerHTML = h;
  }
  $("#periodChips").addEventListener("click", e => { const b = e.target.closest("button[data-days]"); if (!b) return; statDays = +b.dataset.days; $$("#periodChips button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); loadStats(); });

  /* ---------------- Telegram ---------------- */
  async function loadTg() {
    const st = $("#tgStatus"); let d;
    try { d = await api("/telegram"); } catch (e) { st.textContent = "Չհաջողվեց ստուգել։"; return; }
    $("#tgConnect").hidden = !d.bot; $("#tgTest").hidden = !d.connected; $("#tgOff").hidden = !d.connected;
    if (!d.bot) st.innerHTML = "Բոտը կարգավորված չէ (<code>TG_BOT_TOKEN</code>)։";
    else if (d.connected) st.innerHTML = `Միացված է${d.chat ? "՝ <b>" + esc(d.chat) + "</b>" : ""}։ Նոր հայտերը գալիս են Telegram${d.username ? "՝ @" + esc(d.username) + " բոտից" : ""}։`;
    else st.innerHTML = `Բացեք Telegram-ում ${d.username ? `<a class="link" href="https://t.me/${esc(d.username)}" target="_blank" rel="noopener">@${esc(d.username)}</a>` : "ձեր բոտը"}, սեղմեք <b>Start</b>, հետո այստեղ՝ «Միացնել»։`;
  }
  $("#tgConnect").addEventListener("click", async () => {
    try { const d = await api("/telegram/connect", { method: "POST", body: {} }); toast("Telegram-ը միացված է" + (d.chat ? "՝ " + esc(d.chat) : "") + "։ Ստուգեք բոտի հաղորդագրությունը։"); loadTg(); }
    catch (e) { if (e.message !== "auth") toast(e.message === "no-message" ? "Բոտից հաղորդագրություն չգտնվեց։ Բացեք բոտը Telegram-ում, սեղմեք Start (կամ գրեք որևէ բան) և կրկնեք։" : "Չհաջողվեց միացնել։", true); }
  });
  $("#tgTest").addEventListener("click", async () => { try { await api("/telegram/test", { method: "POST", body: {} }); toast("Ուղարկված է։ Ստուգեք Telegram-ը։"); } catch (e) { if (e.message !== "auth") toast("Չհաջողվեց ուղարկել։", true); } });
  $("#tgOff").addEventListener("click", async () => { if (!confirm("Անջատե՞լ Telegram ծանուցումները։")) return; await api("/telegram/disconnect", { method: "POST", body: {} }).catch(() => {}); loadTg(); });

  /* boot */
  api("/me").then(start).catch(() => showLogin());
})();
