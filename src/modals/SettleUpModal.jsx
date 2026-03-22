// ─── SETTLE UP MODAL ─────────────────────────────────────────────
// Shows gross balance, past settlements, and lets you record
// a full or partial payment. Net remaining updates live.

import { useState } from "react"
import { T, INPUT_STYLE } from "../theme"
import { fmtRupee, fmtDateShort } from "../helpers"
import { Btn, FieldLabel, Avatar } from "../components/primitives"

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
    <div style={{ position: "fixed", inset: 0, background: "rgba(13,37,53,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 300, backdropFilter: "blur(3px)" }}>
      <div style={{ background: T.card, borderRadius: 18, width: 420, maxHeight: "94vh", overflowY: "auto", boxShadow: "0 24px 80px rgba(13,37,53,0.25)", animation: "fadeIn 0.2s ease" }}>

        {/* Header band */}
        <div style={{ background: netOwed > 0 ? T.tealLight : netOwed < 0 ? T.coralLight : T.greenLight, padding: "22px 24px 18px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontSize: 11, color: netOwed > 0 ? T.teal : netOwed < 0 ? T.coral : T.green, fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>
                {netOwed > 0 ? "They owe you" : netOwed < 0 ? "You owe them" : "All settled"}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <Avatar name={person} size={44}/>
                <div>
                  <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, fontWeight: 700, color: T.text }}>{person}</div>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 24, fontWeight: 700, color: netOwed > 0 ? T.teal : netOwed < 0 ? T.coral : T.green }}>
                    {fmtRupee(Math.abs(netOwed))}
                  </div>
                </div>
              </div>
            </div>
            <div onClick={onClose} style={{ cursor: "pointer", color: T.muted, fontSize: 18, padding: "2px 6px" }}>✕</div>
          </div>
        </div>

        <div style={{ padding: "20px 24px 24px" }}>

          {/* Settlement history */}
          {pastSettlements.length > 0 && (
            <div style={{ marginBottom: 18 }}>
              <FieldLabel>Payment history</FieldLabel>
              <div style={{ border: `1px solid ${T.border}`, borderRadius: 10, overflow: "hidden", maxHeight: 160, overflowY: "auto" }}>
                {pastSettlements.map((s, i) => (
                  <div key={s.id} style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "9px 14px", fontSize: 13,
                    borderBottom: i < pastSettlements.length - 1 ? `1px solid ${T.border}` : "none",
                    background: i % 2 === 0 ? T.bg : "#fff",
                  }}>
                    <div>
                      <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: T.muted }}>{fmtDateShort(s.date)}</span>
                      {s.note && <span style={{ color: T.muted, marginLeft: 10, fontStyle: "italic", fontSize: 12 }}>{s.note}</span>}
                    </div>
                    <span style={{ fontFamily: "'DM Mono', monospace", color: T.green, fontWeight: 600 }}>+{fmtRupee(s.amount)}</span>
                  </div>
                ))}
                {/* Total settled row */}
                <div style={{ display: "flex", justifyContent: "space-between", padding: "9px 14px", background: T.greenLight, borderTop: `1px solid ${T.border}` }}>
                  <span style={{ fontSize: 12, color: T.green, fontWeight: 500 }}>Total settled</span>
                  <span style={{ fontFamily: "'DM Mono', monospace", fontWeight: 700, color: T.green, fontSize: 13 }}>
                    {fmtRupee(pastSettlements.reduce((s, x) => s + x.amount, 0))}
                  </span>
                </div>
              </div>
            </div>
          )}

          {netOwed === 0 ? (
            <div style={{ background: T.greenLight, border: `1px solid ${T.green}33`, borderRadius: 10, padding: "16px", textAlign: "center" }}>
              <div style={{ fontSize: 22, marginBottom: 8 }}>✓</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: T.green }}>All settled up with {person}</div>
              <div style={{ fontSize: 12, color: T.muted, marginTop: 4 }}>No outstanding balance.</div>
            </div>
          ) : (
            <div>
              <FieldLabel>Record a payment</FieldLabel>

              {/* Amount input */}
              <input value={amt} type="number" min="0"
                onChange={e => setAmt(e.target.value)}
                style={{ ...INPUT_STYLE, fontFamily: "'DM Mono', monospace", fontSize: 22, fontWeight: 700, marginBottom: 10 }}/>

              {/* Quick buttons */}
              <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                <Btn small variant="ghost" onClick={() => setAmt(String(Math.max(0, Math.round(netOwed))))} style={{ flex: 1 }}>
                  Full — {fmtRupee(Math.max(0, netOwed))}
                </Btn>
                <Btn small variant="ghost" onClick={() => setAmt(String(Math.round(Math.max(0, netOwed) / 2)))} style={{ flex: 1 }}>
                  Half — {fmtRupee(Math.max(0, netOwed) / 2)}
                </Btn>
              </div>

              {/* Remaining preview */}
              {parsedAmt > 0 && (
                <div style={{ background: remaining > 0 ? T.sand : T.greenLight, borderRadius: 8, padding: "10px 14px", marginBottom: 12, fontSize: 13 }}>
                  <span style={{ color: T.muted }}>Remaining after this payment: </span>
                  <span style={{ fontFamily: "'DM Mono', monospace", fontWeight: 700, color: remaining > 0 ? T.coral : T.green }}>
                    {remaining > 0 ? fmtRupee(remaining) : "✓ Fully settled"}
                  </span>
                </div>
              )}

              <FieldLabel>Note (optional)</FieldLabel>
              <input value={note} onChange={e => setNote(e.target.value)}
                placeholder="e.g. GPay, cash, bank transfer…"
                style={{ ...INPUT_STYLE, marginBottom: 16, fontSize: 13 }}/>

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
