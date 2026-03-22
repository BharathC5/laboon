// helpers.js — pure utility functions (ESM only, no require)

// ── Split math ──────────────────────────────────────────────────

export function buildEqualAmounts(people, total) {
  if (!people.length || !total) return {}
  const n    = people.length
  const base = Math.floor(total / n)
  const rem  = Math.round(total - base * n)
  return Object.fromEntries(people.map((p, i) => [p, i === n - 1 ? base + rem : base]))
}

export function resolveAmounts(mode, people, inputs, total) {
  if (!people.length || !total) return {}
  if (mode === "Equal") return buildEqualAmounts(people, total)
  if (mode === "Unequal") return Object.fromEntries(people.map(p => [p, parseFloat(inputs[p]) || 0]))
  if (mode === "Percentage") {
    return Object.fromEntries(people.map(p => [p, Math.round(((parseFloat(inputs[p]) || 0) / 100) * total)]))
  }
  if (mode === "Shares") {
    const tot = people.reduce((s, p) => s + (parseFloat(inputs[p]) || 0), 0)
    if (!tot) return Object.fromEntries(people.map(p => [p, 0]))
    return Object.fromEntries(people.map(p => [p, Math.round(((parseFloat(inputs[p]) || 0) / tot) * total)]))
  }
  return {}
}

export function splitValid(mode, people, inputs, total) {
  if (!people.length || !total) return { ok: false, msg: "" }
  if (mode === "Equal") return { ok: true, msg: "" }
  const sum = people.reduce((s, p) => s + (parseFloat(inputs[p]) || 0), 0)
  if (mode === "Unequal") {
    const rem = total - sum
    return Math.abs(rem) < 0.5
      ? { ok: true,  msg: "" }
      : { ok: false, msg: rem > 0 ? `+${fmtN(rem)} remaining` : `${fmtN(-rem)} over` }
  }
  if (mode === "Percentage") {
    return Math.abs(sum - 100) < 0.5
      ? { ok: true,  msg: "" }
      : { ok: false, msg: `${sum.toFixed(1)}% of 100%` }
  }
  if (mode === "Shares") {
    return sum > 0 ? { ok: true, msg: "" } : { ok: false, msg: "Need at least 1 share" }
  }
  return { ok: true, msg: "" }
}

// ── Balance math ────────────────────────────────────────────────

export function calcPersonBalance(person, txns) {
  return txns.reduce((net, t) => {
    if (t.type === "settlement") return net
    const theirShare = t.splitAmounts?.[person] ?? 0
    if (t.paidBy === "You" && t.people.includes(person) && person !== "You") return net + theirShare
    if (t.paidBy === person && t.people.includes("You")) return net - (t.splitAmounts?.["You"] ?? 0)
    return net
  }, 0)
}

export function calcNetBalance(person, txns, settlements) {
  const gross   = calcPersonBalance(person, txns)
  const settled = (settlements || [])
    .filter(s => s.person === person)
    .reduce((s, x) => s + x.amount, 0)
  return gross - settled
}

// ── Formatting ──────────────────────────────────────────────────

export function fmtN(n) {
  return `${Math.abs(Math.round(n)).toLocaleString("en-IN")}`
}

export function fmtRupee(n) {
  return `\u20B9${fmtN(n)}`
}

export function fmtDate(d) {
  if (!d) return ""
  return new Date(d + "T00:00:00").toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric",
  })
}

export function fmtDateShort(d) {
  if (!d) return ""
  return new Date(d + "T00:00:00").toLocaleDateString("en-IN", {
    day: "numeric", month: "short",
  })
}

export function todayISO() {
  return new Date().toISOString().split("T")[0]
}

// ── Month helpers ───────────────────────────────────────────────

export function toMonthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
}

export function monthLabel(key) {
  if (!key) return ""
  const [y, m] = key.split("-")
  return new Date(parseInt(y), parseInt(m) - 1, 1)
    .toLocaleDateString("en-IN", { month: "long", year: "numeric" })
}

export function prevMonth(key) {
  const [y, m] = key.split("-").map(Number)
  return toMonthKey(new Date(y, m - 2, 1))
}

export function nextMonth(key) {
  const [y, m] = key.split("-").map(Number)
  return toMonthKey(new Date(y, m, 1))
}

export function txnsForMonth(txns, monthKey) {
  return txns.filter(t => t.date && t.date.startsWith(monthKey))
}

// ── Category chart data ─────────────────────────────────────────
// CAT_COLORS inlined here to avoid any circular import issues

const CAT_COLORS_LOCAL = {
  Food: "#E76F51",
  Transport: "#264653",
  Entertainment: "#E9C46A",
  Groceries: "#F4A261",
  Utilities: "#2A9D8F",
  Travel: "#457B9D",
  Health: "#6A994E",
  Other: "#6B7A8D",
}

export function buildCategoryData(txns) {
  const map = {}
  txns
    .filter(t => t.type !== "settlement")
    .forEach(t => { map[t.category] = (map[t.category] || 0) + t.amount })
  return Object.entries(map).map(([name, value]) => ({
    name,
    value,
    color: CAT_COLORS_LOCAL[name] || "#6B7A8D",
  }))
}

// ── Share text ──────────────────────────────────────────────────

export function buildShareText(t) {
  if (t.type === "settlement") {
    return [
      `Settlement — ${t.person}`,
      `Date: ${fmtDate(t.date)}`,
      `Amount: ${fmtRupee(t.amount)}`,
      t.notes ? `Note: ${t.notes}` : "",
    ].filter(Boolean).join("\n")
  }
  return [
    t.desc,
    `Date: ${fmtDate(t.date)}`,
    `Total: ${fmtRupee(t.amount)} (${t.splitMode} split)`,
    `Paid by: ${t.paidBy}`,
    "",
    "Breakdown:",
    ...(t.people || []).map(p =>
      `  ${p}: ${t.splitAmounts?.[p] != null ? fmtRupee(t.splitAmounts[p]) : "—"}${p === t.paidBy ? " (paid)" : ""}`
    ),
  ].join("\n")
}

// ── SQLite schema ───────────────────────────────────────────────

export const SQL_INIT = `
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
`

export function serializeTxn(t) {
  return {
    date:          t.date          || todayISO(),
    desc:          t.desc          || "",
    amount:        t.amount        || 0,
    paid_by:       t.paidBy        || "",
    split_mode:    t.splitMode     || "Equal",
    people:        JSON.stringify(t.people        || []),
    split_amounts: JSON.stringify(t.splitAmounts  || {}),
    category:      t.category      || "Other",
    tags:          JSON.stringify(t.tags          || []),
    notes:         t.notes         || "",
    type:          t.type          || "expense",
    person:        t.person        || null,
  }
}

export function deserializeTxn(row) {
  return {
    id:           row.id,
    date:         row.date,
    desc:         row.desc,
    amount:       row.amount,
    paidBy:       row.paid_by,
    splitMode:    row.split_mode,
    people:       safeJSON(row.people,        []),
    splitAmounts: safeJSON(row.split_amounts, {}),
    category:     row.category,
    tags:         safeJSON(row.tags,          []),
    notes:        row.notes  || "",
    type:         row.type   || "expense",
    person:       row.person || null,
  }
}

function safeJSON(str, fallback) {
  try { return JSON.parse(str || "") } catch { return fallback }
}

// ── Default prompts ─────────────────────────────────────────────

export const INIT_PROMPTS = [
  { id:1, title:"Monthly Review",    tags:["Monthly"],       prompt:"Analyze my spending for this month. Identify the top 3 categories and suggest where I can cut back.", lastRun:null },
  { id:2, title:"Trip Budget Check", tags:["Trip","Travel"], prompt:"Compare my travel and dining expenses vs last month. Am I on budget?",                                 lastRun:null },
  { id:3, title:"Who Owes Most",     tags:["Balances"],      prompt:"Summarize outstanding balances. Who should I collect from first based on the amount owed?",           lastRun:null },
]
