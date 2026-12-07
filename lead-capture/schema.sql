CREATE TABLE IF NOT EXISTS enquiries (
 id TEXT PRIMARY KEY, created_at TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL,
 company TEXT NOT NULL, role TEXT, phone TEXT, interest TEXT NOT NULL, team_size TEXT,
 challenge TEXT NOT NULL, attribution TEXT, consent INTEGER NOT NULL CHECK(consent=1)
);
CREATE INDEX IF NOT EXISTS enquiries_created_at ON enquiries(created_at);

CREATE TABLE IF NOT EXISTS enquiry_notifications (
 enquiry_id TEXT PRIMARY KEY REFERENCES enquiries(id) ON DELETE CASCADE,
 status TEXT NOT NULL CHECK(status IN ('pending','queued','delivered','failed')),
 message_id TEXT, updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS enquiry_notifications_status ON enquiry_notifications(status,updated_at);
