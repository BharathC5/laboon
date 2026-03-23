// ─── PEOPLE VIEW — PREMIUM ───────────────────────────────────────
import { useState } from "react"
import { T, INPUT_STYLE } from "../theme"
import { CAT_ICONS } from "../constants"
import { calcTxnBalance, calcNetBalance, fmtRupee, fmtDate, fmtDateShort } from "../helpers"
import { Card, Btn, SectionTitle, Tag, Avatar, FieldLabel } from "../components/primitives"
import { SettleUpModal } from "../modals/SettleUpModal"

export function People({ transactions, allPeople, onAddPerson, onDeletePerson, settlements, onSettle }) {
  const [selected,    setSelected   ] = useState(null)
  const [settleFor,   setSettleFor  ] = useState(null)
  const [newPerson,   setNewPerson  ] = useState("")
  const [editingName, setEditingName] = useState(null)
  const [editDraft,   setEditDraft  ] = useState("")
  const [deleteError, setDeleteError] = useState(null)

  function addPerson() {
    const name = newPerson.trim()
    if (!name || allPeople.includes(name)) return
    onAddPerson(name)
    setNewPerson("")
  }

  function startEdit(person) { setEditingName(person); setEditDraft(person) }
  function commitEdit(oldName) {
    const newName = editDraft.trim()
    if (!newName || newName === oldName || allPeople.includes(newName)) { setEditingName(null); return }
    onAddPerson(newName)
    if (onDeletePerson) onDeletePerson(oldName)
    setEditingName(null)
  }

  function tryDelete(person, net) {
    if (Math.abs(net) >= 1) {
      const msg = net > 0
        ? `${person} still owes you ${fmtRupee(Math.abs(net))}. Settle up first.`
        : `You still owe ${person} ${fmtRupee(Math.abs(net))}. Settle up first.`
      setDeleteError({ person, msg }); setTimeout(() => setDeleteError(null), 3500); return
    }
    if (onDeletePerson) onDeletePerson(person)
  }

  const others = allPeople.filter(p => p !== "You")

  return (
    <div style={{ animation: "slideUp 0.4s ease" }}>
      <SectionTitle>People</SectionTitle>

      {/* ── Overview strip ───────────────────────────────────────── */}
      <Card style={{ marginBottom: 24, padding: "20px 24px" }}>
        <div style={{ display: "flex", gap: 28, flexWrap: "wrap", justifyContent: others.length > 4 ? "space-between" : "flex-start" }}>
          {others.map((person, i) => {
            const net     = calcNetBalance(person, transactions, settlements)
            const owes    = net > 0
            const settled = Math.abs(net) < 1
            return (
              <div key={person}
                style={{
                  display: "flex", flexDirection: "column", alignItems: "center",
                  cursor: "pointer", width: 80, padding: "8px 0",
                  animation: `fadeIn 0.3s ease ${i * 0.06}s both`,
                  transition: "transform 0.2s",
                }}
                onClick={() => setSelected(selected === person ? null : person)}
                onMouseEnter={e => e.currentTarget.style.transform = "translateY(-3px)"}
                onMouseLeave={e => e.currentTarget.style.transform = "none"}
              >
                <Avatar name={person} size={44}/>
                <div style={{ fontSize: 12, fontWeight: 600, marginTop: 8, color: T.text, textAlign: "center", width: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{person}</div>
                <div style={{
                  fontFamily: T.fontMono, fontSize: 14, fontWeight: 700, marginTop: 3,
                  color: settled ? T.green : owes ? T.teal : T.coral,
                }}>
                  {settled ? "✓" : (owes ? "+" : "−") + fmtRupee(Math.abs(net))}
                </div>
                <div style={{ fontSize: 10, color: T.muted, marginTop: 1 }}>
                  {settled ? "settled" : owes ? "owes you" : "you owe"}
                </div>
              </div>
            )
          })}
          {others.length === 0 && (
            <div style={{ fontSize: 13, color: T.muted, padding: "16px 0" }}>No people added yet. Add someone below.</div>
          )}
        </div>
      </Card>

      {/* ── Add person ─────────────────────────────────────────── */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24, maxWidth: 420 }}>
        <input value={newPerson}
          onChange={e => setNewPerson(e.target.value)}
          onKeyDown={e => e.key === "Enter" && addPerson()}
          placeholder="Add someone to your group…"
          style={{ ...INPUT_STYLE, flex: 1 }}/>
        <Btn onClick={addPerson} disabled={!newPerson.trim()}>Add</Btn>
      </div>

      {/* ── Person cards ─────────────────────────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px,1fr))", gap: 18 }}>
        {others.map((person, idx) => {
          const gross        = calcTxnBalance(person, transactions)
          const net          = calcNetBalance(person, transactions, settlements)
          const personSettled = settlements.filter(s => s.person === person)
          const totalSettled  = personSettled.reduce((s, x) => s + x.amount, 0)
          const fullySettled  = Math.abs(net) < 1
          const owes          = net > 0
          const theirTx       = transactions.filter(t => t.people.includes(person))
          const isOpen        = selected === person
          const hasError      = deleteError?.person === person
          const isEditing     = editingName === person
          const canDelete     = Math.abs(net) < 1

          return (
            <Card key={person} style={{
              padding: "20px 22px",
              animation: `slideUp 0.4s ease ${idx * 0.05}s both`,
            }}>
              {/* Card header */}
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
                <Avatar name={person} size={48}/>
                <div style={{ flex: 1, minWidth: 0 }}>
                  {isEditing ? (
                    <input autoFocus value={editDraft}
                      onChange={e => setEditDraft(e.target.value)}
                      onKeyDown={e => { if (e.key === "Enter") commitEdit(person); if (e.key === "Escape") setEditingName(null) }}
                      style={{ ...INPUT_STYLE, fontSize: 14, fontWeight: 600, padding: "5px 10px", width: "100%" }}/>
                  ) : (
                    <div style={{ fontSize: 16, fontWeight: 700, color: T.text, letterSpacing: "-0.02em", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontFamily: T.fontSerif }}>{person}</div>
                  )}
                  <div style={{ fontSize: 11, color: T.muted, marginTop: 3 }}>
                    {theirTx.length} shared expense{theirTx.length !== 1 ? "s" : ""}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 6, flexShrink: 0, alignItems: "center" }}>
                  {fullySettled && !isEditing && <Tag label="✓ Settled" color={T.green}/>}
                  {isEditing ? (
                    <>
                      <Btn small onClick={() => commitEdit(person)}>Save</Btn>
                      <Btn small variant="ghost" onClick={() => setEditingName(null)}>✕</Btn>
                    </>
                  ) : (
                    <Btn small variant="ghost" onClick={() => startEdit(person)} style={{ padding: "3px 8px", fontSize: 12 }}>✎</Btn>
                  )}
                </div>
              </div>

              {/* Balance block */}
              <div style={{
                borderRadius: T.radiusSm, padding: "14px 16px", marginBottom: 14,
                background: fullySettled
                  ? `linear-gradient(135deg, ${T.greenLight} 0%, #F0FAF5 100%)`
                  : owes
                    ? `linear-gradient(135deg, ${T.tealLight} 0%, #F0FAF8 100%)`
                    : `linear-gradient(135deg, ${T.coralLight} 0%, #FFF5F2 100%)`,
                border: `1px solid ${fullySettled ? T.green : owes ? T.teal : T.coral}15`,
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: T.fontMono, fontWeight: 500,
                    color: fullySettled ? T.green : owes ? T.teal : T.coral }}>
                    {fullySettled ? "All cleared" : owes ? "Owes you (net)" : "You owe (net)"}
                  </div>
                  <div style={{ fontFamily: T.fontMono, fontSize: 22, fontWeight: 700,
                    color: fullySettled ? T.green : owes ? T.teal : T.coral }}>
                    {fullySettled ? "₹0" : fmtRupee(Math.abs(net))}
                  </div>
                </div>
                {totalSettled > 0 && (
                  <div style={{ fontSize: 11, color: T.green, marginTop: 5, fontFamily: T.fontMono }}>
                    {fmtRupee(totalSettled)} settled · gross {fmtRupee(Math.abs(gross))}
                  </div>
                )}
              </div>

              {/* Delete error */}
              {hasError && (
                <div style={{
                  fontSize: 12, color: T.coral,
                  background: `linear-gradient(135deg, ${T.coralLight} 0%, #FFF5F2 100%)`,
                  border: `1px solid ${T.coral}22`, borderRadius: T.radiusSm,
                  padding: "10px 14px", marginBottom: 12, animation: "scaleIn 0.15s ease",
                }}>
                  ⚠ {deleteError.msg}
                </div>
              )}

              {/* Actions */}
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Btn small variant="ghost" onClick={() => setSelected(isOpen ? null : person)} style={{ flex: 1 }}>
                  {isOpen ? "Hide" : "Details"}
                </Btn>
                <Btn small variant="green" onClick={() => setSettleFor(person)} style={{ flex: 1 }}>
                  Settle Up
                </Btn>
                <Btn small variant={canDelete ? "danger" : "ghost"} disabled={!canDelete}
                  onClick={() => tryDelete(person, net)} style={{ flex: 1 }}>
                  {canDelete ? "🗑 Remove" : "🔒 Remove"}
                </Btn>
              </div>

              {/* Expanded breakdown */}
              {isOpen && (
                <div style={{ marginTop: 16, paddingTop: 16, borderTop: `1px solid ${T.borderLight}`, animation: "fadeIn 0.2s ease" }}>
                  <div style={{ fontSize: 10, color: T.muted, marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: T.fontMono, fontWeight: 500 }}>
                    Expense breakdown
                  </div>
                  {theirTx.length === 0 && <div style={{ fontSize: 12, color: T.muted, marginBottom: 12 }}>No shared expenses.</div>}
                  {theirTx.map(t => {
                    const theirShare = t.splitAmounts?.[person] ?? 0
                    const youPaid   = t.paidBy === "You"
                    const theyPaid  = t.paidBy === person
                    return (
                      <div key={t.id} style={{ padding: "8px 0", borderBottom: `1px solid ${T.borderLight}` }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                          <div style={{ flex: 1, marginRight: 8 }}>
                            <div style={{ fontSize: 13, fontWeight: 500 }}>{t.desc}</div>
                            <div style={{ fontSize: 10, color: T.muted, fontFamily: T.fontMono, marginTop: 2 }}>
                              {fmtDateShort(t.date)} · {t.splitMode} · {fmtRupee(t.amount)} total
                            </div>
                          </div>
                          <div style={{ textAlign: "right", flexShrink: 0 }}>
                            <div style={{ fontFamily: T.fontMono, fontSize: 13, fontWeight: 600,
                              color: youPaid ? T.teal : theyPaid ? T.coral : T.muted }}>
                              {youPaid ? "+" : theyPaid ? "−" : ""}{fmtRupee(theirShare)}
                            </div>
                            <div style={{ fontSize: 10, color: T.muted }}>
                              {youPaid ? `${person} owes` : theyPaid ? "you owe" : "shared"}
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}

                  {/* Settlement history */}
                  {personSettled.length > 0 && (
                    <div style={{ marginTop: 14 }}>
                      <div style={{ fontSize: 10, color: T.muted, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: T.fontMono, fontWeight: 500 }}>
                        Cleared payments
                      </div>
                      {personSettled.map((s, i) => (
                        <div key={s.id} style={{
                          display: "flex", justifyContent: "space-between", alignItems: "center",
                          padding: "8px 0", borderBottom: i < personSettled.length - 1 ? `1px solid ${T.borderLight}` : "none",
                        }}>
                          <div>
                            <span style={{ fontSize: 12, fontFamily: T.fontMono, color: T.muted }}>{fmtDate(s.date)}</span>
                            {s.note && <span style={{ fontSize: 11, color: T.muted, marginLeft: 8, fontStyle: "italic" }}>· {s.note}</span>}
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <Tag label="cleared" color={T.green}/>
                            <span style={{ fontFamily: T.fontMono, fontSize: 13, color: T.green, fontWeight: 600 }}>+{fmtRupee(s.amount)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Net row */}
                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, paddingTop: 12, borderTop: `2px solid ${T.border}` }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: T.text, fontFamily: T.fontSerif }}>Net remaining</span>
                    <span style={{ fontFamily: T.fontMono, fontSize: 15, fontWeight: 700,
                      color: fullySettled ? T.green : owes ? T.teal : T.coral }}>
                      {fullySettled ? "✓ All cleared" : (owes ? "+" : "−") + fmtRupee(Math.abs(net))}
                    </span>
                  </div>
                </div>
              )}
            </Card>
          )
        })}
      </div>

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
