// ─── EXPENSE MODAL — PREMIUM ─────────────────────────────────────
import { useState } from "react"
import { T, INPUT_STYLE, SELECT_STYLE } from "../theme"
import { CATEGORIES, SPLIT_MODES, CAT_COLORS, CAT_ICONS } from "../constants"
import { buildEqualAmounts, resolveAmounts, splitValid, buildInitInputs, fmtRupee, fmtDate } from "../helpers"
import { Btn, FieldLabel, Tag, Avatar, Spinner } from "../components/primitives"
import { PeopleChecklist } from "../components/PeopleChecklist"

export function ExpenseModal({ onClose, onSave, existing = null, allPeople, onAddPerson }) {
  const isEdit = !!existing

  const [step, setStep] = useState(1)
  const [form, setForm] = useState(() => {
    if (existing) return {
      amount: String(existing.amount), desc: existing.desc, date: existing.date,
      paidBy: existing.paidBy, splitMode: existing.splitMode,
      people: [...existing.people],
      splitInputs: buildInitInputs(existing.splitMode, existing.people, existing.splitAmounts, existing.amount),
      category: existing.category, notes: existing.notes || "",
    }
    return {
      amount: "", desc: "", date: new Date().toISOString().split("T")[0],
      paidBy: "You", splitMode: "Equal", people: ["You"], splitInputs: {},
      category: "", notes: "",
    }
  })

  const [aiState, setAi] = useState("idle")
  const upd   = patch => setForm(f => ({ ...f, ...patch }))
  const total = parseFloat(form.amount) || 0

  function handleModeChange(mode) {
    const n = form.people.length
    let inputs
    if (mode === "Equal")      inputs = buildEqualAmounts(form.people, total)
    else if (mode === "Percentage") inputs = Object.fromEntries(form.people.map((p, i) => [p, i === n-1 ? parseFloat((100 - Math.floor(100/n)*(n-1)).toFixed(1)) : Math.floor(100/n)]))
    else if (mode === "Shares")     inputs = Object.fromEntries(form.people.map(p => [p, 1]))
    else                            inputs = buildEqualAmounts(form.people, total)
    upd({ splitMode: mode, splitInputs: inputs })
  }

  function rebuildInputs(newPeople, mode) {
    const n = newPeople.length
    let inputs
    if (mode === "Equal")      inputs = buildEqualAmounts(newPeople, total)
    else if (mode === "Percentage") inputs = Object.fromEntries(newPeople.map((p, i) => [p, i === n-1 ? parseFloat((100 - Math.floor(100/n)*(n-1)).toFixed(1)) : Math.floor(100/n)]))
    else if (mode === "Shares")     inputs = Object.fromEntries(newPeople.map(p => [form.splitInputs[p] ?? 1]))
    else                            inputs = Object.fromEntries(newPeople.map(p => [p, form.splitInputs[p] ?? 0]))
    upd({ people: newPeople, splitInputs: inputs })
  }

  function handleToggle(name) {
    const newPeople = form.people.includes(name)
      ? form.people.filter(p => p !== name) : [...form.people, name]
    rebuildInputs(newPeople, form.splitMode)
  }
  function handleAddPerson(name) { onAddPerson(name) }

  function simulateOllama() {
    setAi("loading")
    setTimeout(() => {
      const d = form.desc.toLowerCase()
      const cat =
        d.includes("uber")||d.includes("ola")||d.includes("metro")||d.includes("cab") ? "Transport"
        : d.includes("zomato")||d.includes("swiggy")||d.includes("dinner")||d.includes("coffee")||d.includes("restaurant")||d.includes("lunch") ? "Food"
        : d.includes("netflix")||d.includes("movie")||d.includes("prime")||d.includes("hotstar") ? "Entertainment"
        : d.includes("grocer")||d.includes("d-mart")||d.includes("bigbasket") ? "Groceries"
        : d.includes("electric")||d.includes("gas")||d.includes("water")||d.includes("bill")||d.includes("internet") ? "Utilities"
        : d.includes("flight")||d.includes("hotel")||d.includes("trip")||d.includes("travel") ? "Travel"
        : d.includes("doctor")||d.includes("gym")||d.includes("medicine") ? "Health" : "Other"
      const suggestedTags = []
      if (d.includes("trip")||d.includes("flight")||d.includes("travel")) suggestedTags.push("Trip")
      if (d.includes("cab")||d.includes("uber")) suggestedTags.push("Cab")
      if (d.includes("zomato")||d.includes("swiggy")||d.includes("delivery")) suggestedTags.push("Delivery")
      upd({ category: cat, tags: suggestedTags.slice(0, 3) })
      setAi("done")
    }, 1200)
  }

  function goToStep2() {
    if (!form.amount || !form.desc) return
    if (form.splitMode === "Equal") upd({ splitInputs: buildEqualAmounts(form.people, total) })
    setStep(2)
  }
  function goToStep3() {
    if (form.people.length === 0) return
    simulateOllama(); setStep(3)
  }

  function submit() {
    if (!form.amount || !form.desc || form.people.length === 0) return
    const splitAmounts = resolveAmounts(form.splitMode, form.people, form.splitInputs, total)
    onSave({
      id: existing?.id ?? null, date: form.date, desc: form.desc, amount: total,
      paidBy: form.paidBy, splitMode: form.splitMode, people: form.people,
      splitAmounts, category: form.category || "Other",
      tags: form.tags || existing?.tags || [], notes: form.notes,
    })
    onClose()
  }

  const validity = splitValid(form.splitMode, form.people, form.splitInputs, total)
  const resolved = resolveAmounts(form.splitMode, form.people, form.splitInputs, total)
  const splitSum = form.people.reduce((s, p) => s + (parseFloat(form.splitInputs[p]) || 0), 0)

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 200,
      background: "rgba(10,25,40,0.55)",
      backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <div style={{
        background: T.gradCard, backdropFilter: T.glass,
        borderRadius: 22, width: 520, maxHeight: "94vh", overflowY: "auto",
        boxShadow: T.shadowXl, animation: "scaleIn 0.25s ease",
        border: `1px solid ${T.borderLight}`,
      }}>
        {/* Header */}
        <div style={{ padding: "24px 28px 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontFamily: T.fontSerif, fontSize: 21, fontWeight: 700, color: T.text, letterSpacing: "-0.03em" }}>
            {isEdit ? "Edit Expense" : "Add Expense"}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ display: "flex", gap: 6 }}>
              {[1, 2, 3].map(s => (
                <div key={s} style={{
                  width: step === s ? 22 : 8, height: 8, borderRadius: 4,
                  background: step > s ? T.gradTeal : step === s ? T.teal : T.borderLight,
                  transition: "all 0.4s cubic-bezier(0.4,0,0.2,1)",
                  boxShadow: step === s ? `0 0 8px ${T.teal}30` : "none",
                }}/>
              ))}
            </div>
            <div onClick={onClose} style={{
              cursor: "pointer", color: T.muted, fontSize: 18, padding: "4px 8px",
              borderRadius: T.radiusXs, transition: "background 0.15s",
            }}
              onMouseEnter={e => e.currentTarget.style.background = T.sandLight}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >✕</div>
          </div>
        </div>

        <div style={{ padding: "22px 28px 28px" }}>

          {/* STEP 1 */}
          {step === 1 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 18, animation: "fadeIn 0.2s ease" }}>
              <div>
                <FieldLabel>Amount (INR)</FieldLabel>
                <input autoFocus value={form.amount} type="number" placeholder="0.00"
                  onChange={e => upd({ amount: e.target.value })}
                  style={{ ...INPUT_STYLE, fontSize: 32, fontFamily: T.fontMono, fontWeight: 700, letterSpacing: "-0.02em" }}/>
              </div>
              <div>
                <FieldLabel>Description</FieldLabel>
                <input value={form.desc} placeholder="What was this for?"
                  onChange={e => upd({ desc: e.target.value })}
                  onKeyDown={e => e.key === "Enter" && goToStep2()} style={INPUT_STYLE}/>
              </div>
              <div>
                <FieldLabel>Date</FieldLabel>
                <input value={form.date} type="date"
                  onChange={e => upd({ date: e.target.value })} style={INPUT_STYLE}/>
              </div>
              <Btn onClick={goToStep2} disabled={!form.amount || !form.desc}>Continue →</Btn>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20, animation: "fadeIn 0.2s ease" }}>
              <div>
                <FieldLabel>Paid by</FieldLabel>
                <select value={form.paidBy} onChange={e => upd({ paidBy: e.target.value })}
                  style={{ ...SELECT_STYLE, width: "100%" }}>
                  {allPeople.slice(0, 15).map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>

              <PeopleChecklist allPeople={allPeople} selected={form.people}
                onToggle={handleToggle} onAddPerson={handleAddPerson} label="Split among"/>

              <div>
                <FieldLabel>Split mode</FieldLabel>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
                  {SPLIT_MODES.map(m => (
                    <div key={m} onClick={() => handleModeChange(m)} style={{
                      padding: "7px 16px", borderRadius: 20, fontSize: 13, cursor: "pointer",
                      border: `1.5px solid ${form.splitMode === m ? T.teal : T.borderLight}`,
                      background: form.splitMode === m ? `linear-gradient(135deg, ${T.tealLight} 0%, #F0FAF8 100%)` : "rgba(255,255,255,0.5)",
                      color: form.splitMode === m ? T.teal : T.muted,
                      fontWeight: form.splitMode === m ? 600 : 400,
                      transition: "all 0.2s",
                      boxShadow: form.splitMode === m ? `0 2px 8px ${T.teal}15` : "none",
                    }}>{m}</div>
                  ))}
                </div>
                <div style={{ fontSize: 11, color: T.muted, fontFamily: T.fontMono }}>
                  {form.splitMode === "Equal" && "Divide total evenly."}
                  {form.splitMode === "Unequal" && "Enter exact amount each person owes."}
                  {form.splitMode === "Percentage" && "Enter % per person — must total 100%."}
                  {form.splitMode === "Shares" && "Set ratio (e.g. 1, 2, 1) — proportional."}
                </div>
              </div>

              {form.people.length > 0 && (
                <SplitTable splitMode={form.splitMode} people={form.people} paidBy={form.paidBy}
                  inputs={form.splitInputs} resolved={resolved} validity={validity} splitSum={splitSum}
                  total={total} onInputChange={(person, val) => upd({ splitInputs: { ...form.splitInputs, [person]: val } })}/>
              )}

              <div style={{ display: "flex", gap: 10 }}>
                <Btn variant="ghost" onClick={() => setStep(1)}>Back</Btn>
                <Btn onClick={goToStep3} disabled={form.people.length === 0 || !validity.ok} style={{ flex: 1 }}>
                  Add Details →
                </Btn>
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 18, animation: "fadeIn 0.2s ease" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <FieldLabel>Category</FieldLabel>
                  {aiState === "loading" && (
                    <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: T.teal }}>
                      <Spinner size={10}/> AI suggesting…
                    </div>
                  )}
                  {aiState === "done" && form.category && <Tag label="AI suggested" color={T.teal}/>}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {CATEGORIES.map(c => (
                    <div key={c} onClick={() => upd({ category: c })} style={{
                      padding: "6px 14px", borderRadius: 20, fontSize: 12, cursor: "pointer",
                      border: `1.5px solid ${form.category === c ? (CAT_COLORS[c] || T.teal) : T.borderLight}`,
                      background: form.category === c ? `${(CAT_COLORS[c] || T.teal)}15` : "rgba(255,255,255,0.5)",
                      color: form.category === c ? (CAT_COLORS[c] || T.teal) : T.muted,
                      fontWeight: form.category === c ? 600 : 400,
                      transition: "all 0.15s",
                    }}>{CAT_ICONS[c]} {c}</div>
                  ))}
                </div>
              </div>

              <div>
                <FieldLabel>Tags (Comma separated to add)</FieldLabel>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
                  {(form.tags || []).map(t => (
                    <Tag key={t} label={t + "  ×"} color={T.teal} style={{ cursor: "pointer" }}
                      onClick={() => upd({ tags: form.tags.filter(x => x !== t) })}/>
                  ))}
                </div>
                <input type="text" placeholder="e.g. Vacation, Office"
                  onKeyDown={e => {
                    if (e.key === "Enter" || e.key === ",") {
                      e.preventDefault()
                      const newTag = e.target.value.trim()
                      if (newTag && !form.tags.includes(newTag)) upd({ tags: [...form.tags, newTag] })
                      e.target.value = ""
                    }
                  }}
                  style={{ ...INPUT_STYLE, padding: "9px 14px", fontSize: 13 }}/>
              </div>

              <div>
                <FieldLabel>Notes (optional)</FieldLabel>
                <textarea value={form.notes} rows={2} placeholder="Any context or notes…"
                  onChange={e => upd({ notes: e.target.value })}
                  style={{ ...INPUT_STYLE, resize: "none", lineHeight: 1.5 }}/>
              </div>

              {/* Summary */}
              <div style={{
                background: `linear-gradient(135deg, ${T.sand} 0%, ${T.sandLight} 100%)`,
                borderRadius: T.radiusSm, padding: "18px 20px",
                border: `1px solid ${T.borderLight}`,
              }}>
                <div style={{ fontFamily: T.fontMono, fontSize: 10, color: T.muted, marginBottom: 8, letterSpacing: "0.1em", fontWeight: 500 }}>SUMMARY</div>
                <div style={{ fontSize: 15, fontWeight: 600 }}>{form.desc}</div>
                <div style={{ fontFamily: T.fontMono, fontSize: 28, fontWeight: 700, margin: "6px 0", letterSpacing: "-0.02em" }}>{fmtRupee(total)}</div>
                <div style={{ fontSize: 12, color: T.muted, marginBottom: 14 }}>
                  {fmtDate(form.date)} · Paid by {form.paidBy} · {form.splitMode} split
                  {form.category && ` · ${form.category}`}
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {form.people.map(p => (
                    <div key={p} style={{
                      display: "flex", alignItems: "center", gap: 8,
                      background: "rgba(255,255,255,0.8)", borderRadius: T.radiusSm,
                      padding: "6px 12px", border: `1px solid ${T.borderLight}`,
                      fontSize: 12, backdropFilter: "blur(4px)",
                    }}>
                      <Avatar name={p} size={20}/>
                      <span style={{ fontWeight: p === "You" ? 600 : 400 }}>{p}</span>
                      <span style={{ fontFamily: T.fontMono, color: T.teal, fontWeight: 500 }}>
                        {resolved[p] ? fmtRupee(resolved[p]) : "—"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <Btn variant="ghost" onClick={() => setStep(2)}>Back</Btn>
                <Btn variant="coral" onClick={submit} style={{ flex: 1 }}>
                  {isEdit ? "Save Changes ✓" : "Save Expense ✓"}
                </Btn>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── SPLIT TABLE ──────────────────────────────────────────────────
function SplitTable({ splitMode, people, paidBy, inputs, resolved, validity, splitSum, total, onInputChange }) {
  return (
    <div style={{
      background: `linear-gradient(135deg, ${T.tealLight} 0%, #F0FAF8 100%)`,
      borderRadius: T.radiusSm, padding: "16px 18px",
      border: `1px solid ${T.teal}15`,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div style={{ fontSize: 12, color: T.teal, fontWeight: 600 }}>
          {splitMode === "Equal" ? "Auto-calculated (equal)" : splitMode === "Percentage" ? "Enter % each person owes" : splitMode === "Shares" ? "Enter shares (ratio)" : "Enter exact amounts (INR)"}
        </div>
        {!validity.ok && validity.msg && <span style={{ fontSize: 11, color: T.coral, fontFamily: T.fontMono }}>{validity.msg}</span>}
        {validity.ok && splitMode !== "Equal" && <span style={{ fontSize: 11, color: T.teal }}>✓ balanced</span>}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: splitMode === "Equal" ? "1fr auto" : "1fr 90px 70px", gap: 8, paddingBottom: 8, borderBottom: `1px solid ${T.teal}20`, marginBottom: 6 }}>
        <span style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.08em", fontFamily: T.fontMono }}>Person</span>
        {splitMode !== "Equal" && <span style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.08em", textAlign: "right", fontFamily: T.fontMono }}>{splitMode === "Percentage" ? "%" : splitMode === "Shares" ? "Shares" : "INR"}</span>}
        <span style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.08em", textAlign: "right", fontFamily: T.fontMono }}>= INR</span>
      </div>

      {people.map((p, idx) => (
        <div key={p} style={{
          display: "grid", gridTemplateColumns: splitMode === "Equal" ? "1fr auto" : "1fr 90px 70px",
          gap: 8, alignItems: "center", padding: "8px 0",
          borderBottom: idx < people.length - 1 ? `1px solid ${T.teal}15` : "none",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Avatar name={p} size={24}/>
            <span style={{ fontSize: 13, color: T.text, fontWeight: p === "You" ? 600 : 400 }}>{p}</span>
            {p === paidBy && <Tag label="paid" color={T.teal}/>}
          </div>
          {splitMode === "Equal" ? (
            <span style={{ fontFamily: T.fontMono, fontSize: 13, color: T.teal, textAlign: "right", fontWeight: 500 }}>
              {resolved[p] ? fmtRupee(resolved[p]) : "—"}
            </span>
          ) : (
            <>
              <input type="number" min="0" step={splitMode === "Percentage" ? "0.1" : "1"}
                value={inputs[p] ?? ""} onChange={e => onInputChange(p, e.target.value)}
                style={{
                  width: "100%", padding: "6px 10px", borderRadius: T.radiusXs, textAlign: "right",
                  border: `1.5px solid ${validity.ok ? T.teal + "44" : T.coral + "44"}`,
                  background: "rgba(255,255,255,0.8)", fontSize: 13, fontFamily: T.fontMono, color: T.text,
                }}/>
              <span style={{ fontFamily: T.fontMono, fontSize: 12, color: T.teal, textAlign: "right", fontWeight: 500 }}>
                {resolved[p] ? fmtRupee(resolved[p]) : "—"}
              </span>
            </>
          )}
        </div>
      ))}

      {splitMode !== "Equal" && (
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, paddingTop: 10, borderTop: `1px solid ${T.teal}30` }}>
          <span style={{ fontSize: 12, color: T.muted }}>Total</span>
          <span style={{ fontFamily: T.fontMono, fontSize: 13, fontWeight: 700, color: validity.ok ? T.teal : T.coral }}>
            {splitMode === "Unequal" && `${fmtRupee(splitSum)} / ${fmtRupee(total)}`}
            {splitMode === "Percentage" && `${splitSum.toFixed(1)}% / 100%`}
            {splitMode === "Shares" && `${splitSum} shares`}
          </span>
        </div>
      )}
    </div>
  )
}
