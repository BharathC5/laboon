// ─── PRIMITIVE COMPONENTS — PREMIUM ──────────────────────────────
// Glassmorphic, animated, polished building blocks.

import { useState } from "react"
import { T, INPUT_STYLE, SELECT_STYLE } from "../theme"

// ── CARD ──────────────────────────────────────────────────────────
export function Card({ children, style, onClick }) {
  const [hov, setHov] = useState(false)
  return (
    <div onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: T.gradCard,
        backdropFilter: T.glass,
        WebkitBackdropFilter: T.glass,
        borderRadius: T.radius,
        border: `1px solid ${hov ? T.border : T.borderLight}`,
        padding: "22px 26px",
        boxShadow: hov ? T.shadowMd : T.shadowSm,
        cursor: onClick ? "pointer" : "default",
        transition: "all 0.25s cubic-bezier(0.4,0,0.2,1)",
        transform: hov && onClick ? "translateY(-2px)" : "translateY(0)",
        animation: "fadeIn 0.35s ease",
        ...style,
      }}>
      {children}
    </div>
  )
}

// ── TAG ───────────────────────────────────────────────────────────
export function Tag({ label, color = T.teal, style: xs = {}, onClick }) {
  const [hov, setHov] = useState(false)
  return (
    <span onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        fontSize: 10, fontWeight: 600, padding: "3px 10px", borderRadius: 20,
        background: `${color}18`, color,
        fontFamily: T.fontMono, whiteSpace: "nowrap",
        letterSpacing: "0.03em",
        border: `1px solid ${color}22`,
        transition: "all 0.2s",
        transform: hov ? "scale(1.03)" : "scale(1)",
        cursor: onClick ? "pointer" : "default",
        ...xs,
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
      background: `linear-gradient(135deg, hsl(${hue},45%,82%) 0%, hsl(${hue},50%,72%) 100%)`,
      color: `hsl(${hue},45%,25%)`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.34, fontWeight: 700, letterSpacing: "-0.02em",
      boxShadow: `0 2px 8px hsla(${hue},40%,50%,0.2), inset 0 1px 0 hsla(0,0%,100%,0.3)`,
      border: `2px solid hsla(0,0%,100%,0.6)`,
    }}>{initials}</div>
  )
}

// ── STATUS DOT ────────────────────────────────────────────────────
export function StatusDot({ on = true }) {
  return (
    <span style={{
      display: "inline-block", width: 8, height: 8, borderRadius: "50%",
      background: on ? T.teal : "#94A3B8",
      boxShadow: on ? `0 0 0 3px ${T.teal}20` : "none",
      animation: on ? "pulseGlow 2s ease infinite" : "none",
      transition: "all 0.3s",
    }}/>
  )
}

// ── TOGGLE ────────────────────────────────────────────────────────
export function Toggle({ on, onChange }) {
  return (
    <div onClick={() => onChange(!on)} style={{
      width: 42, height: 22, borderRadius: 11, cursor: "pointer",
      background: on ? T.gradTeal : `${T.border}`,
      position: "relative",
      transition: "background 0.3s cubic-bezier(0.4,0,0.2,1)",
      boxShadow: on ? `0 0 12px ${T.teal}30` : T.shadowInner,
    }}>
      <div style={{
        position: "absolute", top: 2, left: on ? 22 : 2,
        width: 18, height: 18, borderRadius: "50%",
        background: "#fff",
        transition: "left 0.3s cubic-bezier(0.4,0,0.2,1)",
        boxShadow: "0 1px 4px rgba(0,0,0,0.15), 0 0 1px rgba(0,0,0,0.1)",
      }}/>
    </div>
  )
}

// ── BUTTON ────────────────────────────────────────────────────────
export function Btn({ children, onClick, variant = "primary", small = false, style: xs = {}, disabled = false }) {
  const [hov, setHov] = useState(false)
  const [pressed, setPressed] = useState(false)

  const variants = {
    primary: {
      background: hov ? T.gradTeal : T.teal,
      color: "#fff",
      boxShadow: hov ? `0 4px 14px ${T.teal}35` : T.shadowSm,
    },
    ghost: {
      background: hov ? T.sandLight : "rgba(255,255,255,0.4)",
      color: T.muted,
      border: `1.5px solid ${hov ? T.border : T.borderLight}`,
    },
    coral: {
      background: hov ? T.gradCoral : T.coral,
      color: "#fff",
      boxShadow: hov ? `0 4px 14px ${T.coral}30` : T.shadowSm,
    },
    danger: {
      background: hov ? "#b52e1f" : "#c73922",
      color: "#fff",
      boxShadow: hov ? "0 4px 14px rgba(199,57,34,0.25)" : T.shadowSm,
    },
    green: {
      background: hov ? T.gradGreen : T.green,
      color: "#fff",
      boxShadow: hov ? `0 4px 14px ${T.green}30` : T.shadowSm,
    },
  }

  return (
    <button onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => { setHov(false); setPressed(false) }}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      style={{
        padding: small ? "6px 14px" : "10px 20px",
        borderRadius: T.radiusSm, fontWeight: 600,
        fontSize: small ? 12 : 13,
        border: "none",
        transition: "all 0.2s cubic-bezier(0.4,0,0.2,1)",
        letterSpacing: "0.02em",
        opacity: disabled ? 0.35 : 1,
        pointerEvents: disabled ? "none" : "auto",
        transform: pressed ? "scale(0.96)" : hov ? "translateY(-1px)" : "none",
        ...variants[variant], ...xs,
      }}>
      {children}
    </button>
  )
}

// ── SECTION TITLE ─────────────────────────────────────────────────
export function SectionTitle({ children, style: xs = {} }) {
  return (
    <h1 style={{
      fontFamily: T.fontSerif, fontSize: 28, fontWeight: 700,
      color: T.text, marginBottom: 24, letterSpacing: "-0.03em",
      lineHeight: 1.1,
      ...xs,
    }}>
      {children}
      <div style={{
        width: 32, height: 3, borderRadius: 2,
        background: T.gradTeal, marginTop: 8,
      }}/>
    </h1>
  )
}

// ── FIELD LABEL ───────────────────────────────────────────────────
export function FieldLabel({ children }) {
  return (
    <div style={{
      fontSize: 10, color: T.muted, letterSpacing: "0.1em",
      textTransform: "uppercase", fontWeight: 600, marginBottom: 7,
      fontFamily: T.fontMono,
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
      border: `2.5px solid ${color}25`, borderTopColor: color,
      animation: "spin 0.7s linear infinite",
    }}/>
  )
}

// ── EMPTY STATE ───────────────────────────────────────────────────
export function EmptyState({ icon = "📭", title, subtitle }) {
  return (
    <div style={{
      padding: "56px 24px", textAlign: "center",
      background: T.gradCard, backdropFilter: T.glass,
      borderRadius: T.radius, border: `1px solid ${T.borderLight}`,
    }}>
      <div style={{
        fontSize: 44, marginBottom: 16,
        animation: "float 3s ease infinite",
      }}>{icon}</div>
      <div style={{
        fontSize: 16, fontWeight: 600, color: T.text,
        marginBottom: 6, fontFamily: T.fontSerif,
      }}>{title}</div>
      {subtitle && <div style={{ fontSize: 13, color: T.muted, lineHeight: 1.5 }}>{subtitle}</div>}
    </div>
  )
}

// ── RE-EXPORT STYLE CONSTANTS ─────────────────────────────────────
export { INPUT_STYLE, SELECT_STYLE }
