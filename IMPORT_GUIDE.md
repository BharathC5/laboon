# Lagoon — Import Syntax Guide

This document describes the correct way to import modules throughout the Lagoon codebase.

---

## Module Map

| Module | Path (from `src/`) | What it exports |
|---|---|---|
| **Theme** | `../theme` | `T` (colors), `GLOBAL_CSS`, `INPUT_STYLE`, `SELECT_STYLE` |
| **Constants** | `../constants` | `INIT_PEOPLE`, `INIT_TRANSACTIONS`, `INIT_PROMPTS`, `CATEGORIES`, `SPLIT_MODES`, `CAT_COLORS`, `CAT_ICONS`, `PERIODS` |
| **Helpers** | `../helpers` | Pure functions: `fmtRupee`, `fmtDate`, `fmtDateShort`, `fmtN`, `toMonthKey`, `monthLabel`, `prevMonth`, `nextMonth`, `txnsForMonth`, `buildEqualAmounts`, `resolveAmounts`, `splitValid`, `calcPersonBalance`, `calcNetBalance`, `calcTxnBalance`, `calcSummary`, `buildCategoryData`, `buildShareText`, `filterByPeriod`, `periodRange`, `groupByMonth`, `buildInitInputs`, `SQL_INIT`, `serializeTxn`, `deserializeTxn` |
| **Primitives** | `../components/primitives` | `Card`, `Btn`, `Tag`, `Avatar`, `StatusDot`, `Toggle`, `SectionTitle`, `FieldLabel`, `Spinner`, `EmptyState` |
| **Sidebar** | `../components/Sidebar` | `Sidebar` |
| **PeriodPicker** | `../components/PeriodPicker` | `PeriodPicker` |
| **PeopleChecklist** | `../components/PeopleChecklist` | `PeopleChecklist` |
| **ExpenseModal** | `../modals/ExpenseModal` | `ExpenseModal` |
| **SettleUpModal** | `../modals/SettleUpModal` | `SettleUpModal` |

---

## Import Syntax Examples

### From a view file (e.g. `src/views/Dashboard.jsx`)

```jsx
// Theme tokens
import { T } from "../theme"

// Constants
import { CAT_COLORS, CAT_ICONS } from "../constants"

// Helper functions
import { fmtRupee, fmtDateShort, buildCategoryData, calcNetBalance } from "../helpers"

// UI primitives
import { Card, Btn, SectionTitle, Tag, Avatar } from "../components/primitives"

// Shared components
import { PeriodPicker } from "../components/PeriodPicker"

// Modals
import { ExpenseModal } from "../modals/ExpenseModal"
```

### From `src/App.jsx` (root)

```jsx
import { GLOBAL_CSS } from "./theme"
import { Sidebar } from "./components/Sidebar"
import { Dashboard } from "./views/Dashboard"
import { Transactions } from "./views/Transactions"
import { People } from "./views/People"
import { Insights, Prompts, Settings } from "./views/InsightsPromptsSettings"
```

### From a modal file (e.g. `src/modals/ExpenseModal.jsx`)

```jsx
import { T, INPUT_STYLE, SELECT_STYLE } from "../theme"
import { CATEGORIES, SPLIT_MODES, CAT_COLORS, CAT_ICONS } from "../constants"
import { buildEqualAmounts, resolveAmounts, splitValid, fmtRupee } from "../helpers"
import { Btn, FieldLabel, Tag, Avatar } from "../components/primitives"
import { PeopleChecklist } from "../components/PeopleChecklist"
```

---

## Rules

1. **Always use ESM `import`** — never use `require()`. The project uses `"type": "module"`.
2. **No file extensions needed** within `src/` — Vite resolves `.js` and `.jsx` automatically.
3. **Named exports** are used throughout (`export function`, `export const`). Only `App` uses `export default`.
4. **Constants vs Helpers** — static data goes in `constants.js`, pure functions go in `helpers.js`.
5. **No circular imports** — `helpers.js` imports `CAT_COLORS` from `constants.js`, so `constants.js` must NOT import from `helpers.js`.

---

## Excel Import Format

When importing expenses from Excel, the file must have these column headers:

| Column | Required | Description |
|---|---|---|
| `Date` | ✅ | `YYYY-MM-DD` format |
| `Description` | ✅ | Expense description |
| `Amount` | ✅ | Numeric value in INR |
| `Paid By` | ❌ | Person who paid (default: `"You"`) |
| `Category` | ❌ | One of: Food, Transport, Entertainment, Groceries, Utilities, Travel, Health, Other |
| `Split Mode` | ❌ | Equal, Unequal, Percentage, or Shares (default: `"Equal"`) |
| `People` | ❌ | Comma-separated names (default: `"You"`) |
| `Notes` | ❌ | Optional notes |

Example row:
```
Date,Description,Amount,Paid By,Category,Split Mode,People,Notes
2026-03-18,Dinner at Toit,2400,You,Food,Equal,"You, Priya, Arjun",birthday dinner
```
