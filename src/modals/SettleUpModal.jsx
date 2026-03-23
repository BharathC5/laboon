// ─── SETTLE UP MODAL — PREMIUM ───────────────────────────────────
import { useState } from "react"
import { T, INPUT_STYLE } from "../theme"
import { fmtRupee, fmtDateShort } from "../helpers"
import { Btn, FieldLabel, Avatar, Tag } from "../components/primitives"

export function SettleUpModal({ person, netOwed, pastSettlements = [], onClose, onSettle }) {
  const [amt,  setAmt ] = useState(String(Math.max(0, Math.round(netOwed))))
  const [note, setNote] = useState("")
  const parsedAmt = parseFloat(amt) || 0
  const remaining = netOwed - parsedAmt

  function confirm() {
    if (parsedAmt <= 0) return
    onSettle({ person, amount: parsedAmt, note, date: new Date().toISOString().split("T")[0] })
    onClose()
  }

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 300,
      background: "rgba(10,25,40,0.55)",
      backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <div style={{
        background: T.gradCard, backdropFilter: T.glass,
        borderRadius: 22, width: 440, maxHeight: "94vh", overflowY: "auto",
        boxShadow: T.shadowXl, animation: "scaleIn 0.25s ease",
        border: `1px solid ${T.borderLight}`,
      }}>
        {/* Header */}
        <div style={{
          background: netOwed > 0
            ? `linear-gradient(135deg, ${T.tealLight} 0%, #F0FAF8 100%)`
            : netOwed < 0
              ? `linear-gradient(135deg, ${T.coralLight} 0%, #FFF5F2 100%)`
              : `linear-gradient(135deg, ${T.greenLight} 0%, #F0FAF5 100%)`,
          padding: "24px 26px 20px",
          borderBottom: `1px solid ${T.borderLight}`,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{
                fontSize: 10, fontFamily: T.fontMono, fontWeight: 600,
                color: netOwed > 0 ? T.teal : netOwed < 0 ? T.coral : T.green,
                textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10,
              }}>
                {netOwed > 0 ? "They owe you" : netOwed < 0 ? "You owe them" : "All settled"}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <Avatar name={person} size={48}/>
                <div>
                  <div style={{ fontFamily: T.fontSerif, fontSize: 20, fontWeight: 700, color: T.text, letterSpacing: "-0.02em" }}>{person}</div>
                  <div style={{
                    fontFamily: T.fontMono, fontSize: 26, fontWeight: 700, letterSpacing: "-0.03em",
                    color: netOwed > 0 ? T.teal : netOwed < 0 ? T.coral : T.green,
                  }}>
                    {fmtRupee(Math.abs(netOwed))}
                  </div>
                </div>
              </div>
            </div>
            <div onClick={onClose} style={{
              cursor: "pointer", color: T.muted, fontSize: 18, padding: "4px 8px",
              borderRadius: T.radiusXs, transition: "background 0.15s",
            }}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.5)"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >✕</div>
          </div>
        </div>

        <div style={{ padding: "22px 26px 26px" }}>

          {/* Settlement history */}
          {pastSettlements.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <FieldLabel>Payment history</FieldLabel>
              <div style={{
                border: `1.5px solid ${T.borderLight}`, borderRadius: T.radiusSm,
                overflow: "hidden", maxHeight: 160, overflowY: "auto",
              }}>
                {pastSettlements.map((s, i) => (
                  <div key={s.id} style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "10px 14px", fontSize: 13,
                    borderBottom: i < pastSettlements.length - 1 ? `1px solid ${T.borderLight}` : "none",
                    background: i % 2 === 0 ? "rgba(248,245,238,0.5)" : "rgba(255,255,255,0.5)",
                  }}>
                    <div>
                      <span style={{ fontFamily: T.fontMono, fontSize: 12, color: T.muted }}>{fmtDateShort(s.date)}</span>
                      {s.note && <span style={{ color: T.muted, marginLeft: 10, fontStyle: "italic", fontSize: 12 }}>{s.note}</span>}
                    </div>
                    <span style={{ fontFamily: T.fontMono, color: T.green, fontWeight: 600 }}>+{fmtRupee(s.amount)}</span>
                  </div>
                ))}
                <div style={{
                  display: "flex", justifyContent: "space-between", padding: "10px 14px",
                  background: `linear-gradient(135deg, ${T.greenLight} 0%, #F0FAF5 100%)`,
                  borderTop: `1px solid ${T.borderLight}`,
                }}>
                  <span style={{ fontSize: 12, color: T.green, fontWeight: 600 }}>Total settled</span>
                  <span style={{ fontFamily: T.fontMono, fontWeight: 700, color: T.green, fontSize: 13 }}>
                    {fmtRupee(pastSettlements.reduce((s, x) => s + x.amount, 0))}
                  </span>
                </div>
              </div>
            </div>
          )}

          {netOwed === 0 ? (
            <div style={{
              background: `linear-gradient(135deg, ${T.greenLight} 0%, #F0FAF5 100%)`,
              border: `1px solid ${T.green}22`, borderRadius: T.radiusSm,
              padding: "20px", textAlign: "center",
            }}>
              <div style={{ fontSize: 28, marginBottom: 10 }}>✓</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: T.green, fontFamily: T.fontSerif }}>All settled up with {person}</div>
              <div style={{ fontSize: 12, color: T.muted, marginTop: 5 }}>No outstanding balance.</div>
            </div>
          ) : (
            <div>
              <FieldLabel>Record a payment</FieldLabel>
              <input value={amt} type="number" min="0"
                onChange={e => setAmt(e.target.value)}
                style={{ ...INPUT_STYLE, fontFamily: T.fontMono, fontSize: 24, fontWeight: 700, marginBottom: 12, letterSpacing: "-0.02em" }}/>

              <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
                <Btn small variant="ghost" onClick={() => setAmt(String(Math.max(0, Math.round(netOwed))))} style={{ flex: 1 }}>
                  Full — {fmtRupee(Math.max(0, netOwed))}
                </Btn>
                <Btn small variant="ghost" onClick={() => setAmt(String(Math.round(Math.max(0, netOwed) / 2)))} style={{ flex: 1 }}>
                  Half — {fmtRupee(Math.max(0, netOwed) / 2)}
                </Btn>
              </div>

              {parsedAmt > 0 && (
                <div style={{
                  background: remaining > 0
                    ? `linear-gradient(135deg, ${T.sand} 0%, ${T.sandLight} 100%)`
                    : `linear-gradient(135deg, ${T.greenLight} 0%, #F0FAF5 100%)`,
                  borderRadius: T.radiusSm, padding: "12px 16px", marginBottom: 14,
                  fontSize: 13, border: `1px solid ${T.borderLight}`,
                }}>
                  <span style={{ color: T.muted }}>Remaining after this payment: </span>
                  <span style={{ fontFamily: T.fontMono, fontWeight: 700, color: remaining > 0 ? T.coral : T.green }}>
                    {remaining > 0 ? fmtRupee(remaining) : "✓ Fully settled"}
                  </span>
                </div>
              )}

              <FieldLabel>Note (optional)</FieldLabel>
              <input value={note} onChange={e => setNote(e.target.value)}
                placeholder="e.g. GPay, cash, bank transfer…"
                style={{ ...INPUT_STYLE, marginBottom: 18, fontSize: 13 }}/>

              <div style={{ display: "flex", gap: 10 }}>
                <Btn variant="ghost" onClick={onClose} style={{ flex: 1 }}>Cancel</Btn>
                <Btn variant="green" onClick={confirm} disabled={parsedAmt <= 0} style={{ flex: 2 }}>
                  Mark {parsedAmt > 0 ? fmtRupee(parsedAmt) : ""} as Settled ✓
                </Btn>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
