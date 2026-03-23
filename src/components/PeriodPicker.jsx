// ─── PERIOD PICKER — PREMIUM ─────────────────────────────────────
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
      {/* Pill tabs */}
      <div style={{
        display: "flex", gap: 3,
        background: `linear-gradient(135deg, ${T.sand} 0%, ${T.sandLight} 100%)`,
        borderRadius: T.radiusSm, padding: 3,
        border: `1px solid ${T.borderLight}`,
        boxShadow: T.shadowInner,
      }}>
        {PERIODS.map(p => (
          <div key={p.id} onClick={() => onChange(p.id)} style={{
            padding: "6px 13px", borderRadius: T.radiusXs + 2, fontSize: 11, cursor: "pointer",
            fontWeight: period === p.id ? 600 : 400,
            fontFamily: T.fontMono,
            background: period === p.id ? "rgba(255,255,255,0.9)" : "transparent",
            color: period === p.id ? T.teal : T.muted,
            boxShadow: period === p.id ? T.shadowSm : "none",
            transition: "all 0.2s cubic-bezier(0.4,0,0.2,1)",
            whiteSpace: "nowrap",
          }}>{p.label}</div>
        ))}
      </div>

      {/* Custom date inputs */}
      {period === "custom" && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, animation: "fadeIn 0.2s ease" }}>
          <input type="date" value={customFrom} onChange={e => onCustomFromChange(e.target.value)}
            style={{ ...INPUT_STYLE, width: 140, fontSize: 12, padding: "6px 10px" }}/>
          <span style={{ fontSize: 11, color: T.muted, fontFamily: T.fontMono }}>→</span>
          <input type="date" value={customTo} onChange={e => onCustomToChange(e.target.value)}
            style={{ ...INPUT_STYLE, width: 140, fontSize: 12, padding: "6px 10px" }}/>
        </div>
      )}

      {/* Range label */}
      {period !== "custom" && (
        <span style={{ fontSize: 11, color: T.muted, fontFamily: T.fontMono, letterSpacing: "0.02em" }}>
          {rangeLabel}
        </span>
      )}
    </div>
  )
}
