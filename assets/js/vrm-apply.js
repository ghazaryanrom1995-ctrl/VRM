/* VRM — applies window.VRM_OVERRIDES (edited in /admin) on top of the built-in texts, prices and contacts, then re-renders once.
   Loaded after every other site script (prices in AMD are applied earlier, in pricing-config.js).
   With ?vrm-probe in the URL it also exposes the untouched values for the admin panel (VRM_BASE). */
(() => {
  "use strict";
  const O = window.VRM_OVERRIDES; if (!O || typeof I18N === "undefined") return;
  const clone = v => { try { return JSON.parse(JSON.stringify(v)); } catch (e) { return null; } };
  const hasCfg = typeof CONFIG === "object" && CONFIG && CONFIG.contact;
  if (/[?&]vrm-probe\b/.test(location.search)) {
    window.VRM_BASE = {
      i18n: clone(I18N), ct: typeof CT === "object" ? clone(CT) : {}, calc: typeof CALC === "object" ? clone(CALC) : {},
      pricing: clone(window.VRM_PRICING_BASE || window.VRM_PRICING || {}), contact: hasCfg ? clone(CONFIG.contact) : {}
    };
  }
  const setPath = (obj, path, val) => {
    const ks = path.split("."); let o = obj;
    for (let i = 0; i < ks.length - 1; i++) { if (o == null || typeof o !== "object" || !(ks[i] in o)) return false; o = o[ks[i]]; }
    const last = ks[ks.length - 1]; if (o == null || typeof o !== "object" || !(last in o)) return false;   /* only existing keys can be overridden */
    const cur = o[last];
    if (typeof cur === "number") { const n = Number(val); if (!isFinite(n)) return false; o[last] = n; return true; }
    if (Array.isArray(cur)) { if (!Array.isArray(val)) return false; o[last] = val.map(String); return true; }
    if (typeof cur === "string") { o[last] = String(val); return true; }
    return false;
  };
  let n = 0;
  ["hy", "en", "ru"].forEach(l => {
    Object.entries((O.i18n || {})[l] || {}).forEach(([p, v]) => { if (I18N[l] && setPath(I18N[l], p, v)) n++; });
    if (typeof CT === "object") Object.entries((O.ct || {})[l] || {}).forEach(([p, v]) => { if (CT[l] && setPath(CT[l], p, v)) n++; });
  });
  if (typeof CALC === "object") Object.entries(O.calc || {}).forEach(([p, v]) => { if (setPath(CALC, p, v)) n++; });
  /* contacts: email, phone, WhatsApp, Instagram, LinkedIn */
  if (hasCfg) Object.entries(O.contact || {}).forEach(([k, v]) => { if (typeof v === "string" && k in CONFIG.contact) { CONFIG.contact[k] = v.trim(); n++; } });
  if (n && typeof setLang === "function") {
    try { setLang(lang, { write: false }); } catch (e) { console.warn("[VRM] overrides re-render failed", e); }
    try { if (typeof buildFooter === "function") buildFooter(); } catch (e) { /* ignore */ }
    try { if (typeof window.VRM_V3_REFRESH === "function") window.VRM_V3_REFRESH(); } catch (e) { /* ignore */ }
  }
})();
