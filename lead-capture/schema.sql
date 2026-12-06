CREATE TABLE IF NOT EXISTS enquiries (
 id TEXT PRIMARY KEY, created_at TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL,
 company TEXT NOT NULL, role TEXT, phone TEXT, interest TEXT NOT NULL, team_size TEXT,
 challenge TEXT NOT NULL, attribution TEXT, consent INTEGER NOT NULL CHECK(consent=1)
);
CREATE INDEX IF NOT EXISTS enquiries_created_at ON enquiries(created_at);
