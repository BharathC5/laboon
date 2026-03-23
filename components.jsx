// components.jsx — shared UI primitives
import { useState } from "react"
import { T } from "./theme.js"
import { monthLabel, prevMonth, nextMonth, toMonthKey } from "./helpers.js"

export const INPUT_STYLE = {
  width:"100%", padding:"9px 12px", borderRadius:8,
  border:`1px solid ${T.border}`, fontSize:14, color:T.text,
  background:T.bg, fontFamily:"'DM Sans', sans-serif",
}
export const SELECT_STYLE = {
  width:"100%", padding:"9px 12px", borderRadius:8,
  border:`1px solid ${T.border}`, fontSize:14, color:T.text,
  background:T.card, fontFamily:"'DM Sans', sans-serif",
  appearance:"none",
  backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%236B7A8D' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")`,
  backgroundRepeat:"no-repeat", backgroundPosition:"right 12px center", paddingRight:32,
}

export function Card({ children, style, onClick }) {
  const [hov, setHov] = useState(false)
  return (
    <div onClick={onClick}
      onMouseEnter={() => onClick && setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background:T.card, borderRadius:14, border:`1px solid ${T.border}`,
        padding:"20px 24px", transition:"box-shadow 0.15s",
        boxShadow: hov ? "0 4px 20px rgba(13,37,53,0.08)" : "none",
        cursor: onClick ? "pointer" : "default",
        animation:"fadeIn 0.25s ease", ...style,
      }}>
      {children}
    </div>
  )
}

export function Tag({ label, color = T.teal }) {
  return (
    <span style={{
      fontSize:11, fontWeight:500, padding:"2px 8px", borderRadius:20,
      background:color + "22", color, fontFamily:"'DM Mono', monospace", whiteSpace:"nowrap",
    }}>{label}</span>
  )
}

export function Avatar({ name, size = 32 }) {
  const initials = name.split(" ").map(n => n[0]).join("").slice(0,2).toUpperCase()
  const hue = [...name].reduce((h, c) => h + c.charCodeAt(0), 0) % 360
  return (
    <div style={{
      width:size, height:size, borderRadius:"50%", flexShrink:0,
      background:`hsl(${hue},50%,88%)`, color:`hsl(${hue},50%,30%)`,
      display:"flex", alignItems:"center", justifyContent:"center",
      fontSize:size * 0.35, fontWeight:600,
    }}>{initials}</div>
  )
}

export function StatusDot({ on = true }) {
  return (
    <span style={{
      display:"inline-block", width:7, height:7, borderRadius:"50%",
      background: on ? T.teal : "#94A3B8",
      boxShadow: on ? "0 0 0 2px rgba(42,157,143,0.25)" : "none",
    }}/>
  )
}

export function Toggle({ on, onChange }) {
  return (
    <div onClick={() => onChange(!on)} style={{
      width:38, height:20, borderRadius:10, cursor:"pointer",
      background: on ? T.teal : T.border, position:"relative", transition:"background 0.2s",
    }}>
      <div style={{
        position:"absolute", top:2, left: on ? 20 : 2,
        width:16, height:16, borderRadius:"50%", background:"#fff",
        transition:"left 0.2s", boxShadow:"0 1px 3px rgba(0,0,0,0.2)",
      }}/>
    </div>
  )
}

export function Btn({ children, onClick, variant = "primary", small = false, style: xs = {}, disabled = false }) {
  const [hov, setHov] = useState(false)
  const variants = {
    primary: { background: hov ? "#228F82" : T.teal,   color:"#fff" },
    ghost:   { background: hov ? T.sand    : "transparent", color:T.muted, border:`1px solid ${T.border}` },
    coral:   { background: hov ? "#D4623D" : T.coral,  color:"#fff" },
    danger:  { background: hov ? "#b03020" : "#c0392b", color:"#fff" },
    green:   { background: hov ? "#20924F" : T.green,  color:"#fff" },
  }
  return (
    <button onClick={onClick}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        padding: small ? "5px 12px" : "9px 18px",
        borderRadius:8, fontWeight:500, fontSize: small ? 12 : 13,
        border:"none", transition:"all 0.15s",
        opacity: disabled ? 0.4 : 1, pointerEvents: disabled ? "none" : "auto",
        ...variants[variant], ...xs,
      }}>
      {children}
    </button>
  )
}

export function SectionTitle({ children }) {
  return (
    <h1 style={{ fontFamily:"'Playfair Display', serif", fontSize:24, fontWeight:700, color:T.text, marginBottom:24, letterSpacing:"-0.02em" }}>
      {children}
    </h1>
  )
}

export function FieldLabel({ children }) {
  return (
    <div style={{ fontSize:10, color:T.muted, letterSpacing:"0.08em", textTransform:"uppercase", fontWeight:500, marginBottom:6 }}>
      {children}
    </div>
  )
}

// Scrollable checklist for selecting people (up to maxPeople)
export function PeopleChecklist({ allPeople, selected, onToggle, label = "Split among", maxPeople = 15 }) {
  const eligible = allPeople.slice(0, maxPeople)
  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <div style={{ border:`1px solid ${T.border}`, borderRadius:10, maxHeight:220, overflowY:"auto", background:T.bg }}>
        {eligible.map((p, i) => {
          const checked = selected.includes(p)
          return (
            <div key={p} onClick={() => onToggle(p)} style={{
              display:"flex", alignItems:"center", gap:10, padding:"9px 14px",
              borderBottom: i < eligible.length - 1 ? `1px solid ${T.border}` : "none",
              cursor:"pointer", background: checked ? T.coralLight : "transparent", transition:"background 0.1s",
            }}>
              <div style={{
                width:18, height:18, borderRadius:5, flexShrink:0,
                border:`1.5px solid ${checked ? T.coral : T.border}`,
                background: checked ? T.coral : "#fff",
                display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.15s",
              }}>
                {checked && <span style={{ color:"#fff", fontSize:11, lineHeight:1 }}>✓</span>}
              </div>
              <Avatar name={p} size={24}/>
              <span style={{ fontSize:13, color: checked ? T.coral : T.text, fontWeight: checked ? 500 : 400 }}>{p}</span>
            </div>
          )
        })}
        {allPeople.length > maxPeople && (
          <div style={{ padding:"8px 14px", fontSize:11, color:T.muted, borderTop:`1px solid ${T.border}` }}>
            Showing {maxPeople} of {allPeople.length} (limit: {maxPeople})
          </div>
        )}
      </div>
      <div style={{ fontSize:11, color:T.muted, marginTop:5 }}>{selected.length} selected</div>
    </div>
  )
}

// Month navigation bar: ← March 2026 →
export function MonthNav({ monthKey, onChange }) {
  // helpers imported at top of file via ESM
  const isCurrentMonth = monthKey === toMonthKey(new Date())
  return (
    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
      <button onClick={() => onChange(prevMonth(monthKey))} style={{
        width:30, height:30, borderRadius:8, border:`1px solid ${T.border}`,
        background:"transparent", fontSize:14, color:T.muted, cursor:"pointer",
        display:"flex", alignItems:"center", justifyContent:"center",
      }}>‹</button>
      <div style={{ fontFamily:"'DM Mono', monospace", fontSize:13, color:T.text, minWidth:120, textAlign:"center", fontWeight:500 }}>
        {monthLabel(monthKey)}
      </div>
      <button onClick={() => onChange(nextMonth(monthKey))} style={{
        width:30, height:30, borderRadius:8, border:`1px solid ${T.border}`,
        background:"transparent", fontSize:14, color: isCurrentMonth ? T.mutedLight : T.muted,
        cursor: isCurrentMonth ? "default" : "pointer",
        display:"flex", alignItems:"center", justifyContent:"center",
        opacity: isCurrentMonth ? 0.4 : 1,
      }} disabled={isCurrentMonth}>›</button>
      {!isCurrentMonth && (
        <button onClick={() => onChange(toMonthKey(new Date()))} style={{
          fontSize:11, color:T.teal, background:"transparent", border:`1px solid ${T.teal}33`,
          borderRadius:6, padding:"3px 8px", cursor:"pointer",
        }}>Today</button>
      )}
    </div>
  )
}
