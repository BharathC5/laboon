// ─── PEOPLE CHECKLIST — PREMIUM ──────────────────────────────────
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
    onToggle(name)
    setNewPerson("")
  }

  return (
    <div>
      <FieldLabel>{label} ({selected.length} selected)</FieldLabel>

      <div style={{
        border: `1.5px solid ${T.borderLight}`, borderRadius: T.radiusSm,
        maxHeight: 224, overflowY: "auto",
        background: "rgba(255,255,255,0.5)", backdropFilter: "blur(4px)",
        marginBottom: 8,
      }}>
        {eligible.map((p, i) => {
          const checked = selected.includes(p)
          return (
            <div key={p} onClick={() => onToggle(p)} style={{
              display: "flex", alignItems: "center", gap: 10, padding: "10px 14px",
              borderBottom: i < eligible.length - 1 ? `1px solid ${T.borderLight}` : "none",
              cursor: "pointer",
              transition: "all 0.15s",
              background: checked ? `linear-gradient(135deg, ${T.teal}08 0%, ${T.teal}04 100%)` : "transparent",
            }}>
              <div style={{
                width: 20, height: 20, borderRadius: 6, flexShrink: 0,
                border: `2px solid ${checked ? T.teal : T.border}`,
                background: checked ? T.gradTeal : "rgba(255,255,255,0.8)",
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.2s cubic-bezier(0.4,0,0.2,1)",
                boxShadow: checked ? `0 2px 8px ${T.teal}25` : "none",
              }}>
                {checked && <span style={{ color: "#fff", fontSize: 11, lineHeight: 1, fontWeight: 700 }}>✓</span>}
              </div>
              <Avatar name={p} size={26}/>
              <span style={{
                fontSize: 13, color: checked ? T.teal : T.text,
                fontWeight: checked ? 600 : 400, flex: 1,
                transition: "color 0.15s",
              }}>
                {p}
              </span>
            </div>
          )
        })}
        {allPeople.length > MAX_PEOPLE && (
          <div style={{ padding: "8px 14px", fontSize: 11, color: T.muted, borderTop: `1px solid ${T.borderLight}`, background: T.sandLight }}>
            Showing {MAX_PEOPLE} of {allPeople.length} people
          </div>
        )}
        {allPeople.length === 0 && (
          <div style={{ padding: "20px", fontSize: 13, color: T.muted, textAlign: "center" }}>
            No people added yet. Add someone below.
          </div>
        )}
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <input value={newPerson}
          onChange={e => setNewPerson(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleAdd()}
          placeholder="Add new person…"
          style={{ ...INPUT_STYLE, flex: 1, fontSize: 13, padding: "8px 12px" }}/>
        <Btn small onClick={handleAdd} disabled={!newPerson.trim()}>Add</Btn>
      </div>
    </div>
  )
}
