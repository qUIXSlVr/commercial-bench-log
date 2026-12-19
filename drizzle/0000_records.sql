CREATE TABLE IF NOT EXISTS bench_records (
  owner TEXT NOT NULL,
  id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  payload TEXT NOT NULL,
  PRIMARY KEY (owner, id)
);
