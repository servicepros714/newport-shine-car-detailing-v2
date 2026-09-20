-- Optional: run once in the D1 console. The Worker also creates this automatically (IF NOT EXISTS).
CREATE TABLE IF NOT EXISTS bookings (id TEXT PRIMARY KEY, date TEXT, time TEXT, service TEXT, name TEXT, phone TEXT, email TEXT, vehicle TEXT, address TEXT, notes TEXT, source TEXT, created_at TEXT DEFAULT (datetime('now')), status TEXT DEFAULT 'Confirmed', reschedule_date TEXT, reschedule_time TEXT, notes2 TEXT, original_date TEXT, original_time TEXT, payment_status TEXT DEFAULT 'Pay Later');
CREATE INDEX IF NOT EXISTS idx_bookings_source_date ON bookings (source, date);
