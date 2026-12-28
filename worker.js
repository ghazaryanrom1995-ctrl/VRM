/* =====================================================================
   VRM — lead endpoint (Cloudflare Worker in front of the static site).
   POST /api/lead  ← all site forms (configurator, quick contact, 72h free preview) via submitLead() in app-1.js.
   Every valid lead is saved to D1 (table "leads") and e-mailed to the owner.
   Everything else is served from the static assets (index.html + assets/) exactly as before.

   /api/admin/* and /admin/ → admin panel (see admin-api.js).

   Bindings / settings (wrangler.jsonc + secrets):
     ASSETS     static assets (directory ".")
     DB         D1 database "vrm-leads"            (schema: schema.sql)
     LEAD_MAIL  send_email binding                 (sender domain: notify.vrm.am)
     LEAD_TO    secret — address that receives the notifications
     LEAD_FROM  var    — sender address, e.g. leads@notify.vrm.am
     TURNSTILE_SECRET  optional secret — if set, a Turnstile token is required and verified
     TG_BOT_TOKEN      optional secret — Telegram bot; the chat is connected from /admin (Settings) or set as TG_CHAT_ID
   ===================================================================== */

import { handleAdmin } from "./admin-api.js";
import { SEO_META } from "./seo-meta.js";

const KINDS = new Set(["configurator", "contact", "free_design_preview"]);
const MAX_BODY = 32 * 1024;            /* bytes */
const RATE_WINDOW_S = 10 * 60;         /* per-IP limit: RATE_MAX leads per 10 minutes */
const RATE_MAX = 5;
const EMAIL_RE = /^[^\s@<>"']{1,64}@[^\s@<>"']{1,190}\.[^\s@<>"']{2,24}$/;
const ALLOWED_ORIGINS = [/^https:\/\/(www\.)?vrm\.am$/, /^https:\/\/vrm\.vrm-webstudio\.workers\.dev$/, /^https:\/\/[a-z0-9-]+-vrm\.vrm-webstudio\.workers\.dev$/];

const json = (status, data, extra = {}) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra }
});
const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const oneLine = s => String(s).replace(/[\r\n]+/g, " ").trim();

function corsHeaders(req) {
  const o = req.headers.get("origin") || "";
  return ALLOWED_ORIGINS.some(re => re.test(o)) ? { "access-control-allow-origin": o, "vary": "Origin" } : {};
}

async function sha256(text) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, "0")).join("");
}

function newId() {
  const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", r = crypto.getRandomValues(new Uint8Array(6));
  return "VRM-" + [...r].map(x => a[x % a.length]).join("");
}

async function verifyTurnstile(env, token, ip) {
  if (!env.TURNSTILE_SECRET) return true;
  if (!token) return false;
  const body = new FormData();
  body.append("secret", env.TURNSTILE_SECRET); body.append("response", token); if (ip) body.append("remoteip", ip);
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
    const j = await r.json(); return !!j.success;
  } catch (e) { return false; }
}

/* plain-text + HTML notification built from the fields the site already sends (summary = human-readable block from app-1.js) */
function buildMail(lead, p) {
  const kindLabel = { configurator: "Project inquiry (configurator)", contact: "Quick message", free_design_preview: "72h free design preview request" }[lead.kind];
  const subject = oneLine(`VRM · ${kindLabel} · ${lead.name}${lead.company ? " (" + lead.company + ")" : ""}`).slice(0, 180);
  const rows = [
    ["Reference", lead.id], ["Type", kindLabel], ["Name", lead.name], ["E-mail", lead.email], ["Phone", lead.phone],
    ["Company", lead.company], ["Language", lead.language], ["Page", lead.page], ["Received", lead.created_at]
  ].filter(([, v]) => v);
  const summary = str(p.summary, 6000);
  const extra = lead.kind === "free_design_preview"
    ? [["Industry", str(p.industry_label || p.industry, 120)], ["Current website", str(p.website || p.current_site, 300)], ["Comments", str(p.comments, 2000)]].filter(([, v]) => v)
    : [];
  const message = str(p.message, 5000);
  const text = [
    kindLabel, "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    ...(extra.length ? ["", ...extra.map(([k, v]) => `${k}: ${v}`)] : []),
    ...(message ? ["", "Message:", message] : []),
    ...(summary ? ["", "— Summary from the website —", summary] : []),
    "", "Reply to this e-mail to answer the client directly."
  ].join("\n");
  const tr = ([k, v]) => `<tr><td style="padding:6px 14px 6px 0;color:#5b6b66;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:6px 0;color:#14231f">${esc(v)}</td></tr>`;
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#14231f;max-width:640px">
<h2 style="margin:0 0 4px;font-size:20px;color:#0b2b26">${esc(kindLabel)}</h2>
<p style="margin:0 0 16px;color:#5b6b66">${esc(lead.id)}</p>
<table style="border-collapse:collapse">${rows.map(tr).join("")}${extra.map(tr).join("")}</table>
${message ? `<h3 style="margin:20px 0 6px;font-size:16px">Message</h3><p style="margin:0;white-space:pre-wrap">${esc(message)}</p>` : ""}
${summary ? `<h3 style="margin:20px 0 6px;font-size:16px">Summary from the website</h3><pre style="margin:0;white-space:pre-wrap;font-family:inherit;background:#f2f5f4;padding:12px 14px;border-radius:8px">${esc(summary)}</pre>` : ""}
<p style="margin:22px 0 0;color:#5b6b66;font-size:13px">Reply to this e-mail to answer the client directly.</p></div>`;
  return { subject, text, html };
}

/* ---------------- Telegram ---------------- */
const tgEsc = s => String(s == null ? "" : s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
export async function tgChatId(env) {
  if (env.TG_CHAT_ID) return env.TG_CHAT_ID;
  try { const r = await env.DB.prepare("SELECT v FROM admin_kv WHERE k = 'tg_chat_id'").first(); return r ? r.v : ""; } catch (e) { return ""; }
}
export async function tgSend(env, chatId, html) {
  const r = await fetch(`https://api.telegram.org/bot${env.TG_BOT_TOKEN}/sendMessage`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text: html.slice(0, 4000), parse_mode: "HTML", disable_web_page_preview: true })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.ok) throw new Error((j && j.description) || "telegram " + r.status);
  return j;
}
const TYPES = { landing: "Լենդինգ", business: "Բիզնես կայք", ecom: "Առցանց խանութ", custom: "Անհատական վեբ նախագիծ", invite: "Թվային հրավիրատոմս", cv: "Ինքնակենսագրական" };
async function notifyTelegram(env, lead, p) {
  if (!env.TG_BOT_TOKEN) return "off";
  const chat = await tgChatId(env); if (!chat) return "not-connected";
  const kind = { configurator: "🧩 Նոր հայտ · կոնֆիգուրատոր", contact: "✉️ Նոր հաղորդագրություն", free_design_preview: "🎨 72ժ անվճար preview" }[lead.kind] || "Նոր հայտ";
  /* data minimisation (privacy policy, "recipients"): only the name and project type go to Telegram; contacts and text are read in /admin */
  const type = (p.config && Object.hasOwn(TYPES, p.config.type) && TYPES[p.config.type]) || "";
  const lines = [
    `<b>${tgEsc(kind)}</b>`, `<code>${tgEsc(lead.id)}</code>`, "",
    `👤 ${tgEsc(lead.name)}`, type ? `🧩 ${tgEsc(type)}` : "",
    "\nՄանրամասները՝ https://vrm.am/admin/"
  ].filter(Boolean);
  try { await tgSend(env, chat, lines.join("\n")); return "sent"; }
  catch (e) { const err = String(e.message || e).slice(0, 160); console.error("telegram failed", err); return "failed: " + err; }
}

async function handleLead(req, env, ctx) {
  const cors = corsHeaders(req);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...cors, "access-control-allow-methods": "POST", "access-control-allow-headers": "content-type", "access-control-max-age": "86400" } });
  if (req.method !== "POST") return json(405, { ok: false, error: "method" }, { allow: "POST", ...cors });
  if (!(req.headers.get("content-type") || "").includes("application/json")) return json(415, { ok: false, error: "type" }, cors);
  const len = Number(req.headers.get("content-length") || 0);
  if (len > MAX_BODY) return json(413, { ok: false, error: "size" }, cors);

  let raw = await req.text();
  if (raw.length > MAX_BODY) return json(413, { ok: false, error: "size" }, cors);
  let p; try { p = JSON.parse(raw); } catch (e) { return json(400, { ok: false, error: "invalid" }, cors); }
  if (!p || typeof p !== "object") return json(400, { ok: false, error: "invalid" }, cors);

  /* honeypot (the site never sends this field filled) */
  if (str(p.website_hp || p._gotcha, 200)) return json(200, { ok: true, id: newId() }, cors);

  const lead = {
    id: newId(), created_at: new Date().toISOString(),
    kind: str(p.kind, 40), name: str(p.name, 120), email: str(p.email, 254).toLowerCase(), phone: str(p.phone, 40),
    company: str(p.company, 160), language: str(p.language, 5), page: str(p.page, 300), consent: p.consent === true
  };
  if (!KINDS.has(lead.kind) || !lead.name || !lead.consent) return json(422, { ok: false, error: "invalid" }, cors);
  if (lead.email && !EMAIL_RE.test(lead.email)) return json(422, { ok: false, error: "invalid" }, cors);
  if (!lead.email && !lead.phone) return json(422, { ok: false, error: "invalid" }, cors);
  if (lead.kind === "contact" && !lead.email) return json(422, { ok: false, error: "invalid" }, cors);   /* v5: project requests may come with a phone only */
  if (!lead.email && lead.phone.replace(/\D/g, "").length < 8) return json(422, { ok: false, error: "invalid" }, cors);

  const ip = req.headers.get("cf-connecting-ip") || "";
  if (!(await verifyTurnstile(env, str(p["cf-turnstile-response"], 4096), ip))) return json(400, { ok: false, error: "captcha" }, cors);

  /* per-IP rate limit (stored as a salted hash, never the raw IP) */
  const ipHash = ip ? (await sha256((env.IP_SALT || "vrm") + ip)).slice(0, 32) : "";
  if (env.DB && ipHash) {
    try {
      const since = new Date(Date.now() - RATE_WINDOW_S * 1000).toISOString();
      const row = await env.DB.prepare("SELECT COUNT(*) AS n FROM leads WHERE ip_hash = ?1 AND created_at > ?2").bind(ipHash, since).first();
      if (row && row.n >= RATE_MAX) return json(429, { ok: false, error: "rate" }, { "retry-after": String(RATE_WINDOW_S), ...cors });
    } catch (e) { console.error("rate-limit check failed", e && e.message); }
  }

  /* 1) save */
  let saved = false;
  const stored = { ...p }; delete stored["cf-turnstile-response"];
  if (env.DB) {
    try {
      await env.DB.prepare(`INSERT INTO leads (id, created_at, kind, name, email, phone, company, language, page, ip_hash, payload, mail_status)
        VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, 'pending')`)
        .bind(lead.id, lead.created_at, lead.kind, lead.name, lead.email, lead.phone, lead.company, lead.language, lead.page, ipHash, JSON.stringify(stored).slice(0, MAX_BODY))
        .run();
      saved = true;
    } catch (e) { console.error("D1 insert failed", e && e.message); }
  }

  /* 2) notify: e-mail and Telegram in parallel */
  const sendMail = async () => {
    if (!(env.LEAD_MAIL && env.LEAD_TO && env.LEAD_FROM)) return "off";
    const m = buildMail(lead, p);
    try {
      await env.LEAD_MAIL.send({
        from: { email: env.LEAD_FROM, name: "VRM Website" }, to: env.LEAD_TO,
        ...(lead.email ? { replyTo: lead.email } : {}),
        subject: m.subject, text: m.text, html: m.html
      });
      return "sent";
    } catch (e) { const err = String((e && (e.code || e.message)) || e).slice(0, 160); console.error("send_email failed", err); return "failed: " + err; }
  };
  const [mail, tg] = await Promise.all([sendMail(), notifyTelegram(env, lead, p)]);
  const mailed = mail === "sent";

  if (saved && env.DB) ctx.waitUntil(env.DB.prepare("UPDATE leads SET mail_status = ?1 WHERE id = ?2").bind(`email: ${mail} · telegram: ${tg}`, lead.id).run().catch(() => {}));

  /* Telegram alone is not enough: it has no contact details */
  if (!saved && !mailed) return json(500, { ok: false, error: "server" }, cors);
  return json(200, { ok: true, id: lead.id }, cors);
}

/* ---------------- pages ---------------- */
const SITE = "https://vrm.am", LANGS = ["hy", "en", "ru"], OG_LOCALE = { hy: "hy_AM", en: "en_US", ru: "ru_RU" };
/* 'unsafe-inline' stays: the page uses inline scripts and styles. The demo previews (srcdoc iframes) inherit this policy. */
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://static.cloudflareinsights.com https://challenges.cloudflare.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.google-analytics.com https://*.googletagmanager.com",
  "font-src 'self' data:",
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://cloudflareinsights.com",
  "frame-src 'self' https://challenges.cloudflare.com",
  "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'self'"
].join("; ");
function secure(h) {
  h.set("strict-transport-security", "max-age=31536000");
  h.set("x-content-type-options", "nosniff");
  h.set("content-security-policy", CSP);
  h.set("permissions-policy", "camera=(), microphone=(), geolocation=(), payment=()");
  if (!h.has("x-frame-options")) h.set("x-frame-options", "SAMEORIGIN");
  if (!h.has("referrer-policy")) h.set("referrer-policy", "strict-origin-when-cross-origin");
  return h;
}
/* a plain GET without the visitor's conditional headers: the HTML is changed here, so the file's own ETag must not produce a 304 */
const asset = (env, url, path) => env.ASSETS.fetch(new Request(new URL(path, url)));

/* title, description, canonical, hreflang and sharing tags of one page and language (same values as updateHead() in app-1.js) */
export function pageHead(html, path, lang) {
  const [title, desc] = SEO_META[path][lang].map(esc);
  const href = l => SITE + path + (l === "hy" ? "" : "?lang=" + l), url = href(lang);
  const put = (re, v) => { html = html.replace(re, (m, a, b) => a + v + b); };
  put(/(<html lang=")[^"]*(")/, lang);
  put(/(<title>)[^<]*(<\/title>)/, title);
  put(/(<meta name="description" content=")[^"]*(")/, desc);
  put(/(<meta property="og:title" content=")[^"]*(")/, title);
  put(/(<meta property="og:description" content=")[^"]*(")/, desc);
  put(/(<meta property="og:url" content=")[^"]*(")/, url);
  put(/(<meta property="og:locale" content=")[^"]*(")/, OG_LOCALE[lang]);
  put(/(<link rel="canonical" href=")[^"]*(")/, url);
  for (const l of [...LANGS, "x-default"]) put(new RegExp(`(<link rel="alternate" hreflang="${l}" href=")[^"]*(")`), href(l === "x-default" ? "hy" : l));
  let i = 0; const alt = LANGS.filter(l => l !== lang);
  html = html.replace(/(<meta property="og:locale:alternate" content=")[^"]*(")/g, (m, a, b) => a + OG_LOCALE[alt[i++]] + b);
  return html;
}
async function servePage(req, env, url, path) {
  const res = await asset(env, url, "/");
  if (!res.ok) return res;
  const q = (url.searchParams.get("lang") || "").toLowerCase(), h = secure(new Headers(res.headers));
  ["etag", "last-modified", "content-length"].forEach(k => h.delete(k));
  h.set("cache-control", "public, max-age=0, must-revalidate");
  const html = pageHead(await res.text(), path, LANGS.includes(q) ? q : "hy");
  return new Response(req.method === "HEAD" ? null : html, { status: 200, headers: h });
}
async function notFound(req, env, url) {
  const res = await asset(env, url, "/404"), h = secure(new Headers({ "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" }));
  return new Response(req.method === "HEAD" ? null : res.ok ? await res.text() : "404", { status: 404, headers: h });
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.pathname === "/api/lead") return handleLead(req, env, ctx);
    if (url.pathname.startsWith("/api/admin/")) return handleAdmin(req, env, url);
    if (url.pathname === "/admin") return Response.redirect(url.origin + "/admin/", 301);
    if (url.pathname.startsWith("/admin/")) {
      /* admin UI files are public static files (no data in them); keep them out of search engines and caches */
      const res = await env.ASSETS.fetch(req), h = new Headers(res.headers);
      h.set("x-robots-tag", "noindex, nofollow"); h.set("cache-control", "no-store"); h.set("x-frame-options", "DENY"); h.set("referrer-policy", "same-origin");
      return new Response(res.body, { status: res.status, headers: secure(h) });
    }
    if (req.method === "GET" || req.method === "HEAD") {
      /* every page has a real URL (/services, /service/web …) and gets index.html with its own head; the page script picks the route from the path */
      const path = url.pathname.toLowerCase().replace(/(.)\/$/, "$1");
      if (Object.hasOwn(SEO_META, path)) return servePage(req, env, url, path);
      const res = await env.ASSETS.fetch(req);
      return res.status === 404 && !/\.(?!html?$)[a-z0-9]+$/i.test(url.pathname) ? notFound(req, env, url) : res;
    }
    return env.ASSETS.fetch(req);
  }
};
