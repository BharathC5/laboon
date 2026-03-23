// ─── SIDEBAR — PREMIUM ───────────────────────────────────────────
import { useState } from "react"
import { T } from "../theme"
import { StatusDot } from "./primitives"

const NAV = [
  { id: "dashboard",    icon: "◈", label: "Dashboard"    },
  { id: "transactions", icon: "⇄", label: "Transactions" },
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
      width: 230, background: T.gradSidebar,
      display: "flex", flexDirection: "column",
      height: "100vh", position: "sticky", top: 0, flexShrink: 0,
      userSelect: "none",
      borderRight: "1px solid rgba(255,255,255,0.04)",
    }}>
      {/* Brand */}
      <div style={{
        padding: "30px 24px 24px",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 12,
            background: T.gradTeal,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18,
            boxShadow: `0 4px 16px ${T.teal}40`,
          }}>🏖</div>
          <div>
            <div style={{
              fontFamily: T.fontSerif, fontSize: 19, color: "#fff",
              fontWeight: 700, lineHeight: 1, letterSpacing: "-0.02em",
            }}>
              Lagoon
            </div>
            <div style={{
              fontSize: 9, color: T.tealMid,
              letterSpacing: "0.14em", fontFamily: T.fontMono,
              marginTop: 3, fontWeight: 500,
            }}>
              EXPENSE AI
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "16px 12px", overflowY: "auto" }}>
        {NAV.map(item => {
          const isActive = active === item.id
          const isHov = hov === item.id
          return (
            <div key={item.id} onClick={() => setActive(item.id)}
              onMouseEnter={() => setHov(item.id)} onMouseLeave={() => setHov(null)}
              style={{
                display: "flex", alignItems: "center", gap: 11,
                padding: "11px 16px", borderRadius: T.radiusSm, marginBottom: 3,
                cursor: "pointer",
                transition: "all 0.2s cubic-bezier(0.4,0,0.2,1)",
                background: isActive
                  ? `linear-gradient(135deg, ${T.teal}25 0%, ${T.teal}12 100%)`
                  : isHov ? "rgba(255,255,255,0.04)" : "transparent",
                borderLeft: `3px solid ${isActive ? T.tealMid : "transparent"}`,
                color: isActive ? T.tealMid : isHov ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.4)",
                transform: isHov && !isActive ? "translateX(2px)" : "none",
              }}>
              <span style={{
                fontSize: 16, lineHeight: 1, width: 20, textAlign: "center",
                opacity: isActive ? 1 : 0.7,
              }}>{item.icon}</span>
              <span style={{
                fontSize: 13,
                fontWeight: isActive ? 600 : 400,
                letterSpacing: isActive ? "0.01em" : "0",
              }}>{item.label}</span>
              {isActive && (
                <div style={{
                  marginLeft: "auto", width: 5, height: 5,
                  borderRadius: "50%", background: T.tealMid,
                  boxShadow: `0 0 8px ${T.teal}60`,
                }}/>
              )}
            </div>
          )
        })}
      </nav>

      {/* Status panel */}
      <div style={{
        padding: "16px 20px",
        borderTop: "1px solid rgba(255,255,255,0.06)",
        background: "rgba(0,0,0,0.1)",
      }}>
        <div style={{
          fontSize: 9, color: "rgba(255,255,255,0.25)",
          letterSpacing: "0.12em", textTransform: "uppercase",
          fontFamily: T.fontMono, fontWeight: 500,
          marginBottom: 10,
        }}>System Status</div>
        {[["Ollama", ollama], ["Cloud Sync", cloud], ["Local Save", localSave]].map(([label, on]) => (
          <div key={label} style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "5px 0",
          }}>
            <span style={{ fontSize: 11, color: "rgba(255,255,255,0.35)" }}>{label}</span>
            <StatusDot on={on}/>
          </div>
        ))}
      </div>
    </aside>
  )
}
