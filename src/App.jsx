// ─── APP ROOT ────────────────────────────────────────────────────
// All shared state lives here. Data persists in SQLite via Tauri invoke().

import { useState, useEffect, useCallback } from "react"
import { invoke } from "@tauri-apps/api/core"
import { GLOBAL_CSS } from "./theme"
import { Sidebar } from "./components/Sidebar"
import { Dashboard } from "./views/Dashboard"
import { Transactions } from "./views/Transactions"
import { People } from "./views/People"
import { Insights, Prompts, Settings } from "./views/InsightsPromptsSettings"

const VIEWS = {
  dashboard:    Dashboard,
  transactions: Transactions,
  people:       People,
  insights:     Insights,
  prompts:      Prompts,
  settings:     Settings,
}

export default function App() {
  const [view,         setView        ] = useState("dashboard")
  const [transactions, setTransactions] = useState([])
  const [allPeople,    setAllPeople   ] = useState(["You"])
  const [settlements,  setSettlements ] = useState([])
  const [loading,      setLoading     ] = useState(true)

  // ── Inject global styles once ──────────────────────────────────
  useEffect(() => {
    const el = document.createElement("style")
    el.textContent = GLOBAL_CSS
    document.head.appendChild(el)
    return () => document.head.removeChild(el)
  }, [])

  // ── Load all data from SQLite on mount ─────────────────────────
  const loadData = useCallback(async () => {
    try {
      const data = await invoke("load_data")
      setTransactions(data.transactions)
      setAllPeople(data.people)
      setSettlements(data.settlements)
    } catch (err) {
      console.error("load_data failed:", err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadData() }, [loadData])

  // ── Transactions ───────────────────────────────────────────────
  async function handleSaveExpense(expense) {
    try {
      const id = await invoke("save_expense", { args: expense })
      const saved = { ...expense, id }
      setTransactions(prev =>
        expense.id
          ? prev.map(t => t.id === expense.id ? saved : t)
          : [saved, ...prev]
      )
    } catch (err) { console.error("save_expense failed:", err) }
  }

  async function handleDeleteExpense(id) {
    try {
      await invoke("delete_expense", { id })
      setTransactions(prev => prev.filter(t => t.id !== id))
    } catch (err) { console.error("delete_expense failed:", err) }
  }

  // ── People ─────────────────────────────────────────────────────
  async function addPerson(name) {
    try {
      await invoke("add_person", { name })
      setAllPeople(prev => prev.includes(name) ? prev : [...prev, name])
    } catch (err) { console.error("add_person failed:", err) }
  }

  async function deletePerson(name) {
    try {
      await invoke("delete_person", { name })
      setAllPeople(prev => prev.filter(p => p !== name))
    } catch (err) { console.error("delete_person failed:", err) }
  }

  // ── Settlements ────────────────────────────────────────────────
  async function handleSettle({ person, amount, note, date }) {
    try {
      const id = await invoke("add_settlement", { args: { person, amount, note, date } })
      setSettlements(prev => [...prev, { id, person, amount, note, date }])
    } catch (err) { console.error("add_settlement failed:", err) }
  }

  const View = VIEWS[view]

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", flexDirection: "column", gap: 12 }}>
        <div style={{ width: 32, height: 32, borderRadius: "50%", border: "3px solid #2A9D8F", borderTopColor: "transparent", animation: "spin 0.8s linear infinite" }}/>
        <div style={{ fontSize: 13, color: "#6B7A8D" }}>Loading…</div>
      </div>
    )
  }

  const sharedProps = {
    transactions,
    onSaveExpense:   handleSaveExpense,
    onDeleteExpense: handleDeleteExpense,
    allPeople,
    onAddPerson:    addPerson,
    onDeletePerson: deletePerson,
    settlements,
    onSettle:       handleSettle,
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar active={view} setActive={setView}/>
      <main style={{ flex: 1, padding: "36px 40px", overflowY: "auto", maxWidth: 1020, minWidth: 0 }}>
        <View {...sharedProps}/>
      </main>
    </div>
  )
}
