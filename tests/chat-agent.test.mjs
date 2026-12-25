/* AI chat endpoint and the admin list, with a real SQLite database and a fake model API. Run: npm test */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import worker from "../worker.js";
import { systemPrompt, parseReply } from "../chat-agent.js";
import { makePassHash } from "../admin-api.js";

function d1() {
  const db = new DatabaseSync(":memory:"); db.exec(readFileSync(new URL("../schema.sql", import.meta.url), "utf8"));
  const wrap = (sql, a = []) => ({ bind: (...b) => wrap(sql, b), run: async () => db.prepare(sql).run(...a), first: async () => db.prepare(sql).get(...a) || null, all: async () => ({ results: db.prepare(sql).all(...a) }) });
  return { prepare: sql => wrap(sql), batch: async l => { for (const s of l) await s.run(); }, raw: db };
}
const CHAT = "11111111-2222-4333-8444-555555555555", ctx = { waitUntil() {} };
const send = (env, body, headers = {}) => worker.fetch(new Request("https://vrm.am/api/chat", { method: "POST", headers: { "content-type": "application/json", origin: "https://vrm.am", "cf-connecting-ip": "203.0.113.9", ...headers }, body: JSON.stringify({ chat: CHAT, language: "hy", page: "/", ...body }) }), env, ctx);
/* replaces the model API; returns the captured requests */
function fakeModel(t, reply) {
  const seen = [], real = globalThis.fetch;
  globalThis.fetch = async (url, init) => { seen.push({ url: String(url), body: JSON.parse(init.body), headers: new Headers(init.headers) }); const r = reply(seen.length); return new Response(JSON.stringify(r.body), { status: r.status || 200, headers: { "content-type": "application/json" } }); };
  t.after(() => { globalThis.fetch = real; });
  return seen;
}
const says = (text, stop_reason = "end_turn") => ({ body: { id: "msg_1", type: "message", role: "assistant", model: "claude-opus-5-6", stop_reason, content: [{ type: "thinking", thinking: "", signature: "x" }, { type: "text", text }], usage: { input_tokens: 1, output_tokens: 1 } } });

test("the agent answers, sees the earlier messages, and everything is saved", async t => {
  const seen = fakeModel(t, n => says(n === 1 ? "Բարև։ Ի՞նչ կվաճառեք։\n[[free]] [[nope]]" : "Հասկացա։")), env = { DB: d1(), ANTHROPIC_API_KEY: "k" };
  const a = await (await send(env, { text: "խանութ եմ ուզում" })).json();
  assert.deepEqual(a, { ok: true, reply: "Բարև։ Ի՞նչ կվաճառեք։", buttons: ["free"] });
  await send(env, { text: "հագուստ" });
  assert.match(seen[0].url, /api\.anthropic\.com\/v1\/messages/); assert.equal(seen[0].body.model, "claude-opus-5-6");
  assert.deepEqual(seen[1].body.messages, [{ role: "user", content: "խանութ եմ ուզում" }, { role: "assistant", content: "Բարև։ Ի՞նչ կվաճառեք։" }, { role: "user", content: "հագուստ" }]);
  assert.deepEqual(env.DB.raw.prepare("SELECT role, source FROM chat_messages ORDER BY id").all().map(r => r.role + ":" + r.source), ["visitor:null", "assistant:ai", "visitor:null", "assistant:ai"]);
});
test("no key, API error, refusal or daily limit: prepared answer, still saved", async t => {
  const seen = fakeModel(t, n => (n === 1 ? { status: 400, body: { type: "error", error: { type: "invalid_request_error", message: "no" } } } : says("x", "refusal")));
  for (const [extra, calls] of [[{}, 0], [{ ANTHROPIC_API_KEY: "k" }, 1], [{ ANTHROPIC_API_KEY: "k" }, 2], [{ ANTHROPIC_API_KEY: "k", CHAT_DAILY_MAX: "0" }, 2]]) {
    const env = { DB: d1(), ...extra }, j = await (await send(env, { text: "Ինչքա՞ն արժե կայքը" })).json();
    assert.deepEqual(j, { ok: true, topic: "price", language: "hy" }); assert.equal(seen.length, calls);
    const m = env.DB.raw.prepare("SELECT source, body FROM chat_messages WHERE role = 'assistant'").get(); assert.equal(m.source, "script"); assert.match(m.body, /Launch/);
  }
});
test("no paid answer when the database is down", async t => {
  const seen = fakeModel(t, () => says("x")), env = { DB: { prepare() { throw new Error("down"); } }, ANTHROPIC_API_KEY: "k" };
  assert.equal((await (await send(env, { text: "գին" })).json()).topic, "price"); assert.equal(seen.length, 0);
});
test("limits per visitor, bad input and foreign sites are refused", async t => {
  fakeModel(t, () => says("ok")); const env = { DB: d1() };
  for (let i = 0; i < 30; i++) assert.equal((await send(env, { text: "hi" })).status, 200);
  assert.equal((await send(env, { text: "hi" })).status, 429);
  assert.equal((await send(env, { text: "hi" }, { "cf-connecting-ip": "203.0.113.10" })).status, 200);
  assert.equal((await send(env, { text: "" })).status, 422); assert.equal((await send(env, { chat: "1", text: "hi" })).status, 422);
  assert.equal((await send(env, { text: "hi" }, { origin: "https://evil.example" })).status, 403);
});
test("the agent's facts follow the promotion and hold no unfilled values", () => {
  const on = systemPrompt(Date.parse("2026-12-28T12:00:00+04:00")), off = systemPrompt(Date.parse("2027-02-02T12:00:00+04:00"));
  assert.match(on, /34,900 AMD \(regular price 49,900 AMD\)/); assert.doesNotMatch(off, /34,900 AMD \(regular/); assert.match(off, /no active discount/);
  for (const s of [on, off]) assert.doesNotMatch(s, /\{\w+\}|undefined|NaN/);
  assert.equal(on, systemPrompt(Date.parse("2026-12-29T12:00:00+04:00")));      /* stable text, so it can be cached */
});
test("reply clean-up", () => assert.deepEqual(parseReply("**A** b\n\n\n\nc [[form]][[form]]\n[[wa]]"), { reply: "A b\n\nc", buttons: ["form", "wa"] }));

test("admin: conversations are listed, opened, linked to the lead and deleted, only when signed in", async () => {
  const env = { DB: d1(), ADMIN_SESSION_KEY: "s", ADMIN_PASS_HASH: await makePassHash("password-123", 1000) }, wait = [];
  await send(env, { text: "Ինչքա՞ն արժե կայքը" });
  await worker.fetch(new Request("https://vrm.am/api/lead", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "chat", name: "A", phone: "+37443886616", message: "m", consent: true, chat_id: CHAT }) }), env, { waitUntil: p => wait.push(p) });
  await Promise.all(wait);
  let cookie = ""; const call = async (path, method = "GET", body) => { const r = await worker.fetch(new Request("https://vrm.am/api/admin" + path, { method, headers: { cookie, "x-vrm-admin": "1", "content-type": "application/json" }, body: body && JSON.stringify(body) }), env, ctx); if (r.headers.get("set-cookie")) cookie = r.headers.get("set-cookie").split(";")[0]; return [r.status, await r.json()]; };
  assert.equal((await call("/chats"))[0], 401);
  assert.equal((await call("/login", "POST", { password: "password-123" }))[0], 200);
  const [, l] = await call("/chats?q=" + encodeURIComponent("արժե")); assert.equal(l.chats.length, 1); assert.equal(l.chats[0].n, 1); assert.match(l.chats[0].lead_id, /^VRM-/);
  assert.equal((await call("/chats?q=zzz"))[1].chats.length, 0);
  assert.equal((await call("/chats/" + CHAT))[1].messages.length, 2);
  assert.equal((await call("/chats/" + CHAT, "DELETE", {}))[0], 200); assert.equal((await call("/chats/" + CHAT))[0], 404);
});
