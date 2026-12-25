-- Additive migration: stage edits to published listings separately so the approved live version stays visible
-- until an authorized reviewer approves the edit.
CREATE TABLE IF NOT EXISTS post_edits (
  id TEXT PRIMARY KEY,
  post TEXT NOT NULL REFERENCES posts(id),
  owner TEXT NOT NULL REFERENCES users(id),
  actor TEXT NOT NULL REFERENCES users(id),
  base_version INTEGER NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  category INTEGER NOT NULL REFERENCES categories(id),
  location INTEGER NOT NULL REFERENCES locations(id),
  price INTEGER CHECK(price >= 0),
  parent TEXT REFERENCES posts(id),
  starts INTEGER DEFAULT 0,
  ends INTEGER,
  details TEXT NOT NULL CHECK(json_valid(details)),
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','review','changes','approved','rejected','withdrawn')),
  reason TEXT DEFAULT '',
  version INTEGER NOT NULL DEFAULT 1,
  created INTEGER DEFAULT(unixepoch()),
  updated INTEGER DEFAULT(unixepoch()),
  CHECK(ends IS NULL OR ends > starts)
);
CREATE INDEX IF NOT EXISTS post_edits_post ON post_edits(post, updated DESC);
CREATE INDEX IF NOT EXISTS post_edits_status ON post_edits(status, updated DESC);
CREATE INDEX IF NOT EXISTS post_edits_owner ON post_edits(owner, updated DESC);
