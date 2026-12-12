-- VRM leads (D1). Apply once: wrangler d1 execute vrm-leads --remote --file=schema.sql
CREATE TABLE IF NOT EXISTS leads (
  id          TEXT PRIMARY KEY,
  created_at  TEXT NOT NULL,
  kind        TEXT NOT NULL,
  name        TEXT NOT NULL,
  email       TEXT,
  phone       TEXT,
  company     TEXT,
  language    TEXT,
  page        TEXT,
  ip_hash     TEXT,
  payload     TEXT NOT NULL,
  mail_status TEXT
);
CREATE INDEX IF NOT EXISTS leads_created ON leads (created_at);
CREATE INDEX IF NOT EXISTS leads_ip ON leads (ip_hash, created_at);
