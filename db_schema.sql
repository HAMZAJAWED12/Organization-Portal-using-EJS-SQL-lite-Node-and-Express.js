PRAGMA foreign_keys=ON;

BEGIN TRANSACTION;

-- Site settings (only one row is used)
CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    site_name TEXT NOT NULL,
    site_description TEXT NOT NULL
);

-- Events created by organiser
CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT CHECK(status IN ('draft', 'published')) DEFAULT 'draft',
    event_date TEXT NOT NULL,
    date_created TEXT DEFAULT CURRENT_TIMESTAMP,
    date_modified TEXT DEFAULT CURRENT_TIMESTAMP,
    date_published TEXT,
    full_price_count INTEGER DEFAULT 0,
    full_price_amount REAL DEFAULT 0.0,
    concession_count INTEGER DEFAULT 0,
    concession_amount REAL DEFAULT 0.0
);

-- Bookings by attendees
CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_id INTEGER NOT NULL,
    attendee_name TEXT NOT NULL,
    email TEXT NOT NULL,
    student_id TEXT NOT NULL,
    full_price_qty INTEGER DEFAULT 0,
    concession_qty INTEGER DEFAULT 0,
    second_name TEXT,
    second_phone TEXT,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    UNIQUE(event_id, student_id)
);


-- Default site settings
INSERT INTO settings (site_name, site_description)
VALUES ('My Event Site', 'An event manager example.');

COMMIT;