// ─── PEOPLE CHECKLIST ────────────────────────────────────────────
// Scrollable checkbox list. Used in ExpenseModal (split among).
// Handles up to MAX_PEOPLE (15). Add-new-person inline.

import { useState } from "react"
import { T, INPUT_STYLE } from "../theme"
import { Avatar, FieldLabel, Btn } from "./primitives"

const MAX_PEOPLE = 15

export function PeopleChecklist({ allPeople, selected, onToggle, onAddPerson, label = "Split among" }) {
  const [newPerson, setNewPerson] = useState("")
  const eligible = allPeople.slice(0, MAX_PEOPLE)

  function handleAdd() {
    const name = newPerson.trim()
    if (!name || allPeople.includes(name)) return
    onAddPerson(name)
    onToggle(name) // auto-select when added
    setNewPerson("")
  }

  return (
    <div>
      <FieldLabel>{label} ({selected.length} selected)</FieldLabel>

      {/* Scrollable list */}
      <div style={{
        border: `1px solid ${T.border}`, borderRadius: 10,
        maxHeight: 224, overflowY: "auto", background: T.bg, marginBottom: 8,
      }}>
        {eligible.map((p, i) => {
          const checked = selected.includes(p)
          return (
            <div key={p} onClick={() => onToggle(p)} style={{
              display: "flex", alignItems: "center", gap: 10, padding: "9px 14px",
              borderBottom: i < eligible.length - 1 ? `1px solid ${T.border}` : "none",
              cursor: "pointer", transition: "background 0.1s",
              background: checked ? T.coralLight : "transparent",
            }}>
              {/* Checkbox */}
              <div style={{
                width: 18, height: 18, borderRadius: 5, flexShrink: 0,
                border: `1.5px solid ${checked ? T.coral : T.border}`,
                background: checked ? T.coral : "#fff",
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.15s",
              }}>
                {checked && <span style={{ color: "#fff", fontSize: 11, lineHeight: 1 }}>✓</span>}
              </div>
              <Avatar name={p} size={26}/>
              <span style={{ fontSize: 13, color: checked ? T.coral : T.text, fontWeight: checked ? 500 : 400, flex: 1 }}>
                {p}
              </span>
            </div>
          )
        })}
        {allPeople.length > MAX_PEOPLE && (
          <div style={{ padding: "8px 14px", fontSize: 11, color: T.muted, borderTop: `1px solid ${T.border}`, background: T.sand }}>
            Showing {MAX_PEOPLE} of {allPeople.length} people
          </div>
        )}
        {allPeople.length === 0 && (
          <div style={{ padding: "16px", fontSize: 13, color: T.muted, textAlign: "center" }}>
            No people added yet. Add someone below.
          </div>
        )}
      </div>

      {/* Add new person inline */}
      <div style={{ display: "flex", gap: 8 }}>
        <input value={newPerson}
          onChange={e => setNewPerson(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleAdd()}
          placeholder="Add new person by name…"
          style={{ ...INPUT_STYLE, flex: 1, fontSize: 13, padding: "7px 10px" }}/>
        <Btn small onClick={handleAdd} disabled={!newPerson.trim()}>Add</Btn>
      </div>
    </div>
  )
}
