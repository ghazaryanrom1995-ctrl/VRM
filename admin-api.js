/* =====================================================================
   VRM — admin API (used by /admin). All routes live under /api/admin/*.
   Auth: password → signed session cookie (HttpOnly, Secure, SameSite=Strict, 12 h).
   Content edits are committed to GitHub (assets/js/vrm-overrides.js) → Cloudflare rebuilds the site.

   Secrets: ADMIN_PASS_HASH (pbkdf2$iter$saltHex$hashHex), ADMIN_SESSION_KEY, GITHUB_TOKEN (fine-grained, Contents: read/write on the repo)
   Vars:    GITHUB_REPO ("owner/repo"), GITHUB_BRANCH ("main")
   D1:      leads (+ status, notes, updated_at), admin_kv, admin_logins
   ===================================================================== */

import { tgChatId, tgSend } from "./worker.js";
import { adminStats } from "./admin-stats.js";

const COOKIE = "vrm_admin";
const SESSION_S = 12 * 60 * 60;
const LOGIN_WINDOW_S = 15 * 60, LOGIN_MAX = 8;
const OVERRIDES_PATH = "assets/js/vrm-overrides.js";
const STATUSES = ["new", "in_progress", "done", "spam"];
const enc = new TextEncoder();

const json = (status, data, extra = {}) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex", ...extra }
});
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
const unhex = h => new Uint8Array((h.match(/../g) || []).map(x => parseInt(x, 16)));
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

function timingSafeEq(a, b) {
  if (a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
async function pbkdf2(password, saltHex, iter) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: unhex(saltHex), iterations: iter }, key, 256));
}
export async function makePassHash(password, iter = 10000) {
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  return `pbkdf2$${iter}$${salt}$${await pbkdf2(password, salt, iter)}`;
}
async function checkPass(password, stored) {
  const [alg, iter, salt, h] = String(stored || "").split("$");
  if (alg !== "pbkdf2" || !iter || !salt || !h) return false;
  return timingSafeEq(await pbkdf2(password, salt, Number(iter)), h);
}
async function hmac(keyStr, data) {
  const key = await crypto.subtle.importKey("raw", enc.encode(keyStr), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64u(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}
async function ipHash(env, req) {
  const ip = req.headers.get("cf-connecting-ip") || "";
  return ip ? hex(await crypto.subtle.digest("SHA-256", enc.encode((env.IP_SALT || "vrm") + ip))).slice(0, 32) : "";
}

/* ---------------- sessions ---------------- */
async function currentPassHash(env) {
  try { const r = await env.DB.prepare("SELECT v FROM admin_kv WHERE k = 'pass_hash'").first(); if (r && r.v) return r.v; } catch (e) { /* table may not exist yet */ }
  return env.ADMIN_PASS_HASH || "";
}
async function passVersion(env) {   /* sessions are bound to the password: changing it signs everyone out */
  return (await currentPassHash(env)).slice(-12);
}
async function newSession(env) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_S, pv = await passVersion(env);
  const payload = `${exp}.${pv}`;
  return `${payload}.${await hmac(env.ADMIN_SESSION_KEY, payload)}`;
}
async function validSession(env, req) {
  if (!env.ADMIN_SESSION_KEY) return false;
  const m = (req.headers.get("cookie") || "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  if (!m) return false;
  const [exp, pv, sig] = decodeURIComponent(m[1]).split(".");
  if (!exp || !pv || !sig || Number(exp) < Date.now() / 1000) return false;
  if (!timingSafeEq(sig, await hmac(env.ADMIN_SESSION_KEY, `${exp}.${pv}`))) return false;
  return pv === await passVersion(env);
}
const setCookie = (v, maxAge) => `${COOKIE}=${encodeURIComponent(v)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;

/* ---------------- GitHub (content history) ---------------- */
function gh(env, path, init = {}) {
  return fetch(`https://api.github.com/repos/${env.GITHUB_REPO}${path}`, {
    ...init,
    headers: { "authorization": `Bearer ${env.GITHUB_TOKEN}`, "accept": "application/vnd.github+json", "user-agent": "vrm-admin", "x-github-api-version": "2022-11-28", ...(init.headers || {}) }
  });
}
const b64decode = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, "")), c => c.charCodeAt(0)));
const b64encode = s => { const b = enc.encode(s); let out = ""; for (let i = 0; i < b.length; i += 0x8000) out += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(out); };
function parseOverrides(text) {
  const i = text.indexOf("{"), j = text.lastIndexOf("}");
  try { return JSON.parse(text.slice(i, j + 1)); } catch (e) { return null; }
}
const EMPTY = () => ({ version: 0, i18n: { hy: {}, en: {}, ru: {} }, ct: { hy: {}, en: {}, ru: {} }, calc: {}, pricing: {}, contact: {} });
const CONTACT_KEYS = ["email", "phone", "whatsapp", "instagram", "instagramHandle", "linkedin"];
function sanitizeOverrides(o) {
  const out = EMPTY(); if (!o || typeof o !== "object") return out;
  const okPath = p => typeof p === "string" && /^[A-Za-z0-9_$-]+(\.[A-Za-z0-9_$-]+){0,8}$/.test(p) && p.length <= 160;
  const okVal = v => (typeof v === "string" && v.length <= 4000) || (Array.isArray(v) && v.length <= 40 && v.every(x => typeof x === "string" && x.length <= 2000));
  for (const root of ["i18n", "ct"]) for (const l of ["hy", "en", "ru"]) {
    const src = (o[root] || {})[l] || {};
    for (const [p, v] of Object.entries(src)) if (okPath(p) && okVal(v)) out[root][l][p] = v;
  }
  for (const [p, v] of Object.entries(o.calc || {})) if (okPath(p) && typeof v === "number" && isFinite(v) && v >= 0 && v <= 10000000) out.calc[p] = v;
  for (const [p, v] of Object.entries(o.pricing || {})) if (okPath(p) && typeof v === "number" && isFinite(v) && v >= 0 && v <= 100000000) out.pricing[p] = v;
  for (const k of CONTACT_KEYS) {
    const v = (o.contact || {})[k]; if (typeof v !== "string" || v.length > 200) continue;
    const t = v.trim();
    if (k === "email" && t && !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(t)) continue;
    if ((k === "instagram" || k === "linkedin") && t && !/^https:\/\/[^\s<>"]+$/.test(t)) continue;
    if ((k === "phone" || k === "whatsapp") && t && !/^\+?[\d\s().-]{6,24}$/.test(t)) continue;
    out.contact[k] = t;
  }
  return out;
}
const renderOverridesFile = o => `/* VRM — content overrides edited in /admin. This file is written by the admin panel (one Git commit per save).
   i18n: { lang: { "dotted.path": value } } overrides I18N · ct: same for calculator labels (CT) · calc: { "dotted.path": number } overrides CALC
   pricing: { "dotted.path": number } overrides VRM_PRICING (AMD) · contact: { email, phone, whatsapp, instagram, instagramHandle, linkedin } */
window.VRM_OVERRIDES = ${JSON.stringify(o)};
`;

async function readContent(env, ref) {
  if (env.GITHUB_TOKEN && env.GITHUB_REPO) {
    const r = await gh(env, `/contents/${OVERRIDES_PATH}?ref=${encodeURIComponent(ref || env.GITHUB_BRANCH || "main")}`);
    if (r.ok) { const j = await r.json(); return { overrides: parseOverrides(b64decode(j.content)) || EMPTY(), sha: j.sha, github: true }; }
    if (r.status !== 404) return { error: `github ${r.status}`, github: true };
  }
  if (ref) return { error: "no-github", github: false };
  const a = await env.ASSETS.fetch(new Request("https://assets.local/" + OVERRIDES_PATH));
  return { overrides: a.ok ? parseOverrides(await a.text()) || EMPTY() : EMPTY(), sha: null, github: false };
}

/* ---------------- router ---------------- */
export async function handleAdmin(req, env, url) {
  const path = url.pathname.replace(/^\/api\/admin/, "") || "/";
  const method = req.method;
  if (!env.DB) return json(500, { ok: false, error: "db" });

  /* mutating requests must be same-origin JSON with the admin header (CSRF guard on top of SameSite=Strict) */
  if (method !== "GET") {
    if (req.headers.get("x-vrm-admin") !== "1" || !(req.headers.get("content-type") || "").includes("application/json")) return json(400, { ok: false, error: "bad-request" });
    const origin = req.headers.get("origin");
    if (origin && new URL(origin).host !== url.host) return json(403, { ok: false, error: "origin" });
  }

  if (path === "/login" && method === "POST") {
    const ih = await ipHash(env, req), since = Math.floor(Date.now() / 1000) - LOGIN_WINDOW_S;
    try {
      const row = await env.DB.prepare("SELECT COUNT(*) AS n FROM admin_logins WHERE ip_hash = ?1 AND ts > ?2 AND ok = 0").bind(ih, since).first();
      if (row && row.n >= LOGIN_MAX) return json(429, { ok: false, error: "rate" });
    } catch (e) { /* ignore */ }
    let body = {}; try { body = await req.json(); } catch (e) { /* ignore */ }
    const stored = await currentPassHash(env);
    const ok = !!stored && !!env.ADMIN_SESSION_KEY && typeof body.password === "string" && body.password.length <= 200 && await checkPass(body.password, stored);
    try { await env.DB.prepare("INSERT INTO admin_logins (ip_hash, ts, ok) VALUES (?1, ?2, ?3)").bind(ih, Math.floor(Date.now() / 1000), ok ? 1 : 0).run(); } catch (e) { /* ignore */ }
    if (!ok) return json(401, { ok: false, error: "auth" });
    return json(200, { ok: true }, { "set-cookie": setCookie(await newSession(env), SESSION_S) });
  }
  if (path === "/logout" && method === "POST") return json(200, { ok: true }, { "set-cookie": setCookie("", 0) });

  if (!(await validSession(env, req))) return json(401, { ok: false, error: "auth" });

  if (path === "/me" && method === "GET") return json(200, { ok: true, github: !!(env.GITHUB_TOKEN && env.GITHUB_REPO), repo: env.GITHUB_REPO || "" });

  if (path === "/password" && method === "POST") {
    const b = await req.json().catch(() => ({}));
    if (!(await checkPass(String(b.current || ""), await currentPassHash(env)))) return json(403, { ok: false, error: "wrong-current" });
    const next = String(b.next || "");
    if (next.length < 10 || next.length > 200) return json(422, { ok: false, error: "weak" });
    await env.DB.prepare("INSERT INTO admin_kv (k, v) VALUES ('pass_hash', ?1) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(await makePassHash(next)).run();
    return json(200, { ok: true }, { "set-cookie": setCookie(await newSession(env), SESSION_S) });
  }

  /* ---- statistics ---- */
  if (path === "/stats" && method === "GET") return json(200, { ok: true, ...(await adminStats(env, url)) });

  /* ---- Telegram notifications ---- */
  if (path === "/telegram" && method === "GET") {
    if (!env.TG_BOT_TOKEN) return json(200, { ok: true, bot: false });
    let name = ""; try { const r = await env.DB.prepare("SELECT v FROM admin_kv WHERE k = 'tg_chat_name'").first(); name = r ? r.v : ""; } catch (e) { /* ignore */ }
    let bot = ""; try { const j = await (await fetch(`https://api.telegram.org/bot${env.TG_BOT_TOKEN}/getMe`)).json(); bot = j.ok ? j.result.username : ""; } catch (e) { /* ignore */ }
    return json(200, { ok: true, bot: true, username: bot, connected: !!(await tgChatId(env)), chat: name });
  }
  if (path === "/telegram/connect" && method === "POST") {
    if (!env.TG_BOT_TOKEN) return json(409, { ok: false, error: "no-bot" });
    /* the owner presses Start (or writes anything) in the bot first; we take the most recent private chat */
    const j = await (await fetch(`https://api.telegram.org/bot${env.TG_BOT_TOKEN}/getUpdates?limit=50&allowed_updates=%5B%22message%22%5D`)).json().catch(() => ({}));
    const msgs = (j.result || []).map(u => u.message).filter(m => m && m.chat && m.chat.type === "private");
    const last = msgs[msgs.length - 1];
    if (!last) return json(404, { ok: false, error: "no-message" });
    const name = [last.chat.first_name, last.chat.last_name].filter(Boolean).join(" ") + (last.chat.username ? " (@" + last.chat.username + ")" : "");
    await env.DB.prepare("INSERT INTO admin_kv (k, v) VALUES ('tg_chat_id', ?1) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(String(last.chat.id)).run();
    await env.DB.prepare("INSERT INTO admin_kv (k, v) VALUES ('tg_chat_name', ?1) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(name.slice(0, 120)).run();
    try { await tgSend(env, last.chat.id, "✅ <b>VRM</b>\nԱյս չատը միացված է։ Կայքի նոր հայտերը կգան այստեղ։"); } catch (e) { return json(502, { ok: false, error: "send" }); }
    return json(200, { ok: true, chat: name });
  }
  if (path === "/telegram/test" && method === "POST") {
    const chat = await tgChatId(env); if (!env.TG_BOT_TOKEN || !chat) return json(409, { ok: false, error: "not-connected" });
    try { await tgSend(env, chat, "🔔 <b>VRM</b>\nՓորձնական ծանուցում ադմինկայից։"); return json(200, { ok: true }); }
    catch (e) { return json(502, { ok: false, error: "send" }); }
  }
  if (path === "/telegram/disconnect" && method === "POST") {
    await env.DB.prepare("DELETE FROM admin_kv WHERE k IN ('tg_chat_id','tg_chat_name')").run();
    return json(200, { ok: true });
  }

  /* ---- site chat conversations ---- */
  if (path === "/chats" && method === "GET") {
    const text = (url.searchParams.get("q") || "").trim().slice(0, 100), before = url.searchParams.get("before") || "";
    const where = [], args = [], arg = v => { args.push(v); return "?" + args.length; };
    if (text) where.push(`EXISTS (SELECT 1 FROM chat_messages m WHERE m.chat_id = c.id AND instr(m.body, ${arg(text)}) > 0)`);
    if (/^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/.test(before)) where.push(`c.updated_at < ${arg(before)}`);
    const r = await env.DB.prepare(`SELECT c.id, c.created_at, c.updated_at, c.language, c.lead_id, (SELECT COUNT(*) FROM chat_messages m WHERE m.chat_id = c.id AND m.role = 'visitor') AS n,
      (SELECT m.body FROM chat_messages m WHERE m.chat_id = c.id AND m.role = 'visitor' ORDER BY m.id LIMIT 1) AS first
      FROM chats c ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY c.updated_at DESC LIMIT 100`).bind(...args).all();
    return json(200, { ok: true, chats: r.results, more: r.results.length === 100 });
  }
  const chatPath = path.match(/^\/chats\/([0-9a-f-]{36})$/);
  if (chatPath && method === "GET") {
    const chat = await env.DB.prepare("SELECT id, created_at, updated_at, language, page, lead_id FROM chats WHERE id = ?1").bind(chatPath[1]).first();
    if (!chat) return json(404, { ok: false, error: "not-found" });
    const m = await env.DB.prepare("SELECT created_at, role, source, body FROM chat_messages WHERE chat_id = ?1 ORDER BY id").bind(chat.id).all();
    return json(200, { ok: true, chat, messages: m.results });
  }
  if (chatPath && method === "DELETE") {
    await env.DB.batch([env.DB.prepare("DELETE FROM chat_messages WHERE chat_id = ?1").bind(chatPath[1]), env.DB.prepare("DELETE FROM chats WHERE id = ?1").bind(chatPath[1])]);
    return json(200, { ok: true });
  }

  /* ---- leads ---- */
  if ((path === "/leads" || path === "/leads/export") && method === "GET") {
    const st = url.searchParams.get("status") || "", q = (url.searchParams.get("q") || "").trim().slice(0, 100);
    const kind = url.searchParams.get("kind") || "", ind = (url.searchParams.get("industry") || "").slice(0, 40);
    const from = url.searchParams.get("from") || "", to = url.searchParams.get("to") || "";
    const where = [], args = [], arg = v => { args.push(v); return "?" + args.length; };
    if (STATUSES.includes(st)) where.push(`status = ${arg(st)}`);
    if (["configurator", "contact", "free_design_preview", "chat"].includes(kind)) where.push(`kind = ${arg(kind)}`);
    if (/^[a-z_]{2,40}$/.test(ind)) where.push(`json_extract(payload, '$.industry') = ${arg(ind)}`);
    if (/^\d{4}-\d{2}-\d{2}$/.test(from)) where.push(`created_at >= ${arg(from)}`);
    if (/^\d{4}-\d{2}-\d{2}$/.test(to)) where.push(`created_at < ${arg(to + "T23:59:59.999Z")}`);
    if (q) { const a = arg(`%${q}%`); where.push(`(name LIKE ${a} OR email LIKE ${a} OR phone LIKE ${a} OR company LIKE ${a} OR id LIKE ${a})`); }
    const W = where.length ? "WHERE " + where.join(" AND ") : "";
    if (path === "/leads/export") {
      const rows = (await env.DB.prepare(`SELECT id, created_at, kind, status, name, email, phone, company, language, page, notes, json_extract(payload, '$.industry') AS industry,
        json_extract(payload, '$.package') AS package, json_extract(payload, '$.est_min_amd') AS est_min_amd, json_extract(payload, '$.est_max_amd') AS est_max_amd, json_extract(payload, '$.message') AS message
        FROM leads ${W} ORDER BY created_at DESC LIMIT 5000`).bind(...args).all()).results;
      const cols = ["id", "created_at", "kind", "status", "name", "email", "phone", "company", "industry", "package", "est_min_amd", "est_max_amd", "language", "page", "message", "notes"];
      const cell = v => { let s = v == null ? "" : String(v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n\r;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };   /* CSV-injection safe */
      const csv = "\ufeff" + [cols.join(","), ...rows.map(r => cols.map(c => cell(r[c])).join(","))].join("\r\n");
      return new Response(csv, { status: 200, headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="vrm-leads-${new Date().toISOString().slice(0, 10)}.csv"`, "cache-control": "no-store", "x-robots-tag": "noindex" } });
    }
    const rows = (await env.DB.prepare(`SELECT id, created_at, kind, name, email, phone, company, language, status, notes, mail_status, json_extract(payload, '$.industry') AS industry FROM leads ${W} ORDER BY created_at DESC LIMIT 300`).bind(...args).all()).results;
    const counts = Object.fromEntries((await env.DB.prepare("SELECT status, COUNT(*) AS n FROM leads GROUP BY status").all()).results.map(r => [r.status, r.n]));
    const industries = (await env.DB.prepare("SELECT json_extract(payload, '$.industry') AS i, COUNT(*) AS n FROM leads WHERE json_extract(payload, '$.industry') IS NOT NULL GROUP BY i ORDER BY n DESC").all()).results;
    return json(200, { ok: true, leads: rows, counts, industries });
  }
  let m = path.match(/^\/leads\/(VRM-[A-Z0-9]{4,12})$/);
  if (m && method === "GET") {
    const r = await env.DB.prepare("SELECT * FROM leads WHERE id = ?1").bind(m[1]).first();
    if (!r) return json(404, { ok: false, error: "not-found" });
    let payload = {}; try { payload = JSON.parse(r.payload); } catch (e) { /* ignore */ }
    delete r.payload; delete r.ip_hash;
    return json(200, { ok: true, lead: r, payload });
  }
  if (m && method === "PATCH") {
    const b = await req.json().catch(() => ({}));
    const sets = [], args = [];
    if (b.status !== undefined) { if (!STATUSES.includes(b.status)) return json(422, { ok: false, error: "status" }); sets.push(`status = ?${args.length + 1}`); args.push(b.status); }
    if (b.notes !== undefined) { sets.push(`notes = ?${args.length + 1}`); args.push(String(b.notes).slice(0, 5000)); }
    if (!sets.length) return json(422, { ok: false, error: "empty" });
    sets.push(`updated_at = ?${args.length + 1}`); args.push(new Date().toISOString());
    args.push(m[1]);
    const res = await env.DB.prepare(`UPDATE leads SET ${sets.join(", ")} WHERE id = ?${args.length}`).bind(...args).run();
    return res.meta && res.meta.changes ? json(200, { ok: true }) : json(404, { ok: false, error: "not-found" });
  }

  /* ---- content (texts, packages, prices) ---- */
  if (path === "/content" && method === "GET") {
    const c = await readContent(env, url.searchParams.get("ref") || "");
    return c.error ? json(502, { ok: false, error: c.error }) : json(200, { ok: true, ...c });
  }
  if (path === "/content" && method === "PUT") {
    if (!(env.GITHUB_TOKEN && env.GITHUB_REPO)) return json(409, { ok: false, error: "no-github" });
    const b = await req.json().catch(() => null);
    if (!b) return json(400, { ok: false, error: "invalid" });
    const o = sanitizeOverrides(b.overrides); o.version = (Number(b.overrides && b.overrides.version) || 0) + 1; o.updated_at = new Date().toISOString();
    const msg = ("Admin: " + String(b.message || "update site content")).replace(/[\r\n]+/g, " ").slice(0, 200);
    const r = await gh(env, `/contents/${OVERRIDES_PATH}`, { method: "PUT", headers: { "content-type": "application/json" },
      body: JSON.stringify({ message: msg, content: b64encode(renderOverridesFile(o)), branch: env.GITHUB_BRANCH || "main", ...(b.sha ? { sha: b.sha } : {}) }) });
    const j = await r.json().catch(() => ({}));
    if (r.status === 409 || r.status === 422) return json(409, { ok: false, error: "conflict" });   /* someone else saved first: reload */
    if (!r.ok) return json(502, { ok: false, error: `github ${r.status}` });
    return json(200, { ok: true, sha: j.content && j.content.sha, commit: j.commit && { sha: j.commit.sha, url: j.commit.html_url }, overrides: o });
  }
  if (path === "/history" && method === "GET") {
    if (!(env.GITHUB_TOKEN && env.GITHUB_REPO)) return json(200, { ok: true, github: false, commits: [] });
    const r = await gh(env, `/commits?path=${encodeURIComponent(OVERRIDES_PATH)}&sha=${encodeURIComponent(env.GITHUB_BRANCH || "main")}&per_page=40`);
    if (!r.ok) return json(502, { ok: false, error: `github ${r.status}` });
    const commits = (await r.json()).map(c => ({ sha: c.sha, date: c.commit.author && c.commit.author.date, message: c.commit.message, url: c.html_url }));
    return json(200, { ok: true, github: true, commits });
  }

  return json(404, { ok: false, error: "not-found" });
}
