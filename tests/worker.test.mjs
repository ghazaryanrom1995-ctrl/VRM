/* Worker: page URLs and the lead endpoint, with fake bindings (no network, no real database or e-mail). Run: node --test tests/ */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import worker from "../worker.js";
import { SEO_META } from "../seo-meta.js";

function env(extra = {}) {
  const calls = { assets: [], sql: [], mail: [] };
  return {
    calls,
    ASSETS: { fetch: async r => { const u = new URL(r.url); calls.assets.push(u.pathname); return new Response(u.pathname === "/" ? "<html>index</html>" : "file", { status: /\.|^\/$/.test(u.pathname) ? 200 : 404, headers: { "content-type": "text/html" } }); } },
    DB: { prepare: sql => ({ bind: (...a) => ({ run: async () => { calls.sql.push([sql.trim().split(/\s+/)[0], a]); return {}; }, first: async () => ({ n: 0 }) }) }) },
    LEAD_MAIL: { send: async m => { calls.mail.push(m); } },
    LEAD_TO: "owner@example.com", LEAD_FROM: "leads@notify.vrm.am",
    ...extra
  };
}
const ctx = { waitUntil() {} };
const get = (e, path, method = "GET") => worker.fetch(new Request("https://vrm.am" + path, { method }), e, ctx);
const post = (e, body, headers = {}) => worker.fetch(new Request("https://vrm.am/api/lead", {
  method: "POST", headers: { "content-type": "application/json", "cf-connecting-ip": "203.0.113.9", origin: "https://vrm.am", ...headers },
  body: typeof body === "string" ? body : JSON.stringify(body) }), e, ctx);

test("page URLs serve index.html with their own head", async () => {
  const index = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const page = async p => { const e = env(); e.ASSETS.fetch = async r => { e.calls.assets.push(new URL(r.url).pathname); return new Response(index, { headers: { "content-type": "text/html", etag: "x" } }); }; const r = await get(e, p); return { e, r, t: await r.text() }; };
  for (const p of ["/", "/services", "/pricing/", "/free", "/service/web", "/project/kora", "/privacy", "/terms"]) {
    const { e, r, t } = await page(p), path = p.replace(/(.)\/$/, "$1");
    assert.equal(r.status, 200, p); assert.deepEqual(e.calls.assets, ["/"]); assert.equal(r.headers.get("etag"), null);
    assert.ok(t.includes(`<link rel="canonical" href="https://vrm.am${path}">`), p);
    assert.equal(r.headers.get("x-content-type-options"), "nosniff"); assert.match(r.headers.get("content-security-policy"), /frame-ancestors 'self'/);
  }
  const { t } = await page("/services?lang=en");
  for (const x of ['<html lang="en"', "<title>Services — VRM</title>", '<link rel="canonical" href="https://vrm.am/services?lang=en">', '<link rel="alternate" hreflang="ru" href="https://vrm.am/services?lang=ru">',
    '<link rel="alternate" hreflang="x-default" href="https://vrm.am/services">', '<meta property="og:title" content="Services — VRM">', '<meta property="og:locale" content="en_US">']) assert.ok(t.includes(x), x);
});
test("every page of the sitemap has a title and description in 3 languages", () => {
  const map = readFileSync(new URL("../sitemap.xml", import.meta.url), "utf8");
  const paths = new Set([...map.matchAll(/<loc>https:\/\/vrm\.am([^<?]*)/g)].map(m => m[1]));
  assert.deepEqual([...paths].sort(), Object.keys(SEO_META).sort());
  for (const [p, m] of Object.entries(SEO_META)) for (const l of ["hy", "en", "ru"]) assert.ok(m[l] && m[l][0] && m[l][1], p + " " + l);
});
test("HEAD on a page URL has no body", async () => { const r = await get(env(), "/work", "HEAD"); assert.equal(r.status, 200); assert.equal(await r.text(), ""); });
test("unknown pages get the 404 page, files are passed through unchanged", async () => {
  for (const p of ["/nope", "/service/web/extra", "/project/zzz", "/service/zzz"]) {
    const e = env(); e.ASSETS.fetch = async r => new URL(r.url).pathname === "/404" ? new Response("not found page") : new Response(null, { status: 404 });
    const r = await get(e, p); assert.equal(r.status, 404, p); assert.equal(await r.text(), "not found page");
  }
  const e = env(); assert.equal((await get(e, "/assets/css/v3.css")).status, 200); assert.deepEqual(e.calls.assets, ["/assets/css/v3.css"]);
});

const valid = { kind: "configurator", name: "Test", email: "test@example.com", consent: true, language: "hy" };
test("valid lead is saved and e-mailed", async () => {
  const e = env(); const r = await post(e, valid); const j = await r.json();
  assert.equal(r.status, 200); assert.equal(j.ok, true); assert.match(j.id, /\S/);
  assert.equal(e.calls.sql.filter(s => s[0] === "INSERT").length, 1); assert.equal(e.calls.mail.length, 1);
  assert.equal(e.calls.mail[0].replyTo, "test@example.com");
});
test("free mockup request may come with a phone only", async () => {
  const r = await post(env(), { kind: "free_design_preview", name: "A", phone: "+37443886616", consent: true }); assert.equal(r.status, 200);
});
test("invalid leads are rejected", async () => {
  for (const b of [{ ...valid, consent: false }, { ...valid, name: "" }, { ...valid, kind: "other" }, { ...valid, email: "bad" },
    { kind: "contact", name: "A", phone: "123", consent: true }, { kind: "configurator", name: "A", consent: true }, { kind: "configurator", name: "A", phone: "12", consent: true }]) {
    const e = env(); const r = await post(e, b); assert.equal(r.status, 422, JSON.stringify(b)); assert.equal(e.calls.sql.length, 0);
  }
});
test("honeypot: fake success, nothing saved or sent", async () => {
  const e = env(); const r = await post(e, { ...valid, website_hp: "x" }); assert.equal(r.status, 200); assert.equal(e.calls.sql.length + e.calls.mail.length, 0);
});
test("wrong method, type, size and JSON", async () => {
  assert.equal((await get(env(), "/api/lead")).status, 405);
  assert.equal((await post(env(), valid, { "content-type": "text/plain" })).status, 415);
  assert.equal((await post(env(), JSON.stringify({ ...valid, x: "a".repeat(40000) }))).status, 413);
  assert.equal((await post(env(), "{nope")).status, 400);
});
test("rate limit: 6th lead from the same address within 10 minutes is refused", async () => {
  const e = env(); e.DB.prepare = sql => ({ bind: () => ({ run: async () => ({}), first: async () => ({ n: 5 }) }) });
  assert.equal((await post(e, valid)).status, 429);
});
test("nothing works → 500 so the form can show an error", async () => {
  const e = env({ DB: undefined, LEAD_MAIL: { send: async () => { throw new Error("down"); } } });
  assert.equal((await post(e, valid)).status, 500);
});
test("project request may come with a phone only", async () => {
  const e = env(); const r = await post(e, { kind: "configurator", name: "A", phone: "+374 43 886616", consent: true }); assert.equal(r.status, 200);
  assert.equal(e.calls.mail.length, 1); assert.equal(e.calls.mail[0].replyTo, undefined);
});
test("Telegram gets only the name, reference and project type", async () => {
  const real = globalThis.fetch; let sent = "";
  globalThis.fetch = async (u, o) => { assert.match(String(u), /^https:\/\/api\.telegram\.org\//); sent = JSON.parse(o.body).text; return new Response('{"ok":true}'); };
  try {
    const e = env({ TG_BOT_TOKEN: "t", TG_CHAT_ID: "1" });
    const r = await post(e, { ...valid, name: "Anna", phone: "+37499123456", company: "SecretCo", message: "private text", industry_label: "Clinic", config: { type: "landing", budget: "b1" } });
    assert.equal(r.status, 200); assert.ok(sent.includes("Anna") && sent.includes("Լենդինգ") && sent.includes((await r.json()).id));
    for (const x of ["test@example.com", "99123456", "SecretCo", "private text", "Clinic", "b1"]) assert.ok(!sent.includes(x), x);
    assert.ok(e.calls.mail[0].text.includes("private text"));
    const lost = await post(env({ TG_BOT_TOKEN: "t", TG_CHAT_ID: "1", DB: undefined, LEAD_MAIL: undefined }), valid);
    assert.equal(lost.status, 500);   /* neither saved nor e-mailed: the visitor must see an error */
  } finally { globalThis.fetch = real; }
});
