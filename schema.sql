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

-- admin panel (2026-12-13)
ALTER TABLE leads ADD COLUMN status TEXT NOT NULL DEFAULT 'new';
ALTER TABLE leads ADD COLUMN notes TEXT;
ALTER TABLE leads ADD COLUMN updated_at TEXT;
CREATE INDEX IF NOT EXISTS leads_status ON leads (status, created_at);
CREATE TABLE IF NOT EXISTS admin_kv (k TEXT PRIMARY KEY, v TEXT);
CREATE TABLE IF NOT EXISTS admin_logins (ip_hash TEXT, ts INTEGER, ok INTEGER);
CREATE INDEX IF NOT EXISTS admin_logins_ip ON admin_logins (ip_hash, ts);

-- site chat (2026-12-25): every conversation, read in /admin, deleted after 90 days without activity
CREATE TABLE IF NOT EXISTS chats (
  id         TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  language   TEXT,
  page       TEXT,
  ip_hash    TEXT,
  lead_id    TEXT
);
CREATE INDEX IF NOT EXISTS chats_updated ON chats (updated_at);
CREATE INDEX IF NOT EXISTS chats_ip ON chats (ip_hash);
CREATE TABLE IF NOT EXISTS chat_messages (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  chat_id    TEXT NOT NULL,
  created_at TEXT NOT NULL,
  role       TEXT NOT NULL,   -- visitor | assistant
  source     TEXT,            -- ai | script (assistant only)
  body       TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS chat_messages_chat ON chat_messages (chat_id, id);
CREATE INDEX IF NOT EXISTS chat_messages_source ON chat_messages (source, created_at);
