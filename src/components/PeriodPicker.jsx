// ─── PERIOD PICKER ───────────────────────────────────────────────
// Shared across Dashboard, Transactions, People, Insights.
// Provides: period selector + optional custom date range inputs.
//
// Usage:
//   const [period, setPeriod] = useState("30d")
//   const [customFrom, setCustomFrom] = useState("")
//   const [customTo, setCustomTo] = useState("")
//   <PeriodPicker period={period} onChange={setPeriod}
//     customFrom={customFrom} onCustomFromChange={setCustomFrom}
//     customTo={customTo} onCustomToChange={setCustomTo} />

import { useState } from "react"
import { T, INPUT_STYLE } from "../theme"
import { PERIODS } from "../constants"
import { periodRange, fmtDateShort } from "../helpers"

export function PeriodPicker({ period, onChange, customFrom, onCustomFromChange, customTo, onCustomToChange, style: xs = {} }) {
  const { from, to } = periodRange(period, customFrom, customTo)
  const rangeLabel   = period !== "custom"
    ? `${fmtDateShort(from.toISOString().split("T")[0])} – ${fmtDateShort(to.toISOString().split("T")[0])}`
    : ""

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", ...xs }}>
      {/* Period tabs */}
      <div style={{ display: "flex", gap: 4, background: T.sand, borderRadius: 10, padding: 4 }}>
        {PERIODS.map(p => (
          <div key={p.id} onClick={() => onChange(p.id)} style={{
            padding: "5px 12px", borderRadius: 7, fontSize: 12, cursor: "pointer",
            fontWeight: period === p.id ? 500 : 400,
            background: period === p.id ? T.card : "transparent",
            color: period === p.id ? T.teal : T.muted,
            boxShadow: period === p.id ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
            transition: "all 0.15s", whiteSpace: "nowrap",
          }}>{p.label}</div>
        ))}
      </div>

      {/* Custom date range inputs */}
      {period === "custom" && (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <input type="date" value={customFrom} onChange={e => onCustomFromChange(e.target.value)}
            style={{ ...INPUT_STYLE, width: 140, fontSize: 12, padding: "5px 10px" }}/>
          <span style={{ fontSize: 12, color: T.muted }}>to</span>
          <input type="date" value={customTo} onChange={e => onCustomToChange(e.target.value)}
            style={{ ...INPUT_STYLE, width: 140, fontSize: 12, padding: "5px 10px" }}/>
        </div>
      )}

      {/* Range label */}
      {period !== "custom" && (
        <span style={{ fontSize: 11, color: T.muted, fontFamily: "'DM Mono', monospace" }}>
          {rangeLabel}
        </span>
      )}
    </div>
  )
}
