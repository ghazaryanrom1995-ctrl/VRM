/* =====================================================================
   VRM — admin statistics: leads (D1) + Cloudflare Web Analytics + Google Analytics 4.
   GET /api/admin/stats?days=7|30|90   (session is checked in admin-api.js)

   Cloudflare Web Analytics: secret CF_API_TOKEN (Account → Account Analytics: Read), vars CF_ACCOUNT_ID, CF_RUM_SITE_TAG
   Google Analytics 4:       secret GA_SA_KEY (service-account JSON key), var GA_PROPERTY_ID (numeric property id);
                             the service account e-mail must be added as Viewer in GA4 → Admin → Property access management.
   ===================================================================== */

const day = d => d.toISOString().slice(0, 10);

/* ---------------- leads ---------------- */
async function leadStats(env, days) {
  const now = Date.now(), from = new Date(now - days * 864e5).toISOString(), prev = new Date(now - 2 * days * 864e5).toISOString();
  const [perDay, byKind, byStatus, total, prevTotal] = await Promise.all([
    env.DB.prepare("SELECT substr(created_at,1,10) AS d, COUNT(*) AS n FROM leads WHERE created_at >= ?1 AND status != 'spam' GROUP BY d ORDER BY d").bind(from).all(),
    env.DB.prepare("SELECT kind AS k, COUNT(*) AS n FROM leads WHERE created_at >= ?1 AND status != 'spam' GROUP BY kind ORDER BY n DESC").bind(from).all(),
    env.DB.prepare("SELECT status AS k, COUNT(*) AS n FROM leads WHERE created_at >= ?1 GROUP BY status").bind(from).all(),
    env.DB.prepare("SELECT COUNT(*) AS n FROM leads WHERE created_at >= ?1 AND status != 'spam'").bind(from).first(),
    env.DB.prepare("SELECT COUNT(*) AS n FROM leads WHERE created_at >= ?1 AND created_at < ?2 AND status != 'spam'").bind(prev, from).first()
  ]);
  return { total: total.n, prevTotal: prevTotal.n, daily: perDay.results, byKind: byKind.results, byStatus: byStatus.results };
}

/* ---------------- Cloudflare Web Analytics (GraphQL) ---------------- */
async function cfStats(env, days) {
  if (!env.CF_API_TOKEN || !env.CF_ACCOUNT_ID || !env.CF_RUM_SITE_TAG) return { connected: false };
  const to = new Date(), from = new Date(Date.now() - days * 864e5);
  const f = `filter: { siteTag: $tag, datetime_geq: $from, datetime_leq: $to, bot: 0 }`;
  const query = `query($acc: String!, $tag: String!, $from: Time!, $to: Time!) { viewer { accounts(filter: { accountTag: $acc }) {
    daily: rumPageloadEventsAdaptiveGroups(limit: 100, ${f}, orderBy: [date_ASC]) { count sum { visits } dimensions { date } }
    pages: rumPageloadEventsAdaptiveGroups(limit: 8, ${f}, orderBy: [count_DESC]) { count dimensions { requestPath } }
    countries: rumPageloadEventsAdaptiveGroups(limit: 8, ${f}, orderBy: [count_DESC]) { count dimensions { countryName } }
    devices: rumPageloadEventsAdaptiveGroups(limit: 4, ${f}, orderBy: [count_DESC]) { count dimensions { deviceType } }
    refs: rumPageloadEventsAdaptiveGroups(limit: 15, ${f}, orderBy: [count_DESC]) { count dimensions { refererHost } }
  } } }`;
  const r = await fetch("https://api.cloudflare.com/client/v4/graphql", {
    method: "POST", headers: { "authorization": `Bearer ${env.CF_API_TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify({ query, variables: { acc: env.CF_ACCOUNT_ID, tag: env.CF_RUM_SITE_TAG, from: from.toISOString(), to: to.toISOString() } })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || (j.errors && j.errors.length)) return { connected: true, error: (j.errors && j.errors[0] && j.errors[0].message) || "cloudflare " + r.status };
  const a = j.data.viewer.accounts[0] || {};
  const own = new Set(["", "vrm.am", "www.vrm.am"]);
  return {
    connected: true,
    daily: (a.daily || []).map(x => ({ d: x.dimensions.date, views: x.count, visits: x.sum.visits })),
    views: (a.daily || []).reduce((s, x) => s + x.count, 0), visits: (a.daily || []).reduce((s, x) => s + x.sum.visits, 0),
    pages: (a.pages || []).map(x => ({ k: x.dimensions.requestPath, n: x.count })),
    countries: (a.countries || []).map(x => ({ k: x.dimensions.countryName, n: x.count })),
    devices: (a.devices || []).map(x => ({ k: x.dimensions.deviceType, n: x.count })),
    sources: (a.refs || []).filter(x => !own.has(x.dimensions.refererHost) && !/vrm-webstudio\.workers\.dev$|ghazaryanrom1995-ctrl\.github\.io$/.test(x.dimensions.refererHost)).map(x => ({ k: x.dimensions.refererHost, n: x.count })),
    direct: (a.refs || []).filter(x => x.dimensions.refererHost === "").reduce((s, x) => s + x.count, 0)
  };
}

/* ---------------- Google Analytics 4 (Data API, service account) ---------------- */
let gaToken = { v: "", exp: 0 };
const b64u = s => btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64uBytes = b => b64u(String.fromCharCode(...new Uint8Array(b)));
async function gaAccessToken(env) {
  if (gaToken.v && gaToken.exp > Date.now() + 60000) return gaToken.v;
  const key = JSON.parse(env.GA_SA_KEY);
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64u(JSON.stringify({ iss: key.client_email, scope: "https://www.googleapis.com/auth/analytics.readonly", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 }));
  const pem = key.private_key.replace(/-----[^-]+-----/g, "").replace(/\s/g, "");
  const der = Uint8Array.from(atob(pem), c => c.charCodeAt(0));
  const k = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", k, new TextEncoder().encode(`${head}.${claim}`));
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${head}.${claim}.${b64uBytes(sig)}` }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error(j.error_description || j.error || "google auth " + r.status);
  gaToken = { v: j.access_token, exp: Date.now() + (j.expires_in || 3600) * 1000 };
  return gaToken.v;
}
async function gaStats(env, days) {
  if (!env.GA_SA_KEY || !env.GA_PROPERTY_ID) return { connected: false };
  try {
    const tok = await gaAccessToken(env);
    const range = [{ startDate: `${days - 1}daysAgo`, endDate: "today" }];
    const rep = (dims, metrics, extra = {}) => ({ dateRanges: range, dimensions: dims.map(name => ({ name })), metrics: metrics.map(name => ({ name })), ...extra });
    const body = { requests: [
      rep(["date"], ["activeUsers", "sessions", "screenPageViews"], { orderBys: [{ dimension: { dimensionName: "date" } }] }),
      rep(["sessionSourceMedium"], ["sessions"], { limit: 8, orderBys: [{ metric: { metricName: "sessions" }, desc: true }] }),
      rep(["country"], ["activeUsers"], { limit: 8, orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }] }),
      rep(["deviceCategory"], ["activeUsers"], { limit: 4, orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }] }),
      rep([], ["activeUsers", "sessions", "screenPageViews", "engagementRate", "averageSessionDuration"])
    ] };
    const r = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(env.GA_PROPERTY_ID)}:batchRunReports`, {
      method: "POST", headers: { "authorization": `Bearer ${tok}`, "content-type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return { connected: true, error: (j.error && j.error.message) || "google " + r.status };
    const [d, src, ctry, dev, tot] = j.reports;
    const rows = rp => (rp.rows || []);
    const mv = (row, i) => Number(row.metricValues[i].value);
    const t = rows(tot)[0];
    return {
      connected: true,
      daily: rows(d).map(x => { const s = x.dimensionValues[0].value; return { d: `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6)}`, users: mv(x, 0), sessions: mv(x, 1), views: mv(x, 2) }; }),
      users: t ? mv(t, 0) : 0, sessions: t ? mv(t, 1) : 0, views: t ? mv(t, 2) : 0,
      engagement: t ? mv(t, 3) : 0, avgDuration: t ? mv(t, 4) : 0,
      sources: rows(src).map(x => ({ k: x.dimensionValues[0].value, n: mv(x, 0) })),
      countries: rows(ctry).map(x => ({ k: x.dimensionValues[0].value, n: mv(x, 0) })),
      devices: rows(dev).map(x => ({ k: x.dimensionValues[0].value, n: mv(x, 0) }))
    };
  } catch (e) { return { connected: true, error: String(e.message || e).slice(0, 200) }; }
}

export async function adminStats(env, url) {
  const days = [7, 30, 90].includes(Number(url.searchParams.get("days"))) ? Number(url.searchParams.get("days")) : 30;
  const [leads, cf, ga] = await Promise.all([
    leadStats(env, days),
    cfStats(env, days).catch(e => ({ connected: true, error: String(e.message || e).slice(0, 200) })),
    gaStats(env, days)
  ]);
  return { days, from: day(new Date(Date.now() - (days - 1) * 864e5)), to: day(new Date()), leads, cf, ga };
}
