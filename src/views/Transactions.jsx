// ─── TRANSACTIONS VIEW — PREMIUM ─────────────────────────────────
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
  const [exportMsg,  setExportMsg ] = useState(null)
  const [exporting,  setExporting ] = useState(false)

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

  function handleSave(expense) { onSaveExpense(expense) }
  function handleDelete(t, e) { e.stopPropagation(); onDeleteExpense(t.id); setExpanded(null) }
  function shareExpense(t, e) {
    e.stopPropagation()
    navigator.clipboard.writeText(buildShareText(t)).then(() => {
      setCopied(t.id); setTimeout(() => setCopied(null), 2200)
    })
  }
  function handlePeriodChange(p) { setPeriod(p); setVisibleN(PAGE_SIZE); setCatFilter("All") }
  function handleCatChange(c)    { setCatFilter(c); setVisibleN(PAGE_SIZE) }

  // Excel export
  async function exportExcel() {
    setExporting(true); setExportMsg(null)
    try {
      const rows = transactions.map(t => ({
        Date: t.date, Description: t.desc, Amount: t.amount,
        "Paid By": t.paidBy, Category: t.category, "Split Mode": t.splitMode,
        People: Array.isArray(t.people) ? t.people.join(", ") : "", Notes: t.notes || "",
      }))
      const ws = XLSX.utils.json_to_sheet(rows)
      ws["!cols"] = [{ wch: 12 }, { wch: 30 }, { wch: 12 }, { wch: 14 }, { wch: 16 }, { wch: 12 }, { wch: 30 }, { wch: 24 }]
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, "Expenses")
      if (allPeople && settlements && allPeople.length > 1) {
        const others = allPeople.filter(p => p !== "You")
        const balData = [["Person", "Net Balance", "Status"]]
        others.forEach(person => {
          const net = calcNetBalance(person, transactions, settlements)
          balData.push([person, Math.abs(net), Math.abs(net) < 1 ? "Settled" : net > 0 ? "Owes You" : "You Owe"])
        })
        const wsB = XLSX.utils.aoa_to_sheet(balData)
        wsB["!cols"] = [{ wch: 16 }, { wch: 14 }, { wch: 14 }]
        XLSX.utils.book_append_sheet(wb, wsB, "Balances")
      }
      const raw = XLSX.write(wb, { type: "array", bookType: "xlsx" })
      const b64 = btoa(String.fromCharCode(...new Uint8Array(raw)))
      const date = new Date().toISOString().split("T")[0].replace(/-/g, "")
      const savedPath = await invoke("write_xlsx", { filename: `lagoon_expenses_${date}.xlsx`, data: b64 })
      let msg = `Saved to: ${savedPath}`

      if (localStorage.getItem("lagoon-drive-autobackup") === "true") {
        const token = localStorage.getItem("lagoon-drive-token")
        if (token) {
          try {
            await invoke("upload_to_drive", { 
              accessToken: token, 
              filename: `lagoon_expenses_${date}.xlsx`, 
              dataBase64: b64 
            })
            msg += ` (and backed up to Google Drive!)`
          } catch (driveErr) {
            msg += ` (but Drive backup failed: ${driveErr})`
          }
        }
      }

      setExportMsg({ ok: true, text: msg })
    } catch (err) { setExportMsg({ ok: false, text: `Export failed: ${err}` }) }
    finally { setExporting(false); setTimeout(() => setExportMsg(null), 6000) }
  }

  async function importExcel() {
    setExporting(true); setExportMsg(null)
    try {
      const selected = await open({ multiple: false, filters: [{ name: "Excel Files", extensions: ["xlsx", "xls"] }] })
      if (!selected) return
      const b64 = await invoke("read_file_base64", { path: selected })
      const bytes = new Uint8Array(atob(b64).split("").map(c => c.charCodeAt(0)))
      const wb = XLSX.read(bytes, { type: "array" })
      const data = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]])
      let imported = 0
      for (const row of data) {
        if (!row.Date || !row.Amount || !row.Description) continue
        let people = row.People ? row.People.split(",").map(s => s.trim()) : ["You"]
        if (people.length === 0) people = ["You"]
        const amount = parseFloat(row.Amount) || 0
        const splitAmounts = {}; people.forEach(p => splitAmounts[p] = amount / people.length)
        await onSaveExpense({
          id: null, date: row.Date, desc: row.Description, amount,
          paidBy: row["Paid By"] || "You", splitMode: row["Split Mode"] || "Equal",
          people, splitAmounts, category: row.Category || "Other", tags: [], notes: row.Notes || "",
        })
        imported++
      }
      setExportMsg({ ok: true, text: `Imported ${imported} transactions.` })
    } catch (err) { setExportMsg({ ok: false, text: `Import failed: ${err}` }) }
    finally { setExporting(false); setTimeout(() => setExportMsg(null), 6000) }
  }

  return (
    <div style={{ animation: "slideUp 0.4s ease" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
        <SectionTitle>Transactions</SectionTitle>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn variant="ghost" small onClick={importExcel} disabled={exporting}>
            {exporting ? "Wait…" : "⬆ Import"}
          </Btn>
          <Btn variant="ghost" small onClick={exportExcel} disabled={exporting || transactions.length === 0}>
            {exporting ? "Wait…" : "⬇ Export"}
          </Btn>
          <Btn onClick={() => { setEditTarget(null); setShowModal(true) }}>+ Add Expense</Btn>
        </div>
      </div>

      {/* Status banner */}
      {exportMsg && (
        <div style={{
          fontSize: 12, padding: "11px 16px", borderRadius: T.radiusSm, marginBottom: 14,
          background: exportMsg.ok ? `linear-gradient(135deg, ${T.greenLight} 0%, #F0FAF5 100%)` : `linear-gradient(135deg, ${T.coralLight} 0%, #FFF5F2 100%)`,
          color: exportMsg.ok ? T.green : T.coral,
          border: `1px solid ${exportMsg.ok ? T.green : T.coral}22`,
          animation: "fadeIn 0.2s ease", wordBreak: "break-all",
          boxShadow: T.shadowSm,
        }}>
          {exportMsg.ok ? "✓ " : "✕ "}{exportMsg.text}
        </div>
      )}

      <PeriodPicker
        period={period} onChange={handlePeriodChange}
        customFrom={customFrom} onCustomFromChange={setCustomFrom}
        customTo={customTo} onCustomToChange={setCustomTo}
        style={{ marginBottom: 16 }}
      />

      {/* Category pills */}
      <div style={{ display: "flex", gap: 6, marginBottom: 18, flexWrap: "wrap" }}>
        {availableCats.map(c => (
          <div key={c} onClick={() => handleCatChange(c)} style={{
            padding: "5px 14px", borderRadius: 20, fontSize: 12, cursor: "pointer",
            fontWeight: catFilter === c ? 600 : 400,
            background: catFilter === c ? T.gradTeal : "rgba(255,255,255,0.6)",
            color: catFilter === c ? "#fff" : T.muted,
            border: `1px solid ${catFilter === c ? "transparent" : T.borderLight}`,
            boxShadow: catFilter === c ? `0 2px 8px ${T.teal}30` : "none",
            transition: "all 0.2s cubic-bezier(0.4,0,0.2,1)",
            backdropFilter: "blur(4px)",
          }}>{c}</div>
        ))}
      </div>

      {/* Count */}
      <div style={{ fontSize: 11, color: T.muted, marginBottom: 12, fontFamily: T.fontMono, letterSpacing: "0.02em" }}>
        {catFiltered.length} transaction{catFiltered.length !== 1 ? "s" : ""}
        {catFilter !== "All" ? ` · ${catFilter}` : ""}
        {" · "}showing {Math.min(visibleN, catFiltered.length)}
      </div>

      {catFiltered.length === 0 && (
        <EmptyState icon="🌊" title="No transactions" subtitle="Add your first expense using the button above."/>
      )}

      {/* Month groups */}
      {groups.map(group => (
        <div key={group.key} style={{ marginBottom: 26 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div style={{ fontFamily: T.fontSerif, fontSize: 16, fontWeight: 600, color: T.text, letterSpacing: "-0.02em" }}>
              {group.label}
            </div>
            <div style={{ fontFamily: T.fontMono, fontSize: 12, color: T.muted, fontWeight: 500 }}>
              {fmtRupee(group.total)}
            </div>
          </div>

          <Card style={{ padding: 0, overflow: "hidden" }}>
            {group.txns.map((t, i) => {
              const isOpen  = expanded === t.id
              const myShare = t.splitAmounts?.["You"] ?? null
              return (
                <div key={t.id} style={{ borderBottom: i < group.txns.length - 1 ? `1px solid ${T.borderLight}` : "none" }}>
                  {/* Row */}
                  <div onClick={() => setExpanded(isOpen ? null : t.id)} style={{
                    padding: "14px 22px", display: "flex", justifyContent: "space-between", alignItems: "center",
                    background: isOpen ? `linear-gradient(135deg, ${T.tealLight} 0%, #F0FAF8 100%)` : "transparent",
                    cursor: "pointer", transition: "all 0.2s",
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{
                        width: 38, height: 38, borderRadius: T.radiusSm, flexShrink: 0,
                        background: `linear-gradient(135deg, ${(CAT_COLORS[t.category] || T.muted)}15 0%, ${(CAT_COLORS[t.category] || T.muted)}08 100%)`,
                        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16,
                        border: `1px solid ${(CAT_COLORS[t.category] || T.muted)}15`,
                      }}>
                        {CAT_ICONS[t.category] || "📌"}
                      </div>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 500 }}>{t.desc}</div>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 3, flexWrap: "wrap" }}>
                          <span style={{ fontSize: 11, color: T.muted, fontFamily: T.fontMono }}>{fmtDateShort(t.date)}</span>
                          <span style={{ color: T.borderLight }}>·</span>
                          <span style={{ fontSize: 11, color: T.muted }}>by {t.paidBy}</span>
                          <Tag label={t.category} color={CAT_COLORS[t.category] || T.muted}/>
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0, marginLeft: 12 }}>
                      <div style={{ fontFamily: T.fontMono, fontSize: 15, fontWeight: 700, letterSpacing: "-0.02em" }}>{fmtRupee(t.amount)}</div>
                      {myShare !== null && (
                        <div style={{ fontSize: 11, color: T.coral, marginTop: 2, fontFamily: T.fontMono }}>your share {fmtRupee(myShare)}</div>
                      )}
                    </div>
                  </div>

                  {/* Expanded */}
                  {isOpen && (
                    <div style={{
                      padding: "8px 22px 18px",
                      background: `linear-gradient(135deg, ${T.tealLight} 0%, #F0FAF8 100%)`,
                      animation: "scaleIn 0.15s ease",
                    }}>
                      <div style={{ fontSize: 12, color: T.teal, fontFamily: T.fontMono, marginBottom: 12, fontWeight: 500 }}>
                        {fmtDate(t.date)} · {t.splitMode} split · {fmtRupee(t.amount)} total
                      </div>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
                        {(Array.isArray(t.people) ? t.people : []).map(p => (
                          <div key={p} style={{
                            display: "flex", alignItems: "center", gap: 8,
                            padding: "8px 12px", background: "rgba(255,255,255,0.8)",
                            borderRadius: T.radiusSm, border: `1px solid ${T.borderLight}`,
                            fontSize: 13, backdropFilter: "blur(4px)",
                          }}>
                            <Avatar name={p} size={22}/>
                            <span style={{ fontWeight: p === "You" ? 600 : 400 }}>{p}</span>
                            <span style={{ fontFamily: T.fontMono, color: T.teal, fontWeight: 500 }}>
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
          onSave={handleSave} existing={editTarget}
          allPeople={allPeople} onAddPerson={onAddPerson}
        />
      )}
    </div>
  )
}
