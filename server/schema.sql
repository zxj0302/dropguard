CREATE TABLE IF NOT EXISTS trademarks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  keyword TEXT NOT NULL,
  normalized_keyword TEXT NOT NULL,
  primary_term TEXT NOT NULL,
  owner TEXT NOT NULL,
  category TEXT NOT NULL,
  lawsuit_risk TEXT NOT NULL,
  description TEXT,
  match_type TEXT DEFAULT 'EXACT',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_trademarks_normalized ON trademarks(normalized_keyword);
CREATE INDEX IF NOT EXISTS idx_trademarks_primary ON trademarks(primary_term);
CREATE UNIQUE INDEX IF NOT EXISTS idx_trademarks_unique_term ON trademarks(normalized_keyword, primary_term);
