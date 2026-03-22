// ─── SIDEBAR ─────────────────────────────────────────────────────
import { useState } from "react"
import { T } from "../theme"
import { StatusDot } from "./primitives"

const NAV = [
  { id: "dashboard",    icon: "▦", label: "Dashboard"    },
  { id: "transactions", icon: "↔", label: "Transactions" },
  { id: "people",       icon: "◉", label: "People"       },
  { id: "insights",     icon: "◎", label: "Insights"     },
  { id: "prompts",      icon: "⌘", label: "Prompts"      },
  { id: "settings",     icon: "⚙", label: "Settings"     },
]

export function Sidebar({ active, setActive, statuses = {} }) {
  const [hov, setHov] = useState(null)
  const { ollama = true, cloud = false, localSave = true } = statuses

  return (
    <aside style={{
      width: 220, background: T.sidebar, display: "flex",
      flexDirection: "column", height: "100vh", position: "sticky",
      top: 0, flexShrink: 0, userSelect: "none",
    }}>
      {/* Brand */}
      <div style={{ padding: "28px 22px 22px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 10,
            background: "linear-gradient(135deg,#2A9D8F,#264653)",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16,
          }}>🏖</div>
          <div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 17, color: "#fff", fontWeight: 700, lineHeight: 1 }}>
              Lagoon
            </div>
            <div style={{ fontSize: 9, color: T.teal, letterSpacing: "0.1em", fontFamily: "'DM Mono', monospace", marginTop: 2 }}>
              EXPENSE AI
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "14px 10px", overflowY: "auto" }}>
        {NAV.map(item => {
          const isActive = active === item.id
          return (
            <div key={item.id} onClick={() => setActive(item.id)}
              onMouseEnter={() => setHov(item.id)} onMouseLeave={() => setHov(null)}
              style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "10px 14px", borderRadius: 8, marginBottom: 2,
                cursor: "pointer", transition: "all 0.15s",
                background: isActive ? T.teal + "22" : hov === item.id ? "rgba(255,255,255,0.04)" : "transparent",
                borderLeft: `3px solid ${isActive ? T.teal : "transparent"}`,
                color: isActive ? T.teal : "rgba(255,255,255,0.5)",
              }}>
              <span style={{ fontSize: 15, lineHeight: 1 }}>{item.icon}</span>
              <span style={{ fontSize: 13, fontWeight: isActive ? 500 : 400 }}>{item.label}</span>
            </div>
          )
        })}
      </nav>

      {/* Status dots */}
      <div style={{ padding: "14px 18px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        {[["Ollama", ollama], ["Cloud Sync", cloud], ["Local Save", localSave]].map(([label, on]) => (
          <div key={label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "4px 0" }}>
            <span style={{ fontSize: 11, color: "rgba(255,255,255,0.35)" }}>{label}</span>
            <StatusDot on={on}/>
          </div>
        ))}
      </div>
    </aside>
  )
}
