/* =====================================================================
   VRM — Dark / Light theme switcher
   - dark is the default; a manual choice is saved in localStorage ("vrm-theme")
   - first paint is handled by the inline script in <head> (no flash)
   - switching never reloads, never touches scroll, forms, language or routes
   - cross-fade via the View Transitions API where supported (~400 ms),
     otherwise a short colour transition on colour properties only
   - prefers-reduced-motion: instant switch
   ===================================================================== */
(function () {
  "use strict";
  var KEY = "vrm-theme", root = document.documentElement;
  var LABELS = {
    hy: { group: "Թեմա", dark: "Մուգ թեմա", light: "Բաց թեմա" },
    en: { group: "Theme", dark: "Dark theme", light: "Light theme" },
    ru: { group: "Тема", dark: "Тёмная тема", light: "Светлая тема" }
  };
  var META = { dark: "#000000", light: "#EFEEE9" };
  var mqR = window.matchMedia("(prefers-reduced-motion: reduce)");

  function current() { return root.getAttribute("data-theme") === "light" ? "light" : "dark"; }
  function save(t) { try { localStorage.setItem(KEY, t); } catch (e) { /* storage unavailable: theme still works for this visit */ } }

  function paint(t) {
    root.setAttribute("data-theme", t);
    root.style.colorScheme = t;
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", META[t]);
    sync();
  }
  function sync() {
    var t = current(), L = LABELS[(root.lang || "hy").slice(0, 2)] || LABELS.en;
    document.querySelectorAll("[data-thm-group]").forEach(function (g) { g.setAttribute("aria-label", L.group); });
    document.querySelectorAll("[data-theme-set]").forEach(function (b) {
      var k = b.getAttribute("data-theme-set"), on = k === t;
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.setAttribute("aria-label", L[k]); b.title = L[k];
      b.tabIndex = on ? -1 : 0;           /* only the action you can take is a tab stop */
    });
  }
  function setTheme(t, focusNext) {
    if (t === current()) return;
    save(t);
    var done = function () { if (focusNext) { var nb = document.querySelector('[data-theme-set]:not([data-theme-set="' + t + '"])'); nb && nb.focus({ preventScroll: true }); } };
    if (mqR.matches) { paint(t); done(); return; }
    if (document.startViewTransition) {
      root.classList.add("thm-vt");
      var vt = document.startViewTransition(function () { paint(t); });
      vt.finished.then(function () { root.classList.remove("thm-vt"); done(); }, function () { root.classList.remove("thm-vt"); });
    } else {
      root.classList.add("thm-swap"); paint(t);
      setTimeout(function () { root.classList.remove("thm-swap"); done(); }, 460);
    }
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-theme-set]"); if (!b) return;
    setTheme(b.getAttribute("data-theme-set"), e.detail === 0);
  });
  document.addEventListener("keydown", function (e) {
    var b = e.target.closest && e.target.closest("[data-theme-set]"); if (!b) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); setTheme("dark", true); }
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); setTheme("light", true); }
  });
  /* another tab changed the theme */
  window.addEventListener("storage", function (e) { if (e.key === KEY && (e.newValue === "light" || e.newValue === "dark")) paint(e.newValue); });
  /* keep labels in the active language (the site updates <html lang> when switching HY/EN/RU) */
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["lang"] });
  sync();
})();
