// Dashboard.jsx
import { T } from "./theme.js"
import { CAT_COLORS } from "./constants.js"
import { fmtRupee, fmtDateShort, buildCategoryData, calcNetBalance } from "./helpers.js"
import { Card, SectionTitle } from "./components.jsx"
import { PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"

// Build last-6-months trend from real transactions
function buildTrend(transactions) {
  const months = []
  const now = new Date()
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`
    const label = d.toLocaleDateString("en-IN", { month: "short" })
    const amount = transactions
      .filter(t => t.date.startsWith(key))
      .reduce((s, t) => s + t.amount, 0)
    months.push({ month: label, amount })
  }
  return months
}

export default function Dashboard({ transactions, allPeople, settlements }) {
  const total   = transactions.reduce((s, t) => s + t.amount, 0)
  const others  = allPeople.filter(p => p !== "You")
  const owedToYou = others.reduce((s, p) => { const n = calcNetBalance(p, transactions, settlements); return n > 0 ? s + n : s }, 0)
  const youOwe    = others.reduce((s, p) => { const n = calcNetBalance(p, transactions, settlements); return n < 0 ? s + Math.abs(n) : s }, 0)
  const catData = buildCategoryData(transactions)
  const trendData = buildTrend(transactions)

  const CAT_ICONS = { Food:"🍽", Transport:"🚗", Entertainment:"🎬", Groceries:"🛒", Utilities:"💡", Travel:"✈", Health:"❤️", Other:"📌" }

  return (
    <div style={{ animation:"fadeIn 0.3s ease" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", marginBottom:28 }}>
        <SectionTitle>Good morning ☀️</SectionTitle>
        <div style={{ fontFamily:"'DM Mono', monospace", fontSize:12, color:T.muted }}>
          {new Date().toLocaleDateString("en-IN", { month:"long", year:"numeric" })}
        </div>
      </div>

      {/* Summary cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16, marginBottom:24 }}>
        {[
          { label:"Total Spent",  value:fmtRupee(total),      sub:"This month",          color:T.text,  bg:T.sand       },
          { label:"You Owe",      value:fmtRupee(youOwe),     sub:"Across all people",   color:T.coral, bg:T.coralLight },
          { label:"Owed to You",  value:fmtRupee(owedToYou),  sub:"After settlements",   color:T.teal,  bg:T.tealLight  },
        ].map(c => (
          <div key={c.label} style={{ background:c.bg, borderRadius:14, padding:"20px 22px", borderTop:`3px solid ${c.color}` }}>
            <div style={{ fontSize:11, color:T.muted, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:10 }}>{c.label}</div>
            <div style={{ fontFamily:"'DM Mono', monospace", fontSize:26, fontWeight:700, color:c.color }}>{c.value}</div>
            <div style={{ fontSize:12, color:T.muted, marginTop:6 }}>{c.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1.4fr", gap:18 }}>

        {/* Recent transactions */}
        <Card style={{ padding:"20px" }}>
          <div style={{ fontFamily:"'Playfair Display', serif", fontSize:15, fontWeight:600, marginBottom:14 }}>Recent transactions</div>
          {transactions.slice(0,6).map((t, i) => (
            <div key={t.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom: i < 5 ? `1px solid ${T.border}` : "none" }}>
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                <div style={{ width:32, height:32, borderRadius:8, flexShrink:0, background:(CAT_COLORS[t.category]||"#6B7A8D")+"22", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14 }}>
                  {CAT_ICONS[t.category]||"📌"}
                </div>
                <div>
                  <div style={{ fontSize:13, fontWeight:500 }}>{t.desc}</div>
                  <div style={{ fontSize:11, color:T.muted, marginTop:1 }}>{fmtDateShort(t.date)}</div>
                </div>
              </div>
              <div style={{ fontFamily:"'DM Mono', monospace", fontSize:13, fontWeight:600 }}>{fmtRupee(t.amount)}</div>
            </div>
          ))}
        </Card>

        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>

          {/* Category pie */}
          <Card style={{ padding:"18px 20px" }}>
            <div style={{ fontFamily:"'Playfair Display', serif", fontSize:15, fontWeight:600, marginBottom:4 }}>Spending by category</div>
            <div style={{ display:"flex", alignItems:"center" }}>
              <ResponsiveContainer width="50%" height={155}>
                <PieChart>
                  <Pie data={catData} cx="50%" cy="50%" innerRadius={40} outerRadius={66} paddingAngle={3} dataKey="value" strokeWidth={0}>
                    {catData.map((e, i) => <Cell key={i} fill={e.color}/>)}
                  </Pie>
                  <Tooltip formatter={v => fmtRupee(v)} contentStyle={{ borderRadius:8, border:`1px solid ${T.border}`, fontSize:12 }}/>
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex:1 }}>
                {[...catData].sort((a,b) => b.value-a.value).map(c => (
                  <div key={c.name} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:7 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                      <div style={{ width:7, height:7, borderRadius:"50%", background:c.color }}/>
                      <span style={{ fontSize:12, color:T.muted }}>{c.name}</span>
                    </div>
                    <span style={{ fontFamily:"'DM Mono', monospace", fontSize:11 }}>{fmtRupee(c.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* 6-month trend */}
          <Card style={{ padding:"18px 20px" }}>
            <div style={{ fontFamily:"'Playfair Display', serif", fontSize:15, fontWeight:600, marginBottom:12 }}>6-month trend</div>
            <ResponsiveContainer width="100%" height={96}>
              <AreaChart data={trendData} margin={{ top:4, right:4, bottom:0, left:0 }}>
                <defs>
                  <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={T.teal} stopOpacity={0.3}/>
                    <stop offset="100%" stopColor={T.teal} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fontSize:10, fill:T.muted }} axisLine={false} tickLine={false}/>
                <YAxis hide/>
                <Tooltip formatter={v => fmtRupee(v)} contentStyle={{ borderRadius:8, border:`1px solid ${T.border}`, fontSize:11 }}/>
                <Area type="monotone" dataKey="amount" stroke={T.teal} strokeWidth={2} fill="url(#tg)"/>
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </div>
      </div>
    </div>
  )
}
