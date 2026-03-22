// ─── TRANSACTIONS VIEW ───────────────────────────────────────────
import { useState, useMemo } from "react"
import { invoke } from "@tauri-apps/api/core"
import { open } from "@tauri-apps/plugin-dialog"
import * as XLSX from "xlsx"
import { T } from "../theme"
import { CAT_COLORS, CAT_ICONS } from "../constants"
import { filterByPeriod, groupByMonth, fmtRupee, fmtDate, fmtDateShort, buildShareText, calcNetBalance } from "../helpers"
import { Card, Btn, SectionTitle, Tag, Avatar, EmptyState } from "../components/primitives"
import { PeriodPicker } from "../components/PeriodPicker"
import { ExpenseModal } from "../modals/ExpenseModal"

const PAGE_SIZE = 10

export function Transactions({ transactions, onSaveExpense, onDeleteExpense, allPeople, onAddPerson, settlements }) {
  const [period,     setPeriod    ] = useState("30d")
  const [customFrom, setCustomFrom] = useState("")
  const [customTo,   setCustomTo  ] = useState("")
  const [catFilter,  setCatFilter ] = useState("All")
  const [showModal,  setShowModal ] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [expanded,   setExpanded  ] = useState(null)
  const [visibleN,   setVisibleN  ] = useState(PAGE_SIZE)
  const [copied,     setCopied    ] = useState(null)
  const [exportMsg,  setExportMsg ] = useState(null)   // { ok, text }
  const [exporting,  setExporting ] = useState(false)

  // ── Filters ─────────────────────────────────────────────────────
  const periodFiltered = useMemo(
    () => filterByPeriod(transactions, period, customFrom, customTo),
    [transactions, period, customFrom, customTo]
  )
  const catFiltered = useMemo(
    () => catFilter === "All" ? periodFiltered : periodFiltered.filter(t => t.category === catFilter),
    [periodFiltered, catFilter]
  )
  const availableCats = useMemo(
    () => ["All", ...new Set(periodFiltered.map(t => t.category))],
    [periodFiltered]
  )

  const visible = catFiltered.slice(0, visibleN)
  const groups  = groupByMonth(visible)
  const hasMore = visibleN < catFiltered.length

  // ── CRUD handlers ───────────────────────────────────────────────
  function handleSave(expense) {
    onSaveExpense(expense)
  }

  function handleDelete(t, e) {
    e.stopPropagation()
    onDeleteExpense(t.id)
    setExpanded(null)
  }

  function shareExpense(t, e) {
    e.stopPropagation()
    const text = buildShareText(t)
    navigator.clipboard.writeText(text).then(() => {
      setCopied(t.id)
      setTimeout(() => setCopied(null), 2200)
    })
  }

  function handlePeriodChange(p) { setPeriod(p); setVisibleN(PAGE_SIZE); setCatFilter("All") }
  function handleCatChange(c)    { setCatFilter(c); setVisibleN(PAGE_SIZE) }

  // ── Excel export ────────────────────────────────────────────────
  async function exportExcel() {
    setExporting(true)
    setExportMsg(null)
    try {
      const rows = transactions.map(t => ({
        Date:         t.date,
        Description:  t.desc,
        Amount:       t.amount,
        "Paid By":    t.paidBy,
        Category:     t.category,
        "Split Mode": t.splitMode,
        People:       Array.isArray(t.people) ? t.people.join(", ") : "",
        Notes:        t.notes || "",
      }))

      const ws = XLSX.utils.json_to_sheet(rows)
      // Column widths
      ws["!cols"] = [
        { wch: 12 }, { wch: 30 }, { wch: 12 }, { wch: 14 },
        { wch: 16 }, { wch: 12 }, { wch: 30 }, { wch: 24 },
      ]
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, "Expenses")

      // Balances sheet
      if (allPeople && settlements && allPeople.length > 1) {
        const others = allPeople.filter(p => p !== "You")
        const balData = [["Person", "Net Balance", "Status"]]
        others.forEach(person => {
          const net = calcNetBalance(person, transactions, settlements)
          const owes = net > 0
          const settled = Math.abs(net) < 1
          const status = settled ? "Settled" : owes ? "Owes You" : "You Owe"
          balData.push([person, Math.abs(net), status])
        })
        const wsBalances = XLSX.utils.aoa_to_sheet(balData)
        wsBalances["!cols"] = [{ wch: 16 }, { wch: 14 }, { wch: 14 }]
        XLSX.utils.book_append_sheet(wb, wsBalances, "Balances")
      }

      const raw  = XLSX.write(wb, { type: "array", bookType: "xlsx" })
      const b64  = btoa(String.fromCharCode(...new Uint8Array(raw)))
      const date = new Date().toISOString().split("T")[0].replace(/-/g, "")
      const filename = `lagoon_expenses_${date}.xlsx`

      const savedPath = await invoke("write_xlsx", { filename, data: b64 })
      setExportMsg({ ok: true, text: `Saved to: ${savedPath}` })
    } catch (err) {
      setExportMsg({ ok: false, text: `Export failed: ${err}` })
    } finally {
      setExporting(false)
      setTimeout(() => setExportMsg(null), 6000)
    }
  }

  // ── Import Logic ───────────────────────────────────────────────
  async function importExcel() {
    setExporting(true)
    setExportMsg(null)
    try {
      const selected = await open({
        multiple: false,
        filters: [{
          name: "Excel Files",
          extensions: ["xlsx", "xls"]
        }]
      })
      if (!selected) return

      const b64 = await invoke("read_file_base64", { path: selected })
      const binaryString = atob(b64)
      const bytes = new Uint8Array(binaryString.length)
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i)
      }

      const wb = XLSX.read(bytes, { type: "array" })
      const wsName = wb.SheetNames[0]
      const ws = wb.Sheets[wsName]
      const data = XLSX.utils.sheet_to_json(ws)

      let imported = 0
      for (const row of data) {
        if (!row.Date || !row.Amount || !row.Description) continue
        
        let people = []
        if (row.People) people = row.People.split(",").map(s => s.trim())
        if (people.length === 0) people = ["You"]

        let amount = parseFloat(row.Amount) || 0
        let splitAmounts = {}
        const perPerson = amount / people.length
        people.forEach(p => splitAmounts[p] = perPerson)

        const expense = {
          id:           null,
          date:         row.Date,
          desc:         row.Description,
          amount,
          paidBy:       row["Paid By"] || "You",
          splitMode:    row["Split Mode"] || "Equal",
          people,
          splitAmounts,
          category:     row.Category || "Other",
          tags:         [],
          notes:        row.Notes || "",
        }
        await onSaveExpense(expense)
        imported++
      }
      setExportMsg({ ok: true, text: `Imported ${imported} transactions.` })

    } catch (err) {
      setExportMsg({ ok: false, text: `Import failed: ${err}` })
    } finally {
      setExporting(false)
      setTimeout(() => setExportMsg(null), 6000)
    }
  }

  return (
    <div style={{ animation: "fadeIn 0.3s ease" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
        <SectionTitle>Transactions</SectionTitle>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn variant="ghost" small onClick={importExcel} disabled={exporting}>
            {exporting ? "Wait…" : "⬆ Import Excel"}
          </Btn>
          <Btn variant="ghost" small onClick={exportExcel} disabled={exporting || transactions.length === 0}>
            {exporting ? "Wait…" : "⬇ Export Excel"}
          </Btn>
          <Btn onClick={() => { setEditTarget(null); setShowModal(true) }}>+ Add Expense</Btn>
        </div>
      </div>

      {/* Export status banner */}
      {exportMsg && (
        <div style={{
          fontSize: 12, padding: "10px 14px", borderRadius: 9, marginBottom: 14,
          background: exportMsg.ok ? T.greenLight : "#FDF0EB",
          color: exportMsg.ok ? T.green : T.coral,
          border: `1px solid ${exportMsg.ok ? T.green : T.coral}44`,
          animation: "fadeIn 0.2s ease",
          wordBreak: "break-all",
        }}>
          {exportMsg.ok ? "✓ " : "✕ "}{exportMsg.text}
        </div>
      )}

      {/* Period picker */}
      <PeriodPicker
        period={period} onChange={handlePeriodChange}
        customFrom={customFrom} onCustomFromChange={setCustomFrom}
        customTo={customTo} onCustomToChange={setCustomTo}
        style={{ marginBottom: 16 }}
      />

      {/* Category filter chips */}
      <div style={{ display: "flex", gap: 8, marginBottom: 18, flexWrap: "wrap" }}>
        {availableCats.map(c => (
          <div key={c} onClick={() => handleCatChange(c)} style={{
            padding: "5px 14px", borderRadius: 20, fontSize: 12, cursor: "pointer",
            background: catFilter === c ? T.teal : T.card,
            color:      catFilter === c ? "#fff"  : T.muted,
            border: `1px solid ${catFilter === c ? T.teal : T.border}`,
            transition: "all 0.15s",
          }}>{c}</div>
        ))}
      </div>

      {/* Count badge */}
      <div style={{ fontSize: 12, color: T.muted, marginBottom: 12, fontFamily: "'DM Mono', monospace" }}>
        {catFiltered.length} transaction{catFiltered.length !== 1 ? "s" : ""}
        {catFilter !== "All" ? ` · ${catFilter}` : ""}
        {" · "}showing {Math.min(visibleN, catFiltered.length)}
      </div>

      {catFiltered.length === 0 && (
        <EmptyState icon="🌊" title="No transactions" subtitle="Add your first expense using the button above."/>
      )}

      {/* Grouped by month */}
      {groups.map(group => (
        <div key={group.key} style={{ marginBottom: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 15, fontWeight: 600, color: T.text }}>
              {group.label}
            </div>
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: T.muted }}>
              {fmtRupee(group.total)}
            </div>
          </div>

          <Card style={{ padding: 0, overflow: "hidden" }}>
            {group.txns.map((t, i) => {
              const isOpen  = expanded === t.id
              const myShare = t.splitAmounts?.["You"] ?? null

              return (
                <div key={t.id} style={{ borderBottom: i < group.txns.length - 1 ? `1px solid ${T.border}` : "none" }}>
                  {/* Row */}
                  <div onClick={() => setExpanded(isOpen ? null : t.id)} style={{
                    padding: "13px 20px", display: "flex", justifyContent: "space-between", alignItems: "center",
                    background: isOpen ? T.tealLight : "transparent", cursor: "pointer", transition: "background 0.15s",
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ width: 36, height: 36, borderRadius: 10, flexShrink: 0, background: (CAT_COLORS[t.category] || T.muted) + "1A", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}>
                        {CAT_ICONS[t.category] || "📌"}
                      </div>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 500 }}>{t.desc}</div>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 3, flexWrap: "wrap" }}>
                          <span style={{ fontSize: 11, color: T.muted, fontFamily: "'DM Mono', monospace" }}>{fmtDateShort(t.date)}</span>
                          <span style={{ color: T.border }}>·</span>
                          <span style={{ fontSize: 11, color: T.muted }}>by {t.paidBy}</span>
                          <span style={{ color: T.border }}>·</span>
                          <Tag label={t.category} color={CAT_COLORS[t.category] || T.muted}/>
                          <Tag label={t.splitMode} color={T.muted}/>
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0, marginLeft: 12 }}>
                      <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 15, fontWeight: 700 }}>{fmtRupee(t.amount)}</div>
                      {myShare !== null && (
                        <div style={{ fontSize: 11, color: T.coral, marginTop: 2 }}>your share {fmtRupee(myShare)}</div>
                      )}
                    </div>
                  </div>

                  {/* Expanded detail */}
                  {isOpen && (
                    <div style={{ padding: "6px 20px 16px", background: T.tealLight, animation: "fadeIn 0.15s ease" }}>
                      <div style={{ fontSize: 12, color: T.teal, fontFamily: "'DM Mono', monospace", marginBottom: 12, fontWeight: 500 }}>
                        {fmtDate(t.date)} · {t.splitMode} split · {fmtRupee(t.amount)} total
                      </div>

                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
                        {(Array.isArray(t.people) ? t.people : []).map(p => (
                          <div key={p} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 12px", background: T.card, borderRadius: 8, border: `1px solid ${T.border}`, fontSize: 13 }}>
                            <Avatar name={p} size={22}/>
                            <span style={{ fontWeight: p === "You" ? 500 : 400 }}>{p}</span>
                            <span style={{ fontFamily: "'DM Mono', monospace", color: T.muted }}>
                              {t.splitAmounts?.[p] != null ? fmtRupee(t.splitAmounts[p]) : "—"}
                            </span>
                            {p === t.paidBy && <Tag label="paid" color={T.teal}/>}
                          </div>
                        ))}
                      </div>

                      {t.notes && <div style={{ fontSize: 12, color: T.muted, fontStyle: "italic", marginBottom: 12 }}>"{t.notes}"</div>}

                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <Btn small onClick={e => { e.stopPropagation(); setEditTarget(t); setShowModal(true) }}>✎ Edit</Btn>
                        <Btn small variant="danger" onClick={e => handleDelete(t, e)}>✕ Delete</Btn>
                        <Btn small variant="ghost" onClick={e => shareExpense(t, e)}>
                          {copied === t.id ? "✓ Copied!" : "⬆ Share"}
                        </Btn>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </Card>
        </div>
      ))}

      {/* Load more */}
      {hasMore && (
        <div style={{ textAlign: "center", marginTop: 8 }}>
          <Btn variant="ghost" onClick={() => setVisibleN(n => n + PAGE_SIZE)}>
            Load more ({catFiltered.length - visibleN} remaining)
          </Btn>
        </div>
      )}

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
