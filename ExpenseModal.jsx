// ExpenseModal.jsx — 3-step add/edit expense modal
import { useState } from "react"
import { T } from "./theme.js"
import { CATEGORIES, SPLIT_MODES, CAT_COLORS, CAT_ICONS } from "./constants.js"
import { buildEqualAmounts, resolveAmounts, splitValid, fmtRupee, fmtDate } from "./helpers.js"
import { Btn, FieldLabel, Tag, Avatar, PeopleChecklist, INPUT_STYLE, SELECT_STYLE } from "./components.jsx"

function buildInitInputs(mode, people, amounts, total) {
  if (mode === "Equal")      return buildEqualAmounts(people, total)
  if (mode === "Unequal")    return Object.fromEntries(people.map(p => [p, amounts?.[p] ?? 0]))
  if (mode === "Percentage") return Object.fromEntries(people.map(p => [p, total ? parseFloat(((amounts?.[p] ?? 0) / total * 100).toFixed(1)) : 0]))
  if (mode === "Shares")     return Object.fromEntries(people.map(p => [p, 1]))
  return {}
}

function rebuildForMode(mode, people, prevInputs, total) {
  const n = people.length
  if (mode === "Equal")      return buildEqualAmounts(people, total)
  if (mode === "Percentage") return Object.fromEntries(people.map((p, i) => [p, i === n-1 ? parseFloat((100 - Math.floor(100/n)*(n-1)).toFixed(1)) : Math.floor(100/n)]))
  if (mode === "Shares")     return Object.fromEntries(people.map(p => [p, prevInputs[p] ?? 1]))
  return Object.fromEntries(people.map(p => [p, prevInputs[p] ?? 0])) // Unequal
}

export default function ExpenseModal({ onClose, onSave, existing = null, allPeople, onAddPerson }) {
  const isEdit = !!existing
  const [step, setStep] = useState(1)
  const [form, setForm] = useState(() => existing ? {
    amount: String(existing.amount), desc: existing.desc, date: existing.date,
    paidBy: existing.paidBy, splitMode: existing.splitMode,
    people: [...existing.people],
    splitInputs: buildInitInputs(existing.splitMode, existing.people, existing.splitAmounts, existing.amount),
    category: existing.category, notes: existing.notes || "",
  } : {
    amount:"", desc:"", date: new Date().toISOString().split("T")[0],
    paidBy:"You", splitMode:"Equal", people:["You"], splitInputs:{}, category:"", notes:"",
  })

  const [aiState,   setAi      ] = useState("idle")
  const [newPerson, setNewPerson] = useState("")

  const upd   = patch => setForm(f => ({ ...f, ...patch }))
  const total = parseFloat(form.amount) || 0

  function handleModeChange(mode) {
    upd({ splitMode: mode, splitInputs: rebuildForMode(mode, form.people, form.splitInputs, total) })
  }

  function handleToggle(name) {
    const newPeople = form.people.includes(name) ? form.people.filter(p => p !== name) : [...form.people, name]
    upd({ people: newPeople, splitInputs: rebuildForMode(form.splitMode, newPeople, form.splitInputs, total) })
  }

  function handleAddNew() {
    const name = newPerson.trim()
    if (!name || allPeople.includes(name)) return
    onAddPerson(name)
    const newPeople = [...form.people, name]
    upd({ people: newPeople, splitInputs: rebuildForMode(form.splitMode, newPeople, form.splitInputs, total) })
    setNewPerson("")
  }

  function simulateOllama() {
    setAi("loading")
    setTimeout(() => {
      const d = form.desc.toLowerCase()
      const cat =
        d.includes("uber")||d.includes("ola")||d.includes("metro") ? "Transport" :
        d.includes("zomato")||d.includes("swiggy")||d.includes("dinner")||d.includes("coffee")||d.includes("restaurant") ? "Food" :
        d.includes("netflix")||d.includes("movie")||d.includes("prime")||d.includes("hotstar") ? "Entertainment" :
        d.includes("grocer")||d.includes("d-mart")||d.includes("bigbasket") ? "Groceries" :
        d.includes("electric")||d.includes("gas")||d.includes("water")||d.includes("bill") ? "Utilities" :
        d.includes("flight")||d.includes("hotel")||d.includes("trip") ? "Travel" : "Other"
      upd({ category: cat })
      setAi("done")
    }, 1200)
  }

  function goStep2() {
    if (!form.amount || !form.desc) return
    if (form.splitMode === "Equal") upd({ splitInputs: buildEqualAmounts(form.people, total) })
    setStep(2)
  }

  function goStep3() {
    if (!form.people.length) return
    simulateOllama()
    setStep(3)
  }

  function submit() {
    if (!form.amount || !form.desc || !form.people.length) return
    onSave({
      id: existing?.id ?? Date.now(),
      date: form.date, desc: form.desc, amount: total,
      paidBy: form.paidBy, splitMode: form.splitMode, people: form.people,
      splitAmounts: resolveAmounts(form.splitMode, form.people, form.splitInputs, total),
      category: form.category || "Other", tags: existing?.tags ?? [], notes: form.notes,
    })
    onClose()
  }

  const validity = splitValid(form.splitMode, form.people, form.splitInputs, total)
  const resolved = resolveAmounts(form.splitMode, form.people, form.splitInputs, total)
  const splitSum = form.people.reduce((s, p) => s + (parseFloat(form.splitInputs[p]) || 0), 0)

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(13,37,53,0.55)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:200, backdropFilter:"blur(3px)" }}>
      <div style={{ background:T.card, borderRadius:18, width:500, maxHeight:"94vh", overflowY:"auto", boxShadow:"0 24px 80px rgba(13,37,53,0.25)", animation:"fadeIn 0.2s ease" }}>

        {/* Header */}
        <div style={{ padding:"22px 26px 0", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div style={{ fontFamily:"'Playfair Display', serif", fontSize:19, fontWeight:700, color:T.text }}>
            {isEdit ? "Edit Expense" : "Add Expense"}
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <div style={{ display:"flex", gap:6 }}>
              {[1,2,3].map(s => (
                <div key={s} style={{ width: step===s ? 20 : 7, height:7, borderRadius:4, background: step>s ? T.teal : step===s ? T.teal : T.border, transition:"all 0.3s" }}/>
              ))}
            </div>
            <div onClick={onClose} style={{ cursor:"pointer", color:T.muted, fontSize:18, padding:"2px 6px" }}>✕</div>
          </div>
        </div>

        <div style={{ padding:"20px 26px 26px" }}>

          {/* Step 1 */}
          {step === 1 && (
            <div style={{ display:"flex", flexDirection:"column", gap:16, animation:"fadeIn 0.2s ease" }}>
              <div>
                <FieldLabel>Amount (INR)</FieldLabel>
                <input autoFocus value={form.amount} type="number" placeholder="0.00"
                  onChange={e => upd({ amount:e.target.value })}
                  style={{ ...INPUT_STYLE, fontSize:28, fontFamily:"'DM Mono', monospace", fontWeight:700 }}/>
              </div>
              <div>
                <FieldLabel>Description</FieldLabel>
                <input value={form.desc} placeholder="What was this for?"
                  onChange={e => upd({ desc:e.target.value })}
                  onKeyDown={e => e.key === "Enter" && goStep2()}
                  style={INPUT_STYLE}/>
              </div>
              <div>
                <FieldLabel>Date</FieldLabel>
                <input value={form.date} type="date" onChange={e => upd({ date:e.target.value })} style={INPUT_STYLE}/>
              </div>
              <Btn onClick={goStep2} disabled={!form.amount || !form.desc}>Continue →</Btn>
            </div>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <div style={{ display:"flex", flexDirection:"column", gap:18, animation:"fadeIn 0.2s ease" }}>

              <div>
                <FieldLabel>Paid by</FieldLabel>
                <select value={form.paidBy} onChange={e => upd({ paidBy:e.target.value })} style={SELECT_STYLE}>
                  {allPeople.slice(0,15).map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>

              <PeopleChecklist
                allPeople={allPeople} selected={form.people}
                onToggle={handleToggle} label="Split among" maxPeople={15}
              />

              {/* Add new person inline */}
              <div style={{ display:"flex", gap:8 }}>
                <input value={newPerson} onChange={e => setNewPerson(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleAddNew()}
                  placeholder="Add new person by name…"
                  style={{ ...INPUT_STYLE, flex:1, fontSize:13 }}/>
                <Btn small onClick={handleAddNew} disabled={!newPerson.trim()}>Add</Btn>
              </div>

              {/* Split mode */}
              <div>
                <FieldLabel>Split mode</FieldLabel>
                <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                  {SPLIT_MODES.map(m => (
                    <div key={m} onClick={() => handleModeChange(m)} style={{
                      padding:"6px 14px", borderRadius:8, fontSize:13, cursor:"pointer",
                      border:`1px solid ${form.splitMode===m ? T.teal : T.border}`,
                      background: form.splitMode===m ? T.tealLight : "transparent",
                      color: form.splitMode===m ? T.teal : T.muted,
                      transition:"all 0.15s", fontWeight: form.splitMode===m ? 500 : 400,
                    }}>{m}</div>
                  ))}
                </div>
                <div style={{ fontSize:11, color:T.muted, marginTop:5 }}>
                  {form.splitMode==="Equal"      && "Total divided evenly."}
                  {form.splitMode==="Unequal"    && "Enter exact amount per person."}
                  {form.splitMode==="Percentage" && "Enter % per person — must total 100%."}
                  {form.splitMode==="Shares"     && "Set ratio e.g. 1, 2, 1 — proportional."}
                </div>
              </div>

              {/* Split table */}
              {form.people.length > 0 && (
                <div style={{ background:T.tealLight, borderRadius:12, padding:"14px 16px" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                    <div style={{ fontSize:12, color:T.teal, fontWeight:500 }}>
                      {form.splitMode==="Equal" ? "Auto-calculated" : form.splitMode==="Percentage" ? "Enter %" : form.splitMode==="Shares" ? "Enter shares" : "Enter amounts (INR)"}
                    </div>
                    {!validity.ok && validity.msg && <span style={{ fontSize:11, color:T.coral, fontFamily:"'DM Mono', monospace" }}>{validity.msg}</span>}
                    {validity.ok && form.splitMode !== "Equal" && <span style={{ fontSize:11, color:T.teal }}>✓ valid</span>}
                  </div>

                  {form.people.map((p, idx) => (
                    <div key={p} style={{
                      display:"grid", gridTemplateColumns: form.splitMode==="Equal" ? "1fr auto" : "1fr 90px 70px",
                      gap:8, alignItems:"center", padding:"7px 0",
                      borderBottom: idx < form.people.length-1 ? `1px solid ${T.teal}22` : "none",
                    }}>
                      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                        <Avatar name={p} size={24}/>
                        <span style={{ fontSize:13, color:T.text, fontWeight: p==="You" ? 500 : 400 }}>{p}</span>
                        {p === form.paidBy && <Tag label="paid" color={T.teal}/>}
                      </div>
                      {form.splitMode === "Equal" ? (
                        <span style={{ fontFamily:"'DM Mono', monospace", fontSize:13, color:T.teal, textAlign:"right" }}>
                          {resolved[p] ? fmtRupee(resolved[p]) : "—"}
                        </span>
                      ) : (
                        <>
                          <input type="number" min="0" step={form.splitMode==="Percentage" ? "0.1" : "1"}
                            value={form.splitInputs[p] ?? ""}
                            onChange={e => upd({ splitInputs:{ ...form.splitInputs, [p]: e.target.value } })}
                            style={{ width:"100%", padding:"5px 8px", borderRadius:6, textAlign:"right",
                              border:`1px solid ${validity.ok ? T.teal+"66" : T.coral+"66"}`,
                              background:"#fff", fontSize:13, fontFamily:"'DM Mono', monospace", color:T.text }}/>
                          <span style={{ fontFamily:"'DM Mono', monospace", fontSize:12, color:T.teal, textAlign:"right" }}>
                            {resolved[p] ? fmtRupee(resolved[p]) : "—"}
                          </span>
                        </>
                      )}
                    </div>
                  ))}

                  {form.splitMode !== "Equal" && (
                    <div style={{ display:"flex", justifyContent:"space-between", marginTop:8, paddingTop:8, borderTop:`1px solid ${T.teal}44` }}>
                      <span style={{ fontSize:12, color:T.muted }}>Total {form.splitMode==="Percentage" ? "%" : form.splitMode==="Shares" ? "shares" : ""}</span>
                      <span style={{ fontFamily:"'DM Mono', monospace", fontSize:13, fontWeight:600, color: validity.ok ? T.teal : T.coral }}>
                        {form.splitMode==="Unequal"    && `${fmtRupee(splitSum)} / ${fmtRupee(total)}`}
                        {form.splitMode==="Percentage" && `${splitSum.toFixed(1)}% / 100%`}
                        {form.splitMode==="Shares"     && `${splitSum} shares`}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <div style={{ display:"flex", gap:10 }}>
                <Btn variant="ghost" onClick={() => setStep(1)}>Back</Btn>
                <Btn onClick={goStep3} disabled={!form.people.length || !validity.ok} style={{ flex:1 }}>Add Details →</Btn>
              </div>
            </div>
          )}

          {/* Step 3 */}
          {step === 3 && (
            <div style={{ display:"flex", flexDirection:"column", gap:16, animation:"fadeIn 0.2s ease" }}>
              <div>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
                  <FieldLabel>Category</FieldLabel>
                  {aiState==="loading" && (
                    <div style={{ display:"flex", alignItems:"center", gap:5, fontSize:11, color:T.teal }}>
                      <div style={{ width:10, height:10, borderRadius:"50%", border:`1.5px solid ${T.teal}`, borderTopColor:"transparent", animation:"spin 0.8s linear infinite" }}/>
                      AI suggesting…
                    </div>
                  )}
                  {aiState==="done" && form.category && <Tag label="AI suggested" color={T.teal}/>}
                </div>
                <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
                  {CATEGORIES.map(c => (
                    <div key={c} onClick={() => upd({ category:c })} style={{
                      padding:"5px 12px", borderRadius:6, fontSize:12, cursor:"pointer",
                      border:`1px solid ${form.category===c ? (CAT_COLORS[c]||T.teal) : T.border}`,
                      background: form.category===c ? (CAT_COLORS[c]||T.teal)+"22" : "transparent",
                      color: form.category===c ? (CAT_COLORS[c]||T.teal) : T.muted, transition:"all 0.15s",
                    }}>{CAT_ICONS[c]} {c}</div>
                  ))}
                </div>
              </div>

              <div>
                <FieldLabel>Notes (optional)</FieldLabel>
                <textarea value={form.notes} rows={2} placeholder="Any context or notes…"
                  onChange={e => upd({ notes:e.target.value })}
                  style={{ ...INPUT_STYLE, resize:"none", lineHeight:1.5 }}/>
              </div>

              {/* Summary */}
              <div style={{ background:T.sand, borderRadius:12, padding:"16px 18px" }}>
                <div style={{ fontFamily:"'DM Mono', monospace", fontSize:10, color:T.muted, marginBottom:6, letterSpacing:"0.08em" }}>SUMMARY</div>
                <div style={{ fontSize:15, fontWeight:500 }}>{form.desc}</div>
                <div style={{ fontFamily:"'DM Mono', monospace", fontSize:26, fontWeight:700, margin:"4px 0" }}>{fmtRupee(total)}</div>
                <div style={{ fontSize:12, color:T.muted, marginBottom:12 }}>
                  {fmtDate(form.date)} · Paid by {form.paidBy} · {form.splitMode}{form.category && ` · ${form.category}`}
                </div>
                <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                  {form.people.map(p => (
                    <div key={p} style={{ display:"flex", alignItems:"center", gap:6, background:"#fff", borderRadius:8, padding:"5px 10px", border:`1px solid ${T.border}`, fontSize:12 }}>
                      <Avatar name={p} size={18}/>
                      <span>{p}</span>
                      <span style={{ fontFamily:"'DM Mono', monospace", color:T.teal }}>{resolved[p] ? fmtRupee(resolved[p]) : "—"}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display:"flex", gap:10 }}>
                <Btn variant="ghost" onClick={() => setStep(2)}>Back</Btn>
                <Btn variant="coral" onClick={submit} style={{ flex:1 }}>{isEdit ? "Save Changes ✓" : "Save Expense ✓"}</Btn>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
