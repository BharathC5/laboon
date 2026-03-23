-- ============================================================
-- Lagoon Database Backup Script
-- Run with: sqlite3 lagoon.db < backup.sql
-- Or to restore: sqlite3 lagoon_restored.db < backup.sql
-- ============================================================

-- ── Schema Recreation ────────────────────────────────────────

CREATE TABLE IF NOT EXISTS people (
  id   INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS transactions (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  date          TEXT NOT NULL,
  desc          TEXT NOT NULL DEFAULT '',
  amount        REAL NOT NULL,
  paid_by       TEXT NOT NULL DEFAULT '',
  split_mode    TEXT NOT NULL DEFAULT 'Equal',
  people        TEXT NOT NULL DEFAULT '[]',
  split_amounts TEXT NOT NULL DEFAULT '{}',
  category      TEXT NOT NULL DEFAULT 'Other',
  tags          TEXT NOT NULL DEFAULT '[]',
  notes         TEXT DEFAULT '',
  type          TEXT NOT NULL DEFAULT 'expense',
  person        TEXT DEFAULT NULL
);

CREATE TABLE IF NOT EXISTS settlements (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  person  TEXT NOT NULL,
  amount  REAL NOT NULL,
  note    TEXT DEFAULT '',
  date    TEXT NOT NULL
);

-- ── Backup Commands ──────────────────────────────────────────
-- To generate a full backup of an existing database, run:
--
--   sqlite3 lagoon.db .dump > lagoon_full_backup.sql
--
-- To restore from a backup:
--
--   sqlite3 lagoon_restored.db < lagoon_full_backup.sql
--
-- ── Export to CSV ────────────────────────────────────────────
-- Export people:
--   sqlite3 -header -csv lagoon.db "SELECT * FROM people;" > people.csv
--
-- Export transactions:
--   sqlite3 -header -csv lagoon.db "SELECT * FROM transactions;" > transactions.csv
--
-- Export settlements:
--   sqlite3 -header -csv lagoon.db "SELECT * FROM settlements;" > settlements.csv
--
-- ── Automated Backup Script (shell) ──────────────────────────
-- Save as backup_lagoon.sh and run with: bash backup_lagoon.sh
--
-- #!/bin/bash
-- DB_PATH="$HOME/Documents/Lagoon/lagoon.db"
-- BACKUP_DIR="$HOME/Documents/Lagoon/backups"
-- TIMESTAMP=$(date +%Y%m%d_%H%M%S)
-- mkdir -p "$BACKUP_DIR"
-- cp "$DB_PATH" "$BACKUP_DIR/lagoon_${TIMESTAMP}.db"
-- sqlite3 "$DB_PATH" .dump > "$BACKUP_DIR/lagoon_${TIMESTAMP}.sql"
-- echo "Backup saved: $BACKUP_DIR/lagoon_${TIMESTAMP}.db"
-- echo "SQL dump saved: $BACKUP_DIR/lagoon_${TIMESTAMP}.sql"
--
-- ── Useful Queries ───────────────────────────────────────────

-- Total spent this month:
-- SELECT SUM(amount) FROM transactions WHERE date LIKE '2026-03%' AND type = 'expense';

-- Balances per person:
-- SELECT person, SUM(amount) as total_settled FROM settlements GROUP BY person;

-- Expenses by category:
-- SELECT category, COUNT(*) as count, SUM(amount) as total FROM transactions WHERE type = 'expense' GROUP BY category ORDER BY total DESC;

-- Recent 10 transactions:
-- SELECT id, date, desc, amount, paid_by, category FROM transactions ORDER BY date DESC LIMIT 10;
