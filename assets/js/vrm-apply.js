/* VRM — applies window.VRM_OVERRIDES (edited in /admin) on top of the built-in texts and prices, then re-renders once.
   Loaded after every other site script. With ?vrm-probe in the URL it also exposes the untouched values for the admin panel. */
(() => {
  "use strict";
  const O = window.VRM_OVERRIDES; if (!O || typeof I18N === "undefined") return;
  const clone = v => JSON.parse(JSON.stringify(v));
  if (/[?&]vrm-probe\b/.test(location.search)) window.VRM_BASE = { i18n: clone(I18N), ct: clone(CT), calc: clone(CALC) };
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
    Object.entries((O.ct || {})[l] || {}).forEach(([p, v]) => { if (CT[l] && setPath(CT[l], p, v)) n++; });
  });
  Object.entries(O.calc || {}).forEach(([p, v]) => { if (setPath(CALC, p, v)) n++; });
  if (n && typeof setLang === "function") { try { setLang(lang, { write: false }); } catch (e) { console.warn("[VRM] overrides re-render failed", e); } }
})();
