/* (objects from the vm context are spread into plain ones before deepEqual) */
/* Pricing rules (assets/js/pricing-config.js). Run: node --test tests/ */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const SRC = readFileSync(new URL("../assets/js/pricing-config.js", import.meta.url), "utf8");
function load(overrides) {
  const window = { VRM_OVERRIDES: overrides ? { pricing: overrides } : undefined };
  vm.runInNewContext(SRC, { window });
  return window;
}

const DURING = Date.parse("2027-01-31T23:59:00+04:00"), AFTER = Date.parse("2027-02-01T00:00:00+04:00");

test("Launch package starts at 49,900 AMD and costs exactly that with defaults", () => {
  const { VRM_PRICING: P } = load();
  assert.equal(P.packages.launch.base, 49900);
  const r = P.calc({ pkg: "launch", pages: 1, langs: ["hy"], design: "std", anim: "basic", feat: [] }, AFTER);
  assert.equal(r.lo, 49900);
  assert.equal(r.hi, 60000);            /* +20 %, rounded to 1,000 */
});

test("extra pages: standard vs complex, a page is never both", () => {
  const { VRM_PRICING: P } = load();
  const r = P.calc({ pkg: "business", pages: 8, complex: 5, langs: ["hy"] });   /* 3 extra pages, complex capped at 3 */
  assert.equal(r.extra, 3); assert.equal(r.complex, 3); assert.equal(r.std, 0);
  assert.equal(r.pagesCost, 3 * P.page.complex);
});

test("first language is included, each further one is charged", () => {
  const { VRM_PRICING: P } = load();
  const r = P.calc({ pkg: "business", langs: ["hy", "en", "ru"] });
  assert.equal(r.la, 2 * P.packages.business.langExtra);
});

test("covered features are not charged twice; promo codes need a shop", () => {
  const { VRM_PRICING: P } = load();
  const r = P.calc({ pkg: "business", feat: ["dash", "auth", "admin", "cms", "promo"] });
  assert.deepEqual([...r.charged].sort(), ["admin", "dash"]);
  assert.deepEqual([...r.blocked], ["promo"]);
  assert.equal(r.f, P.feat.dash + P.feat.admin);
  assert.equal(P.calc({ pkg: "ecom", feat: ["promo"] }).f, P.feat.promo);
});

test("maintenance is monthly and never added to the one-time price", () => {
  const { VRM_PRICING: P } = load();
  const a = P.calc({ pkg: "launch" }), b = P.calc({ pkg: "launch", maint: "premium" });
  assert.equal(a.lo, b.lo); assert.equal(b.monthly, P.maint.premium);
});

test("custom project never gets a number", () => {
  const { VRM_PRICING: P } = load();
  assert.deepEqual({ ...P.calc({ pkg: "custom" }) }, { custom: true });
  assert.deepEqual({ ...P.calc({ pkg: "nope" }) }, { custom: true });
});

test("admin price overrides: valid numbers on existing keys only", () => {
  const w = load({ "packages.launch.base": 59900, "feat.calc": "30000", "feat.newthing": 1, "page.std": -5, "range.upper": "x", "packages.__proto__.x": 1 });
  assert.equal(w.VRM_PRICING.packages.launch.base, 59900);
  assert.equal(w.VRM_PRICING.feat.calc, 30000);
  assert.equal(w.VRM_PRICING.feat.newthing, undefined);
  assert.equal(w.VRM_PRICING.page.std, w.VRM_PRICING_BASE.page.std);
  assert.equal(w.VRM_PRICING.range.upper, 1.2);
  assert.equal(w.VRM_PRICING_BASE.packages.launch.base, 49900);   /* built-in values kept for the admin panel */
  assert.equal({}.x, undefined);
});

test("promotion: crossed-out price is the regular one, only the package base is discounted", () => {
  const { VRM_PRICING: P } = load();
  assert.deepEqual(P.order.map(k => P.pkgPrice(k, DURING)).join(), "34900,97900,174900");
  assert.deepEqual(P.order.map(k => P.pkgPrice(k, AFTER)).join(), "49900,139900,249900");
  const sel = { pkg: "business", pages: 7, langs: ["hy", "en"], design: "prem", feat: ["cms"] };
  const a = P.calc(sel, DURING), b = P.calc(sel, AFTER);
  assert.equal(b.lo - a.lo, 42000); assert.equal(a.promoOff, 42000); assert.equal(b.promoOff, 0);
  assert.equal(a.pagesCost + a.la + a.d + a.f, b.pagesCost + b.la + b.d + b.f);
});

test("promotion: starts and ends on the Yerevan dates, can be switched off", () => {
  const { VRM_PRICING: P } = load(), start = Date.parse(P.promo.starts + "T00:00:00+04:00");
  assert.equal(P.promoOn(start - 1), false); assert.equal(P.promoOn(start), true);
  assert.equal(P.promoOn(DURING), true); assert.equal(P.promoOn(AFTER), false);
  P.promo.on = false; assert.equal(P.promoOn(DURING), false); assert.equal(P.pkgPrice("launch", DURING), 49900);
});

test("promotion: discount is never smaller than advertised and follows admin price edits", () => {
  for (const base of [49900, 59900, 77700, 139900, 249900]) for (const pct of [10, 15, 20, 25, 30]) {
    const { VRM_PRICING: P } = load({ "packages.launch.base": base }); P.promo.pct = pct;
    assert.ok(P.pkgPrice("launch", DURING) <= base * (100 - pct) / 100, base + " -" + pct + "%");
  }
});
