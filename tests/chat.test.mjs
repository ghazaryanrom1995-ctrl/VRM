/* Chat assistant: matching and answers (assets/js/chat*.js). Run: node --test tests/ */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = f => readFileSync(new URL("../assets/js/" + f, import.meta.url), "utf8");
const window = { VRM_CHAT_CONTACT: { email: "info@vrm.am", phoneText: "+374 43 88 66 16" } };
["pricing-config.js", "pricing-i18n.js", "chat-i18n.js", "chat.js"].forEach(f => vm.runInNewContext(read(f), { window }));
window.VRM_PRICING.fmt = { money: n => n.toLocaleString("en-US") + " AMD" };
const { VRM_CHAT: B, VRM_CHAT_I18N: D, VRM_PRICING: P } = window;
const DURING = Date.parse("2026-12-28T12:00:00+04:00"), AFTER = Date.parse("2027-02-01T00:00:00+04:00");

test("questions are matched in Armenian, Armenian in Latin letters, Russian and English", () => {
  for (const [q, id, lang] of [
    ["Բարև", "hello", "hy"], ["barev dzez", "hello", "hy"], ["Բարև, ինչքա՞ն արժե կայքը", "price", "hy"], ["inchqan arji kayqy, gine asa", "price", "hy"], ["Ինչքա՞ն արժե առցանց խանութը", "ecom", "hy"],
    ["xanuti kayq em uzum", "ecom", "hy"], ["քանի՞ օրում է պատրաստ լինում", "time", "hy"], ["qani orum klini", "time", "hy"], ["զեղչ ունե՞ք", "promo", "hy"], ["Անվճար մակետը ի՞նչ է", "free", "hy"],
    ["կայք եմ ուզում", "start", "hy"], ["ձեր հեռախոսահամարը", "contact", "hy"], ["կարո՞ղ եմ մաս մաս վճարել", "payment", "hy"], ["դոմենը ներառվա՞ծ է", "domain", "hy"], ["հարսանիքի հրավիրատոմս", "invite", "hy"],
    ["ուզում եմ մարդու հետ խոսել", "human", "hy"], ["շնորհակալություն", "thanks", "hy"],
    ["Сколько стоит сайт?", "price", "ru"], ["сколько дней займет", "time", "ru"], ["нужен интернет-магазин", "ecom", "ru"], ["есть скидки?", "promo", "ru"], ["вы делаете редизайн", "redesign", "ru"], ["телефон поддержки", "care", "ru"],
    ["How much is a website?", "price", "en"], ["how long does it take", "time", "en"], ["Do you build online stores", "ecom", "en"], ["hi", "hello", "en"], ["can I talk to a human", "human", "en"], ["can it accept payments", "feat", "en"]
  ]) { const r = B.understand(q, "hy"); assert.equal(r.id + "/" + r.lang, id + "/" + lang, q); }
});
test("an unrelated question is not guessed", () => {
  for (const q of ["ինչ եղանակ է վաղը", "какая погода", "what is the capital of France", "???", "asdf"]) assert.equal(B.understand(q, "hy").id, "unknown", q);
});
test("prices come from the pricing config, with and without the promotion", () => {
  const on = B.answer("price", "en", DURING), off = B.answer("price", "en", AFTER);
  for (const k of P.order) {
    assert.ok(on.includes(`${P.fmt.money(P.pkgPrice(k, DURING))} (regular price ${P.fmt.money(P.packages[k].base)})`), k);
    assert.ok(off.includes(P.fmt.money(P.packages[k].base)), k);
  }
  assert.match(on, /30% off/); assert.doesNotMatch(off, /% off|regular price/);
  assert.match(B.answer("promo", "en", AFTER), /no active discount/);
});
test("every topic has an answer in all languages and no unfilled placeholder", () => {
  const ids = Object.keys(D.hy.k);
  for (const l of ["hy", "en", "ru"]) {
    assert.deepEqual(Object.keys(D[l].k), ids); assert.deepEqual(Object.keys(D[l].a), Object.keys(D.hy.a));
    for (const id of [...ids, "unknown"]) for (const at of [DURING, AFTER]) assert.doesNotMatch(B.answer(id, l, at), /[{}]|undefined|NaN/, l + " " + id);
    for (const a of Object.values(B.ACT).flat()) assert.ok(D[l].act[a[0]], a[0]);
    for (const c of B.CHIPS) assert.ok(D[l].chips[c]);
  }
});
test("contact field accepts a phone or an e-mail", () => {
  assert.equal(B.parseContact("+374 43 88-66-16").phone, "+374 43 88-66-16"); assert.equal(B.parseContact(" a@b.am ").email, "a@b.am");
  for (const v of ["", "123", "abc", "a@b", "call me 43886616"]) assert.equal(B.parseContact(v), null, v);
});
