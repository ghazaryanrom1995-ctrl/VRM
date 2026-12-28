/* Worker: page URLs and the lead endpoint, with fake bindings (no network, no real database or e-mail). Run: node --test tests/ */
import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker.js";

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

test("page URLs serve index.html", async () => {
  for (const p of ["/services", "/pricing/", "/free", "/service/web", "/project/kora", "/privacy", "/terms"]) {
    const e = env(); const r = await get(e, p);
    assert.equal(r.status, 200, p); assert.equal(await r.text(), "<html>index</html>"); assert.deepEqual(e.calls.assets, ["/"]);
  }
});
test("HEAD on a page URL has no body", async () => { const r = await get(env(), "/work", "HEAD"); assert.equal(r.status, 200); assert.equal(await r.text(), ""); });
test("unknown paths and files are passed through unchanged", async () => {
  const e = env();
  assert.equal((await get(e, "/nope")).status, 404);
  assert.equal((await get(e, "/service/web/extra")).status, 404);
  assert.equal((await get(e, "/assets/css/v3.css")).status, 200);
  assert.deepEqual(e.calls.assets, ["/nope", "/service/web/extra", "/assets/css/v3.css"]);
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
test("chat message: phone or e-mail, the visitor's questions reach the e-mail", async () => {
  const e = env(); const r = await post(e, { kind: "chat", name: "A", phone: "+374 43 886616", message: "Hi", chat_questions: ["how much?"], summary: "Questions asked in the chat:\n- how much?", consent: true }); assert.equal(r.status, 200);
  assert.match(e.calls.mail[0].subject, /Chat message/); assert.match(e.calls.mail[0].text, /how much\?/);
  assert.equal((await post(env(), { kind: "chat", name: "A", consent: true })).status, 422);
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
