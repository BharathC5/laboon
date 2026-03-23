// App.jsx — root component, state only
// All views imported from their own files.
// Replace TODO stubs with Tauri invoke() calls.

import { useState, useEffect } from "react"
import { GLOBAL_CSS } from "./theme.js"
import { INIT_PEOPLE, INIT_TRANSACTIONS } from "./constants.js"
import { toMonthKey } from "./helpers.js"

import Sidebar       from "./Sidebar.jsx"
import Dashboard     from "./Dashboard.jsx"
import Transactions  from "./Transactions.jsx"
import People        from "./People.jsx"
import Insights      from "./Insights.jsx"
import Prompts       from "./Prompts.jsx"
import Settings      from "./Settings.jsx"

const VIEWS = { dashboard:Dashboard, transactions:Transactions, people:People, insights:Insights, prompts:Prompts, settings:Settings }

export default function App() {
  const [view,         setView        ] = useState("dashboard")
  const [transactions, setTransactions] = useState(INIT_TRANSACTIONS)
  const [allPeople,    setAllPeople   ] = useState(INIT_PEOPLE)
  // settlements: [{ id, person, amount, date, note }]
  const [settlements,  setSettlements ] = useState([])

  // ── People ──────────────────────────────────────────────────────
  function addPerson(name) {
    setAllPeople(prev => prev.includes(name) ? prev : [...prev, name])
    // TODO: await invoke("add_person", { name })
  }

  // ── Settlements ─────────────────────────────────────────────────
  function handleSettle({ person, amount, note, date }) {
    setSettlements(prev => [...prev, { id: Date.now(), person, amount, note, date }])
    // TODO: await invoke("add_settlement", { person, amount, note, date })
  }

  // ── Inject global CSS ───────────────────────────────────────────
  useEffect(() => {
    const el = document.createElement("style")
    el.textContent = GLOBAL_CSS
    document.head.appendChild(el)
    return () => document.head.removeChild(el)
  }, [])

  const View = VIEWS[view]

  return (
    <div style={{ display:"flex", minHeight:"100vh" }}>
      <Sidebar active={view} setActive={setView}/>
      <main style={{ flex:1, padding:"36px 40px", overflowY:"auto", maxWidth:980, minWidth:0 }}>
        <View
          transactions={transactions}
          setTransactions={setTransactions}
          allPeople={allPeople}
          onAddPerson={addPerson}
          settlements={settlements}
          onSettle={handleSettle}
        />
      </main>
    </div>
  )
}
