// People.jsx
import { useState } from "react"
import { T } from "./theme.js"
import { fmtRupee, fmtDateShort, calcPersonBalance, calcNetBalance } from "./helpers.js"
import { Card, SectionTitle, Btn, Tag, Avatar, INPUT_STYLE } from "./components.jsx"
import SettleUpModal from "./SettleUpModal.jsx"

export default function People({ transactions, allPeople, onAddPerson, settlements, onSettle }) {
  const [expanded,  setExpanded ] = useState(null)
  const [settleFor, setSettleFor] = useState(null)
  const [newName,   setNewName  ] = useState("")
  const [showCleared, setShowCleared] = useState(false)

  function addPerson() {
    const name = newName.trim()
    if (!name || allPeople.includes(name)) return
    onAddPerson(name)
    setNewName("")
  }

  const others = allPeople.filter(p => p !== "You")

  // Split into active (net > ±1) and cleared
  const active  = others.filter(p => Math.abs(calcNetBalance(p, transactions, settlements)) >= 1)
  const cleared = others.filter(p => Math.abs(calcNetBalance(p, transactions, settlements)) < 1)

  // Last settlement date for cleared people
  function lastSettledDate(person) {
    const s = settlements.filter(x => x.person === person)
    if (!s.length) return null
    return s.sort((a, b) => b.date.localeCompare(a.date))[0].date
  }

  function PersonCard({ person }) {
    const gross    = calcPersonBalance(person, transactions)
    const net      = calcNetBalance(person, transactions, settlements)
    const settled  = settlements.filter(s => s.person === person)
    const totalPaid = settled.reduce((s, x) => s + x.amount, 0)
    const isOpen   = expanded === person
    const owes     = net > 0   // they owe us
    const theirTx  = transactions.filter(t => t.people.includes(person))

    return (
      <Card style={{ padding:"18px 20px" }}>
        {/* Header */}
        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:14 }}>
          <Avatar name={person} size={44}/>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:15, fontWeight:600, color:T.text }}>{person}</div>
            <div style={{ fontSize:11, color:T.muted, marginTop:2 }}>{theirTx.length} shared expense{theirTx.length !== 1 ? "s" : ""}</div>
          </div>
        </div>

        {/* Balance block */}
        <div style={{ borderRadius:10, padding:"12px 14px", marginBottom:12, background: owes ? T.tealLight : T.coralLight }}>
          <div style={{ fontSize:10, color: owes ? T.teal : T.coral, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:4 }}>
            {owes ? "Owes you" : "You owe"} (net)
          </div>
          <div style={{ fontFamily:"'DM Mono', monospace", fontSize:22, fontWeight:700, color: owes ? T.teal : T.coral }}>
            {fmtRupee(Math.abs(net))}
          </div>
          {totalPaid > 0 && (
            <div style={{ fontSize:11, color:T.green, marginTop:4, fontFamily:"'DM Mono', monospace" }}>
              {fmtRupee(totalPaid)} settled · gross {fmtRupee(Math.abs(gross))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div style={{ display:"flex", gap:8, marginBottom: isOpen ? 14 : 0 }}>
          <Btn small variant="ghost" onClick={() => setExpanded(isOpen ? null : person)} style={{ flex:1 }}>
            {isOpen ? "Hide" : "Details"}
          </Btn>
          <Btn small variant="green" onClick={() => setSettleFor(person)} style={{ flex:1 }}>
            Settle Up
          </Btn>
        </div>

        {/* Expanded */}
        {isOpen && (
          <div style={{ borderTop:`1px solid ${T.border}`, paddingTop:14, animation:"fadeIn 0.15s ease" }}>

            <div style={{ fontSize:11, color:T.muted, marginBottom:8, textTransform:"uppercase", letterSpacing:"0.07em" }}>Expense breakdown</div>
            {theirTx.map(t => {
              const theirShare = t.splitAmounts?.[person] ?? 0
              const iCredited  = t.paidBy === "You"
              const theyPaid   = t.paidBy === person
              return (
                <div key={t.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", padding:"7px 0", borderBottom:`1px solid ${T.border}` }}>
                  <div style={{ flex:1, marginRight:8 }}>
                    <div style={{ fontSize:13, fontWeight:500, color:T.text }}>{t.desc}</div>
                    <div style={{ fontSize:10, color:T.muted, fontFamily:"'DM Mono', monospace", marginTop:2 }}>{fmtDateShort(t.date)} · {t.splitMode}</div>
                  </div>
                  <div style={{ textAlign:"right", flexShrink:0 }}>
                    <div style={{ fontFamily:"'DM Mono', monospace", fontSize:13, fontWeight:600, color: iCredited ? T.teal : theyPaid ? T.coral : T.muted }}>
                      {iCredited ? "+" : theyPaid ? "-" : ""}{fmtRupee(theirShare)}
                    </div>
                    <div style={{ fontSize:10, color:T.muted }}>{iCredited ? "they owe" : theyPaid ? "you owe" : "shared"}</div>
                  </div>
                </div>
              )
            })}

            {/* Settlement history */}
            {settled.length > 0 && (
              <div style={{ marginTop:12 }}>
                <div style={{ fontSize:11, color:T.muted, marginBottom:8, textTransform:"uppercase", letterSpacing:"0.07em" }}>Payments recorded</div>
                {settled.map(s => (
                  <div key={s.id} style={{ display:"flex", justifyContent:"space-between", padding:"5px 0", fontSize:12, borderBottom:`1px solid ${T.border}` }}>
                    <span style={{ color:T.muted }}>{fmtDateShort(s.date)}{s.note ? ` · ${s.note}` : ""}</span>
                    <span style={{ fontFamily:"'DM Mono', monospace", color:T.green, fontWeight:600 }}>+{fmtRupee(s.amount)}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Net summary line */}
            <div style={{ display:"flex", justifyContent:"space-between", marginTop:10, padding:"8px 0", borderTop:`2px solid ${T.border}` }}>
              <span style={{ fontSize:13, fontWeight:600, color:T.text }}>Net remaining</span>
              <span style={{ fontFamily:"'DM Mono', monospace", fontSize:14, fontWeight:700, color: owes ? T.teal : T.coral }}>
                {owes ? "+" : "-"}{fmtRupee(Math.abs(net))}
              </span>
            </div>
          </div>
        )}
      </Card>
    )
  }

  return (
    <div style={{ animation:"fadeIn 0.3s ease" }}>
      <SectionTitle>People</SectionTitle>

      {/* Quick overview bar */}
      <Card style={{ marginBottom:24, padding:"16px 20px" }}>
        <div style={{ display:"flex", gap:20, flexWrap:"wrap", justifyContent:"space-around" }}>
          {others.map(person => {
            const net  = calcNetBalance(person, transactions, settlements)
            const done = Math.abs(net) < 1
            return (
              <div key={person} style={{ textAlign:"center", minWidth:64 }}>
                <Avatar name={person} size={34}/>
                <div style={{ fontSize:12, fontWeight:500, color:T.text, marginTop:5 }}>{person}</div>
                <div style={{ fontFamily:"'DM Mono', monospace", fontSize:12, fontWeight:700, color: done ? T.green : net>0 ? T.teal : T.coral, marginTop:2 }}>
                  {done ? "✓" : net > 0 ? `+${fmtRupee(net)}` : `-${fmtRupee(-net)}`}
                </div>
                <div style={{ fontSize:9, color:T.muted }}>{done ? "settled" : net>0 ? "owes you" : "you owe"}</div>
              </div>
            )
          })}
        </div>
      </Card>

      {/* Add person */}
      <div style={{ display:"flex", gap:8, marginBottom:24, maxWidth:380 }}>
        <input value={newName} onChange={e => setNewName(e.target.value)}
          onKeyDown={e => e.key === "Enter" && addPerson()}
          placeholder="Add a new person…" style={{ ...INPUT_STYLE, flex:1 }}/>
        <Btn onClick={addPerson} disabled={!newName.trim()}>Add</Btn>
      </div>

      {/* Active balances */}
      {active.length > 0 && (
        <>
          <div style={{ fontSize:11, color:T.muted, textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:12 }}>
            Outstanding — {active.length} {active.length === 1 ? "person" : "people"}
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(260px,1fr))", gap:16, marginBottom:28 }}>
            {active.map(p => <PersonCard key={p} person={p}/>)}
          </div>
        </>
      )}

      {active.length === 0 && (
        <div style={{ textAlign:"center", padding:"32px", background:T.greenLight, borderRadius:14, marginBottom:24 }}>
          <div style={{ fontSize:28 }}>🎉</div>
          <div style={{ fontSize:15, fontWeight:600, color:T.green, marginTop:8 }}>All settled up!</div>
          <div style={{ fontSize:13, color:T.muted, marginTop:4 }}>No outstanding balances.</div>
        </div>
      )}

      {/* Cleared section — collapsible */}
      {cleared.length > 0 && (
        <div>
          <button onClick={() => setShowCleared(s => !s)} style={{
            display:"flex", alignItems:"center", gap:8, background:"transparent", border:"none",
            fontSize:12, color:T.muted, cursor:"pointer", marginBottom:12, padding:0,
          }}>
            <span style={{ fontSize:14 }}>{showCleared ? "▾" : "▸"}</span>
            Cleared ({cleared.length}) — all settled up
          </button>

          {showCleared && (
            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              {cleared.map(person => {
                const date  = lastSettledDate(person)
                const gross = calcPersonBalance(person, transactions)
                const theirTx = transactions.filter(t => t.people.includes(person))
                return (
                  <div key={person} style={{
                    display:"flex", alignItems:"center", justifyContent:"space-between",
                    padding:"12px 18px", background:T.card, borderRadius:12,
                    border:`1px solid ${T.border}`,
                  }}>
                    <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                      <Avatar name={person} size={36}/>
                      <div>
                        <div style={{ fontSize:14, fontWeight:500, color:T.text }}>{person}</div>
                        <div style={{ fontSize:11, color:T.muted, marginTop:2 }}>
                          {theirTx.length} expense{theirTx.length !== 1 ? "s" : ""} · gross {fmtRupee(Math.abs(gross))}
                        </div>
                      </div>
                    </div>
                    <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                      <div style={{ textAlign:"right" }}>
                        <Tag label="✓ Settled" color={T.green}/>
                        {date && <div style={{ fontSize:10, color:T.muted, marginTop:4, fontFamily:"'DM Mono', monospace" }}>on {fmtDateShort(date)}</div>}
                      </div>
                      <Btn small variant="ghost" onClick={() => setSettleFor(person)}>Edit</Btn>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Settle up modal */}
      {settleFor && (
        <SettleUpModal
          person={settleFor}
          netOwed={calcNetBalance(settleFor, transactions, settlements)}
          pastSettlements={settlements.filter(s => s.person === settleFor)}
          onClose={() => setSettleFor(null)}
          onSettle={onSettle}
        />
      )}
    </div>
  )
}
