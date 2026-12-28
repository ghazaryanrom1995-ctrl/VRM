/* Privacy Policy text (assets/js/privacy.js). Run: node --test tests/*.test.mjs */
import test from "node:test";
import assert from "node:assert/strict";
import "../assets/js/privacy.js";

const P = globalThis.VRM_PRIVACY, contact = { email: "info@vrm.am", phone: "+37443886616" };
const ids = h => [...h.matchAll(/<section id="pp-([a-z]+)"/g)].map(m => m[1]);
const shape = v => Array.isArray(v) ? v.map(shape) : v && typeof v === "object" ? (v.if ? { if: v.if, v: shape(v.v) } : { head: v.head.length, rows: v.rows.map(shape) }) : 0;

test("the three languages have the same structure", () => {
  const s = l => P.TEXT[l].secs.map(x => x.if ? { if: x.if, id: x.v[0], v: shape(x.v) } : { id: x[0], v: shape(x) });
  assert.deepEqual(s("en"), s("hy")); assert.deepEqual(s("ru"), s("hy"));
});
test("chat and Turnstile are mentioned only when the site uses them", () => {
  for (const l of ["hy", "en", "ru"]) {
    const off = P.html(l, contact, {}), on = P.html(l, contact, { chat: true, turnstile: true });
    assert.ok(!/Anthropic|vrm-chat|Turnstile/.test(off)); assert.ok(!ids(off).includes("chat"));
    assert.ok(/Anthropic/.test(on) && /vrm-chat/.test(on) && /Turnstile/.test(on)); assert.ok(ids(on).includes("chat"));
  }
});
test("no markup is left unrendered; contacts are links", () => {
  for (const l of ["hy", "en", "ru"]) {
    const h = P.html(l, contact, { chat: true, turnstile: true });
    assert.ok(!/\*\*|\]\(|\{[a-zA-Z]+\}|undefined|\[object/.test(h));
    assert.ok(h.includes('href="mailto:info@vrm.am"') && h.includes("+374 43 886 616"));
  }
});
test("empty operator fields are marked and keep the page a draft", () => {
  const save = JSON.stringify(P.OPERATOR), set = v => Object.assign(P.OPERATOR, { name: { hy: v, en: v, ru: v }, taxId: v, address: { hy: v, en: v, ru: v } });
  set(""); assert.equal(P.complete("hy"), false); assert.equal((P.html("hy", contact, {}).match(/<mark>/g) || []).length, 3);
  set("X<Y"); assert.equal(P.complete("ru"), true); const h = P.html("ru", contact, {}); assert.ok(!h.includes("<mark>") && h.includes("X&lt;Y"));
  Object.assign(P.OPERATOR, JSON.parse(save));
});
