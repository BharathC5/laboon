// SettleUpModal.jsx
import { useState } from "react"
import { T } from "./theme.js"
import { fmtRupee, fmtDateShort } from "./helpers.js"
import { Btn, FieldLabel, Avatar, INPUT_STYLE } from "./components.jsx"

export default function SettleUpModal({ person, netOwed, pastSettlements, onClose, onSettle }) {
  const [amt,  setAmt ] = useState(String(Math.max(0, Math.round(netOwed))))
  const [note, setNote] = useState("")
  const parsed = parseFloat(amt) || 0

  function confirm() {
    if (parsed <= 0) return
    onSettle({ person, amount: parsed, note, date: new Date().toISOString().split("T")[0] })
    onClose()
  }

  const isSettled = netOwed <= 0

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(13,37,53,0.55)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:300, backdropFilter:"blur(3px)" }}>
      <div style={{ background:T.card, borderRadius:18, width:420, boxShadow:"0 24px 80px rgba(13,37,53,0.25)", animation:"fadeIn 0.2s ease", overflow:"hidden" }}>

        {/* Coloured header */}
        <div style={{ background: isSettled ? T.greenLight : netOwed > 0 ? T.tealLight : T.coralLight, padding:"22px 24px 18px" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
            <div style={{ display:"flex", alignItems:"center", gap:12 }}>
              <Avatar name={person} size={44}/>
              <div>
                <div style={{ fontFamily:"'Playfair Display', serif", fontSize:18, fontWeight:700, color:T.text }}>{person}</div>
                <div style={{ fontFamily:"'DM Mono', monospace", fontSize:20, fontWeight:700,
                  color: isSettled ? T.green : netOwed > 0 ? T.teal : T.coral, marginTop:2 }}>
                  {isSettled ? "All settled ✓" : netOwed > 0 ? `${fmtRupee(netOwed)} owes you` : `You owe ${fmtRupee(-netOwed)}`}
                </div>
              </div>
            </div>
            <div onClick={onClose} style={{ cursor:"pointer", color:T.muted, fontSize:18, padding:"2px 6px" }}>✕</div>
          </div>
        </div>

        <div style={{ padding:"20px 24px 24px" }}>

          {/* Settlement history */}
          {pastSettlements.length > 0 && (
            <div style={{ marginBottom:16 }}>
              <FieldLabel>Payment history</FieldLabel>
              <div style={{ border:`1px solid ${T.border}`, borderRadius:8, overflow:"hidden", maxHeight:150, overflowY:"auto" }}>
                {pastSettlements.map((s, i) => (
                  <div key={s.id} style={{
                    display:"flex", justifyContent:"space-between", alignItems:"center",
                    padding:"8px 12px", fontSize:12,
                    borderBottom: i < pastSettlements.length-1 ? `1px solid ${T.border}` : "none",
                    background: i % 2 === 0 ? T.bg : "#fff",
                  }}>
                    <div>
                      <span style={{ color:T.text, fontWeight:500 }}>{fmtDateShort(s.date)}</span>
                      {s.note && <span style={{ color:T.muted, marginLeft:8, fontStyle:"italic" }}>{s.note}</span>}
                    </div>
                    <span style={{ fontFamily:"'DM Mono', monospace", color:T.green, fontWeight:600 }}>+{fmtRupee(s.amount)}</span>
                  </div>
                ))}
                {/* Total paid row */}
                <div style={{ display:"flex", justifyContent:"space-between", padding:"8px 12px", background:T.greenLight, borderTop:`1px solid ${T.border}` }}>
                  <span style={{ fontSize:12, color:T.green, fontWeight:500 }}>Total paid so far</span>
                  <span style={{ fontFamily:"'DM Mono', monospace", fontSize:12, color:T.green, fontWeight:700 }}>
                    {fmtRupee(pastSettlements.reduce((s, x) => s + x.amount, 0))}
                  </span>
                </div>
              </div>
            </div>
          )}

          {isSettled ? (
            <div style={{ padding:"16px", background:T.greenLight, borderRadius:10, textAlign:"center", marginBottom:14 }}>
              <div style={{ fontSize:20 }}>🎉</div>
              <div style={{ fontSize:14, color:T.green, fontWeight:500, marginTop:6 }}>Nothing outstanding between you two.</div>
            </div>
          ) : (
            <div style={{ marginBottom:14 }}>
              <FieldLabel>Amount to record (INR)</FieldLabel>
              <input value={amt} type="number" min="0"
                onChange={e => setAmt(e.target.value)}
                style={{ ...INPUT_STYLE, fontFamily:"'DM Mono', monospace", fontSize:22, fontWeight:700, marginBottom:8 }}/>

              {/* Quick-fill buttons */}
              <div style={{ display:"flex", gap:8, marginBottom:12 }}>
                <Btn small variant="ghost" onClick={() => setAmt(String(Math.max(0, Math.round(netOwed))))} style={{ flex:1 }}>
                  Full — {fmtRupee(Math.max(0, netOwed))}
                </Btn>
                <Btn small variant="ghost" onClick={() => setAmt(String(Math.round(Math.max(0, netOwed) / 2)))} style={{ flex:1 }}>
                  Half — {fmtRupee(Math.max(0, netOwed) / 2)}
                </Btn>
              </div>

              <FieldLabel>Note (optional)</FieldLabel>
              <input value={note} onChange={e => setNote(e.target.value)}
                placeholder="GPay, cash, UPI ref…"
                style={{ ...INPUT_STYLE, fontSize:13, marginBottom:14 }}/>
            </div>
          )}

          <div style={{ display:"flex", gap:10 }}>
            <Btn variant="ghost" onClick={onClose} style={{ flex:1 }}>Cancel</Btn>
            {!isSettled && (
              <Btn variant="green" onClick={confirm} disabled={parsed <= 0} style={{ flex:2 }}>
                Mark {parsed > 0 ? fmtRupee(parsed) : ""} Settled ✓
              </Btn>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
