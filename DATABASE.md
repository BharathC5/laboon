# Lagoon — Database Schema

Lagoon uses **SQLite** (via Tauri) for local storage. All data is stored in a single `.db` file managed by the Tauri backend.

---

## Tables

### `people`

Stores all participants in expense splits.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | Unique ID |
| `name` | TEXT | NOT NULL, UNIQUE | Display name |

### `transactions`

Stores all expenses, settlements, and related metadata.

| Column | Type | Default | Description |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | Unique ID |
| `date` | TEXT | NOT NULL | ISO date `YYYY-MM-DD` |
| `desc` | TEXT | `''` | Description of the expense |
| `amount` | REAL | NOT NULL | Total amount in INR |
| `paid_by` | TEXT | `''` | Name of person who paid |
| `split_mode` | TEXT | `'Equal'` | One of: `Equal`, `Unequal`, `Percentage`, `Shares` |
| `people` | TEXT | `'[]'` | **JSON array** of participant names |
| `split_amounts` | TEXT | `'{}'` | **JSON object** mapping name → amount |
| `category` | TEXT | `'Other'` | Category tag |
| `tags` | TEXT | `'[]'` | **JSON array** of custom tags |
| `notes` | TEXT | `NULL` | Optional notes |
| `type` | TEXT | `'expense'` | `expense` or `settlement` |
| `person` | TEXT | `NULL` | For settlements: who was it with |

---

## JSON Fields

Three columns store JSON-encoded data:

### `people` (JSON array)
```json
["You", "Priya", "Arjun"]
```

### `split_amounts` (JSON object)
```json
{"You": 800, "Priya": 800, "Arjun": 800}
```

### `tags` (JSON array)
```json
["dining", "birthday"]
```

---

## Serialization

The frontend uses camelCase; the database uses snake_case. Conversion functions are in `helpers.js`:

| Frontend Field | DB Column | Notes |
|---|---|---|
| `paidBy` | `paid_by` | |
| `splitMode` | `split_mode` | |
| `splitAmounts` | `split_amounts` | JSON-serialized |
| `people` | `people` | JSON-serialized |
| `tags` | `tags` | JSON-serialized |

```js
import { serializeTxn, deserializeTxn } from "./helpers.js"

// Frontend → DB
const dbRow = serializeTxn(transaction)

// DB → Frontend
const transaction = deserializeTxn(dbRow)
```

---

## Schema Creation SQL

```sql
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
```
