// helpers.js — pure utility functions, no React

// ── Split math ──────────────────────────────────────────────────

export function buildEqualAmounts(people, total) {
  if (!people.length || !total) return {}
  const n = people.length
  const base = Math.floor(total / n)
  const rem  = Math.round(total - base * n)
  return Object.fromEntries(people.map((p, i) => [p, i === n - 1 ? base + rem : base]))
}

export function resolveAmounts(mode, people, inputs, total) {
  if (!people.length || !total) return {}
  if (mode === "Equal") return buildEqualAmounts(people, total)
  if (mode === "Unequal") return Object.fromEntries(people.map(p => [p, parseFloat(inputs[p]) || 0]))
  if (mode === "Percentage") return Object.fromEntries(people.map(p => [p, Math.round(((parseFloat(inputs[p]) || 0) / 100) * total)]))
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
    return Math.abs(rem) < 0.5 ? { ok: true, msg: "" } : { ok: false, msg: rem > 0 ? `+${fmtN(rem)} remaining` : `${fmtN(-rem)} over` }
  }
  if (mode === "Percentage") return Math.abs(sum - 100) < 0.5 ? { ok: true, msg: "" } : { ok: false, msg: `${sum.toFixed(1)}% of 100%` }
  if (mode === "Shares") return sum > 0 ? { ok: true, msg: "" } : { ok: false, msg: "Need at least 1 share" }
  return { ok: true, msg: "" }
}

// ── Balance math ────────────────────────────────────────────────

// How much `person` owes YOU (positive = they owe you, negative = you owe them)
export function calcPersonBalance(person, txns) {
  return txns.reduce((net, t) => {
    const theirShare = t.splitAmounts?.[person] ?? 0
    if (t.paidBy === "You" && t.people.includes(person) && person !== "You") return net + theirShare
    if (t.paidBy === person && t.people.includes("You")) return net - (t.splitAmounts?.["You"] ?? 0)
    return net
  }, 0)
}

// Net after deducting recorded settlements
export function calcNetBalance(person, txns, settlements) {
  const gross   = calcPersonBalance(person, txns)
  const settled = (settlements || []).filter(s => s.person === person).reduce((s, x) => s + x.amount, 0)
  return gross - settled
}

// ── Date helpers ────────────────────────────────────────────────

export const fmtN     = n => `${Math.abs(Math.round(n)).toLocaleString("en-IN")}`
export const fmtRupee = n => `\u20B9${fmtN(n)}`

export function fmtDate(d) {
  return new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
}

export function fmtDateShort(d) {
  return new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" })
}

// Returns "YYYY-MM" for a given Date object
export function toMonthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
}

// "YYYY-MM" → display label e.g. "March 2026"
export function monthLabel(key) {
  const [y, m] = key.split("-")
  return new Date(parseInt(y), parseInt(m) - 1, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" })
}

// Previous / next month key
export function prevMonth(key) {
  const [y, m] = key.split("-").map(Number)
  const d = new Date(y, m - 2, 1)
  return toMonthKey(d)
}
export function nextMonth(key) {
  const [y, m] = key.split("-").map(Number)
  const d = new Date(y, m, 1)
  return toMonthKey(d)
}

// Filter transactions to a given YYYY-MM key
export function txnsForMonth(txns, monthKey) {
  return txns.filter(t => t.date.startsWith(monthKey))
}

// ── Sharing ─────────────────────────────────────────────────────

export function buildShareText(t) {
  return [
    t.desc,
    `Date: ${fmtDate(t.date)}`,
    `Total: ${fmtRupee(t.amount)} (${t.splitMode} split)`,
    `Paid by: ${t.paidBy}`,
    ``,
    `Breakdown:`,
    ...t.people.map(p => `  ${p}: ${t.splitAmounts?.[p] != null ? fmtRupee(t.splitAmounts[p]) : "—"}${p === t.paidBy ? " (paid)" : ""}`)
  ].join("\n")
}

// ── Category data for charts ─────────────────────────────────────

import { CAT_COLORS } from "./constants.js"

export function buildCategoryData(txns) {
  const map = {}
  txns.forEach(t => { map[t.category] = (map[t.category] || 0) + t.amount })
  return Object.entries(map).map(([name, value]) => ({ name, value, color: CAT_COLORS[name] || "#6B7A8D" }))
}

// Seed data removed — SQLite DB is the single source of truth.

// ── Period filtering ─────────────────────────────────────────────

// Returns { from: Date, to: Date } for a given period id
export function periodRange(period, customFrom, customTo) {
  const to   = new Date()
  to.setHours(23, 59, 59, 999)
  const from = new Date()
  from.setHours(0, 0, 0, 0)

  if (period === "7d")    { from.setDate(from.getDate() - 6);        return { from, to } }
  if (period === "30d")   { from.setDate(from.getDate() - 29);       return { from, to } }
  if (period === "90d")   { from.setDate(from.getDate() - 89);       return { from, to } }
  if (period === "365d")  { from.setDate(from.getDate() - 364);      return { from, to } }
  if (period === "all")   { from.setFullYear(2000);                   return { from, to } }
  if (period === "custom") {
    const f = customFrom ? new Date(customFrom + "T00:00:00") : new Date(2000, 0, 1)
    const t = customTo   ? new Date(customTo   + "T23:59:59") : new Date()
    return { from: f, to: t }
  }
  return { from, to }
}

// Filter an array of transactions to those within a period
export function filterByPeriod(txns, period, customFrom, customTo) {
  const { from, to } = periodRange(period, customFrom, customTo)
  return txns.filter(t => {
    const d = new Date(t.date + "T00:00:00")
    return d >= from && d <= to
  })
}

// ── Summary math ─────────────────────────────────────────────────

// Returns { total, youOwe, owedToYou } for a set of transactions + settlements
export function calcSummary(txns, settlements, allPeople) {
  const total = txns.reduce((s, t) => s + t.amount, 0)
  const others = (allPeople || []).filter(p => p !== "You")

  let youOwe    = 0
  let owedToYou = 0
  others.forEach(person => {
    const net = calcNetBalance(person, txns, settlements)
    if (net > 0) owedToYou += net    // person owes you
    else         youOwe    += -net   // you owe person
  })
  return { total, youOwe, owedToYou }
}

// ── Group by month ────────────────────────────────────────────────

// Groups transactions into sorted array of { key, label, total, txns }
// sorted newest-month-first, matching how Transactions.jsx iterates them.
export function groupByMonth(txns) {
  const map = {}
  txns.forEach(t => {
    const key = t.date.slice(0, 7)
    if (!map[key]) map[key] = []
    map[key].push(t)
  })
  return Object.keys(map)
    .sort((a, b) => b.localeCompare(a))
    .map(key => {
      const [y, m] = key.split("-")
      const label  = new Date(parseInt(y), parseInt(m) - 1, 1)
        .toLocaleDateString("en-IN", { month: "long", year: "numeric" })
      const txns   = map[key]
      const total  = txns.reduce((s, t) => s + t.amount, 0)
      return { key, label, total, txns }
    })
}

// ── Balance alias ─────────────────────────────────────────────────

// People.jsx imports calcTxnBalance (same as calcPersonBalance above)
export function calcTxnBalance(person, txns) {
  return calcPersonBalance(person, txns)
}

// ── Split input init ──────────────────────────────────────────────

// Build initial split inputs from an existing transaction (for edit mode)
export function buildInitInputs(mode, people, splitAmounts, total) {
  if (mode === "Equal")      return buildEqualAmounts(people, total)
  if (mode === "Percentage")
    return Object.fromEntries(people.map(p => [p, Math.round(((splitAmounts?.[p] ?? 0) / (total || 1)) * 100)]))
  if (mode === "Shares")
    return Object.fromEntries(people.map(p => [p, 1]))
  // Unequal
  return Object.fromEntries(people.map(p => [p, splitAmounts?.[p] ?? 0]))
}

