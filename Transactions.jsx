// Transactions.jsx
import { useState } from "react"
import { T } from "./theme.js"
import { CAT_COLORS, CAT_ICONS } from "./constants.js"
import { fmtRupee, fmtDate, fmtDateShort, toMonthKey, monthLabel, prevMonth, nextMonth, txnsForMonth, buildShareText } from "./helpers.js"
import { Card, SectionTitle, Btn, Tag, Avatar } from "./components.jsx"
import ExpenseModal from "./ExpenseModal.jsx"

const PAGE_SIZE = 10

export default function Transactions({ transactions, setTransactions, allPeople, onAddPerson }) {
  const [monthKey,   setMonthKey  ] = useState(() => toMonthKey(new Date()))
  const [catFilter,  setCatFilter ] = useState("All")
  const [showModal,  setShowModal ] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [expanded,   setExpanded  ] = useState(null)
  const [pageCount,  setPageCount ] = useState(1)
  const [copied,     setCopied    ] = useState(null)

  // All txns for the selected month
  const monthTxns = txnsForMonth(transactions, monthKey)

  // Then filter by category
  const filtered = catFilter === "All" ? monthTxns : monthTxns.filter(t => t.category === catFilter)

  // Paginate: show pageCount * PAGE_SIZE
  const visible  = filtered.slice(0, pageCount * PAGE_SIZE)
  const hasMore  = filtered.length > visible.length

  const cats = ["All", ...new Set(monthTxns.map(t => t.category))]

  // Month summary
  const monthTotal = monthTxns.reduce((s, t) => s + t.amount, 0)
  const txnCount   = monthTxns.length

  const isCurrentMonth = monthKey === toMonthKey(new Date())

  function handleSave(expense) {
    if (editTarget) setTransactions(prev => prev.map(t => t.id === expense.id ? expense : t))
    else setTransactions(prev => [expense, ...prev])
    // If the new expense's month differs from current view, navigate there
    const eMonth = expense.date.slice(0, 7)
    if (eMonth !== monthKey) setMonthKey(eMonth)
  }

  function shareExpense(t, e) {
    e.stopPropagation()
    const text = buildShareText(t)
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(t.id)
      setTimeout(() => setCopied(null), 2200)
    })
  }

  function changeMonth(key) {
    setMonthKey(key)
    setCatFilter("All")
    setPageCount(1)
    setExpanded(null)
  }

  return (
    <div style={{ animation:"fadeIn 0.3s ease" }}>

      {/* Header row */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <SectionTitle>Transactions</SectionTitle>
        <Btn onClick={() => { setEditTarget(null); setShowModal(true) }}>+ Add Expense</Btn>
      </div>

      {/* Month nav + summary */}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:18, flexWrap:"wrap", gap:12 }}>
        {/* Month prev / label / next */}
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          <button onClick={() => changeMonth(prevMonth(monthKey))} style={{ width:32, height:32, borderRadius:8, border:`1px solid ${T.border}`, background:"transparent", fontSize:16, color:T.muted, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>‹</button>
          <div style={{ fontFamily:"'Playfair Display', serif", fontSize:17, fontWeight:600, color:T.text, minWidth:140, textAlign:"center" }}>
            {monthLabel(monthKey)}
          </div>
          <button onClick={() => !isCurrentMonth && changeMonth(nextMonth(monthKey))} style={{ width:32, height:32, borderRadius:8, border:`1px solid ${T.border}`, background:"transparent", fontSize:16, color: isCurrentMonth ? T.mutedLight : T.muted, cursor: isCurrentMonth ? "not-allowed" : "pointer", display:"flex", alignItems:"center", justifyContent:"center", opacity: isCurrentMonth ? 0.4 : 1 }}>›</button>
          {!isCurrentMonth && (
            <button onClick={() => changeMonth(toMonthKey(new Date()))} style={{ fontSize:11, color:T.teal, background:"transparent", border:`1px solid ${T.teal}44`, borderRadius:6, padding:"4px 10px", cursor:"pointer" }}>
              This month
            </button>
          )}
        </div>

        {/* Month summary pill */}
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ background:T.sand, borderRadius:8, padding:"6px 14px", display:"flex", gap:14 }}>
            <span style={{ fontSize:12, color:T.muted }}>{txnCount} transactions</span>
            <span style={{ fontSize:12, color:T.border }}>|</span>
            <span style={{ fontFamily:"'DM Mono', monospace", fontSize:13, fontWeight:600, color:T.text }}>{fmtRupee(monthTotal)}</span>
          </div>
        </div>
      </div>

      {/* Category filter chips */}
      {cats.length > 1 && (
        <div style={{ display:"flex", gap:8, marginBottom:16, flexWrap:"wrap" }}>
          {cats.map(c => (
            <div key={c} onClick={() => { setCatFilter(c); setPageCount(1) }} style={{
              padding:"4px 14px", borderRadius:20, fontSize:12, cursor:"pointer",
              background: catFilter===c ? T.teal : T.card,
              color: catFilter===c ? "#fff" : T.muted,
              border:`1px solid ${catFilter===c ? T.teal : T.border}`,
              transition:"all 0.15s",
            }}>{c}</div>
          ))}
        </div>
      )}

      {/* Transaction list */}
      <Card style={{ padding:0, overflow:"hidden" }}>
        {visible.length === 0 && (
          <div style={{ padding:"48px", textAlign:"center", color:T.muted, fontSize:13 }}>
            <div style={{ fontSize:28, marginBottom:10 }}>🏖</div>
            {txnCount === 0 ? `No expenses in ${monthLabel(monthKey)} yet.` : "No transactions match this filter."}
          </div>
        )}

        {visible.map((t, i) => {
          const isOpen  = expanded === t.id
          const myShare = t.splitAmounts?.["You"] ?? null

          return (
            <div key={t.id} style={{ borderBottom: i < visible.length-1 ? `1px solid ${T.border}` : "none" }}>

              {/* Row */}
              <div onClick={() => setExpanded(isOpen ? null : t.id)} style={{
                padding:"13px 20px", display:"flex", justifyContent:"space-between", alignItems:"center",
                background: isOpen ? T.tealLight : "transparent", cursor:"pointer", transition:"background 0.15s",
              }}>
                <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                  <div style={{ width:38, height:38, borderRadius:10, flexShrink:0, background:(CAT_COLORS[t.category]||"#6B7A8D")+"1A", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 }}>
                    {CAT_ICONS[t.category]||"📌"}
                  </div>
                  <div>
                    <div style={{ fontSize:14, fontWeight:500, color:T.text }}>{t.desc}</div>
                    <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:3, flexWrap:"wrap" }}>
                      <span style={{ fontSize:11, color:T.muted, fontFamily:"'DM Mono', monospace" }}>{fmtDateShort(t.date)}</span>
                      <span style={{ color:T.border }}>·</span>
                      <span style={{ fontSize:11, color:T.muted }}>by {t.paidBy}</span>
                      <span style={{ color:T.border }}>·</span>
                      <Tag label={t.category} color={CAT_COLORS[t.category]||T.muted}/>
                    </div>
                  </div>
                </div>
                <div style={{ textAlign:"right", flexShrink:0, marginLeft:12 }}>
                  <div style={{ fontFamily:"'DM Mono', monospace", fontSize:15, fontWeight:700, color:T.text }}>{fmtRupee(t.amount)}</div>
                  {myShare !== null && (
                    <div style={{ fontSize:11, color:T.coral, marginTop:1 }}>your share {fmtRupee(myShare)}</div>
                  )}
                </div>
              </div>

              {/* Expanded breakdown */}
              {isOpen && (
                <div style={{ padding:"6px 20px 16px", background:T.tealLight, animation:"fadeIn 0.15s ease" }}>
                  <div style={{ fontFamily:"'DM Mono', monospace", fontSize:11, color:T.teal, marginBottom:10, fontWeight:500 }}>
                    {fmtDate(t.date)} · {t.splitMode} split · {fmtRupee(t.amount)} total
                  </div>
                  <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:12 }}>
                    {t.people.map(p => (
                      <div key={p} style={{ display:"flex", alignItems:"center", gap:7, padding:"6px 12px", background:T.card, borderRadius:8, border:`1px solid ${T.border}`, fontSize:13 }}>
                        <Avatar name={p} size={20}/>
                        <span style={{ fontWeight: p==="You" ? 500 : 400, color:T.text }}>{p}</span>
                        <span style={{ fontFamily:"'DM Mono', monospace", color:T.muted, fontSize:12 }}>{t.splitAmounts?.[p] != null ? fmtRupee(t.splitAmounts[p]) : "—"}</span>
                        {p === t.paidBy && <Tag label="paid" color={T.teal}/>}
                      </div>
                    ))}
                  </div>
                  {t.notes && <div style={{ fontSize:12, color:T.muted, fontStyle:"italic", marginBottom:10 }}>"{t.notes}"</div>}
                  <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                    <Btn small onClick={e => { e.stopPropagation(); setEditTarget(t); setShowModal(true) }}>✎ Edit</Btn>
                    <Btn small variant="danger" onClick={e => { e.stopPropagation(); setTransactions(prev => prev.filter(x => x.id !== t.id)); setExpanded(null) }}>✕ Delete</Btn>
                    <Btn small variant="ghost" onClick={e => shareExpense(t, e)}>
                      {copied === t.id ? "✓ Copied!" : "⬆ Share"}
                    </Btn>
                  </div>
                </div>
              )}
            </div>
          )
        })}

        {/* Load more / show count footer */}
        {(hasMore || filtered.length > 0) && (
          <div style={{ padding:"12px 20px", borderTop:`1px solid ${T.border}`, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <span style={{ fontSize:12, color:T.muted }}>
              Showing {visible.length} of {filtered.length} transactions
            </span>
            {hasMore && (
              <Btn small variant="ghost" onClick={() => setPageCount(p => p + 1)}>
                Load more ({filtered.length - visible.length} remaining)
              </Btn>
            )}
          </div>
        )}
      </Card>

      {showModal && (
        <ExpenseModal
          onClose={() => { setShowModal(false); setEditTarget(null) }}
          onSave={handleSave}
          existing={editTarget}
          allPeople={allPeople}
          onAddPerson={onAddPerson}
        />
      )}
    </div>
  )
}
