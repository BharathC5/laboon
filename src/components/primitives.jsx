// ─── PRIMITIVE COMPONENTS ────────────────────────────────────────
// Shared building blocks used across all views and modals.

import { useState } from "react"
import { T, INPUT_STYLE, SELECT_STYLE } from "../theme"

// ── CARD ──────────────────────────────────────────────────────────
export function Card({ children, style, onClick }) {
  const [hov, setHov] = useState(false)
  return (
    <div onClick={onClick}
      onMouseEnter={() => onClick && setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: T.card, borderRadius: 14, border: `1px solid ${T.border}`,
        padding: "20px 24px", transition: "box-shadow 0.15s",
        boxShadow: hov ? "0 4px 20px rgba(13,37,53,0.08)" : "none",
        cursor: onClick ? "pointer" : "default",
        animation: "fadeIn 0.25s ease", ...style,
      }}>
      {children}
    </div>
  )
}

// ── TAG ───────────────────────────────────────────────────────────
export function Tag({ label, color = T.teal, style: xs = {} }) {
  return (
    <span style={{
      fontSize: 11, fontWeight: 500, padding: "2px 8px", borderRadius: 20,
      background: color + "22", color,
      fontFamily: "'DM Mono', monospace", whiteSpace: "nowrap", ...xs,
    }}>{label}</span>
  )
}

// ── AVATAR ────────────────────────────────────────────────────────
export function Avatar({ name, size = 32 }) {
  const initials = name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
  const hue = [...name].reduce((h, c) => h + c.charCodeAt(0), 0) % 360
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%", flexShrink: 0,
      background: `hsl(${hue},50%,88%)`, color: `hsl(${hue},50%,30%)`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.35, fontWeight: 600,
    }}>{initials}</div>
  )
}

// ── STATUS DOT ────────────────────────────────────────────────────
export function StatusDot({ on = true }) {
  return (
    <span style={{
      display: "inline-block", width: 7, height: 7, borderRadius: "50%",
      background: on ? T.teal : "#94A3B8",
      boxShadow: on ? "0 0 0 2px rgba(42,157,143,0.25)" : "none",
    }}/>
  )
}

// ── TOGGLE ────────────────────────────────────────────────────────
export function Toggle({ on, onChange }) {
  return (
    <div onClick={() => onChange(!on)} style={{
      width: 38, height: 20, borderRadius: 10, cursor: "pointer",
      background: on ? T.teal : T.border, position: "relative", transition: "background 0.2s",
    }}>
      <div style={{
        position: "absolute", top: 2, left: on ? 20 : 2,
        width: 16, height: 16, borderRadius: "50%", background: "#fff",
        transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
      }}/>
    </div>
  )
}

// ── BUTTON ────────────────────────────────────────────────────────
export function Btn({ children, onClick, variant = "primary", small = false, style: xs = {}, disabled = false }) {
  const [hov, setHov] = useState(false)
  const variants = {
    primary: { background: hov ? "#228F82" : T.teal,   color: "#fff" },
    ghost:   { background: hov ? T.sand    : "transparent", color: T.muted, border: `1px solid ${T.border}` },
    coral:   { background: hov ? "#D4623D" : T.coral,  color: "#fff" },
    danger:  { background: hov ? "#b03020" : "#c0392b", color: "#fff" },
    green:   { background: hov ? "#20924F" : T.green,  color: "#fff" },
  }
  return (
    <button onClick={onClick}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        padding: small ? "5px 12px" : "9px 18px",
        borderRadius: 8, fontWeight: 500, fontSize: small ? 12 : 13,
        border: "none", transition: "all 0.15s", letterSpacing: "0.01em",
        opacity: disabled ? 0.4 : 1, pointerEvents: disabled ? "none" : "auto",
        ...variants[variant], ...xs,
      }}>
      {children}
    </button>
  )
}

// ── SECTION TITLE ─────────────────────────────────────────────────
export function SectionTitle({ children }) {
  return (
    <h1 style={{
      fontFamily: "'Playfair Display', serif", fontSize: 24, fontWeight: 700,
      color: T.text, marginBottom: 24, letterSpacing: "-0.02em",
    }}>{children}</h1>
  )
}

// ── FIELD LABEL ───────────────────────────────────────────────────
export function FieldLabel({ children }) {
  return (
    <div style={{
      fontSize: 10, color: T.muted, letterSpacing: "0.08em",
      textTransform: "uppercase", fontWeight: 500, marginBottom: 6,
    }}>{children}</div>
  )
}

// ── SELECT (styled) ───────────────────────────────────────────────
export function Select({ value, onChange, options, style: xs = {}, placeholder }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      style={{ ...SELECT_STYLE, ...xs }}>
      {placeholder && <option value="" disabled>{placeholder}</option>}
      {options.map(o => (
        <option key={o.value ?? o} value={o.value ?? o}>
          {o.label ?? o}
        </option>
      ))}
    </select>
  )
}

// ── SPINNER ───────────────────────────────────────────────────────
export function Spinner({ color = T.teal, size = 16 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      border: `2px solid ${color}`, borderTopColor: "transparent",
      animation: "spin 0.8s linear infinite",
    }}/>
  )
}

// ── EMPTY STATE ───────────────────────────────────────────────────
export function EmptyState({ icon = "📭", title, subtitle }) {
  return (
    <div style={{ padding: "48px 24px", textAlign: "center" }}>
      <div style={{ fontSize: 36, marginBottom: 12 }}>{icon}</div>
      <div style={{ fontSize: 15, fontWeight: 500, color: T.text, marginBottom: 6 }}>{title}</div>
      {subtitle && <div style={{ fontSize: 13, color: T.muted }}>{subtitle}</div>}
    </div>
  )
}

// ── RE-EXPORT STYLE CONSTANTS ─────────────────────────────────────
export { INPUT_STYLE, SELECT_STYLE }
