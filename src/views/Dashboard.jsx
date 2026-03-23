// ─── DASHBOARD VIEW — PREMIUM ────────────────────────────────────
import { useState } from "react"
import { PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"
import { T } from "../theme"
import { CAT_COLORS, CAT_ICONS } from "../constants"
import { filterByPeriod, calcSummary, fmtRupee, fmtDateShort, buildCategoryData } from "../helpers"
import { Card, SectionTitle, Tag } from "../components/primitives"
import { PeriodPicker } from "../components/PeriodPicker"

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12)  return "Good morning"
  if (h < 17)  return "Good afternoon"
  return "Good evening"
}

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

export function Dashboard({ transactions, settlements, allPeople }) {
  const [period,     setPeriod    ] = useState("30d")
  const [customFrom, setCustomFrom] = useState("")
  const [customTo,   setCustomTo  ] = useState("")

  const filtered  = filterByPeriod(transactions, period, customFrom, customTo)
  const { total, youOwe, owedToYou } = calcSummary(filtered, settlements, allPeople)
  const catData   = buildCategoryData(filtered).map(c => ({ ...c, color: CAT_COLORS[c.name] || T.muted }))
  const trendData = buildTrend(transactions)

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null
    return (
      <div style={{
        background: "rgba(255,255,255,0.92)", backdropFilter: "blur(8px)",
        border: `1px solid ${T.borderLight}`, borderRadius: T.radiusSm,
        padding: "10px 14px", boxShadow: T.shadowMd,
      }}>
        <div style={{ fontSize: 11, color: T.muted, marginBottom: 4, fontFamily: T.fontMono }}>{label}</div>
        {payload.map((p, i) => (
          <div key={i} style={{ fontSize: 13, fontWeight: 600, color: p.color || T.text }}>
            {fmtRupee(p.value)}
          </div>
        ))}
      </div>
    )
  }

  return (
    <div style={{ animation: "slideUp 0.4s ease" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
        <div>
          <SectionTitle style={{ marginBottom: 8 }}>{getGreeting()} ☀️</SectionTitle>
          <div style={{ fontSize: 13, color: T.muted, marginTop: -16, marginBottom: 20 }}>
            Here's your financial snapshot
          </div>
        </div>
        <PeriodPicker
          period={period} onChange={setPeriod}
          customFrom={customFrom} onCustomFromChange={setCustomFrom}
          customTo={customTo} onCustomToChange={setCustomTo}
        />
      </div>

      {/* Summary cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 28 }}>
        {[
          { label: "Total Spent",  value: fmtRupee(total),      sub: "In selected period",  color: T.text,  gradient: `linear-gradient(135deg, ${T.sand} 0%, ${T.sandLight} 100%)`,   borderColor: T.amber },
          { label: "You Owe",      value: fmtRupee(youOwe),     sub: "Across all people",   color: T.coral, gradient: `linear-gradient(135deg, ${T.coralLight} 0%, #FFF5F2 100%)`, borderColor: T.coral },
          { label: "Owed to You",  value: fmtRupee(owedToYou),  sub: "Net of settlements",  color: T.teal,  gradient: `linear-gradient(135deg, ${T.tealLight} 0%, #F0FAF8 100%)`, borderColor: T.teal  },
        ].map((c, i) => (
          <div key={c.label} style={{
            background: c.gradient, borderRadius: T.radius,
            padding: "22px 24px", borderTop: `3px solid ${c.borderColor}`,
            boxShadow: T.shadowSm,
            animation: `slideUp 0.4s ease ${i * 0.08}s both`,
            transition: "transform 0.2s, box-shadow 0.2s",
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = T.shadowMd }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = T.shadowSm }}
          >
            <div style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10, fontFamily: T.fontMono, fontWeight: 500 }}>{c.label}</div>
            <div style={{ fontFamily: T.fontMono, fontSize: 28, fontWeight: 700, color: c.color, letterSpacing: "-0.02em" }}>{c.value}</div>
            <div style={{ fontSize: 12, color: T.muted, marginTop: 6 }}>{c.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: 20 }}>
        {/* Recent transactions */}
        <Card style={{ padding: "22px" }}>
          <div style={{ fontFamily: T.fontSerif, fontSize: 16, fontWeight: 600, marginBottom: 16, letterSpacing: "-0.02em" }}>
            {filtered.length > 0 ? `Last ${Math.min(filtered.length, 8)} transactions` : "No transactions"}
          </div>
          {filtered.length === 0 && (
            <div style={{ fontSize: 13, color: T.muted, textAlign: "center", padding: "24px 0" }}>
              Nothing in this period yet.
            </div>
          )}
          {filtered.slice(0, 8).map((t, i) => (
            <div key={t.id} style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "10px 0",
              borderBottom: i < Math.min(filtered.length, 8) - 1 ? `1px solid ${T.borderLight}` : "none",
              animation: `fadeIn 0.3s ease ${i * 0.04}s both`,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{
                  width: 34, height: 34, borderRadius: T.radiusSm, flexShrink: 0,
                  background: `linear-gradient(135deg, ${(CAT_COLORS[t.category] || T.muted)}15 0%, ${(CAT_COLORS[t.category] || T.muted)}08 100%)`,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15,
                  border: `1px solid ${(CAT_COLORS[t.category] || T.muted)}15`,
                }}>
                  {CAT_ICONS[t.category] || "📌"}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{t.desc}</div>
                  <div style={{ fontSize: 11, color: T.muted, marginTop: 1 }}>{fmtDateShort(t.date)}</div>
                </div>
              </div>
              <div style={{ fontFamily: T.fontMono, fontSize: 13, fontWeight: 600, letterSpacing: "-0.02em" }}>{fmtRupee(t.amount)}</div>
            </div>
          ))}
        </Card>

        {/* Charts */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>

          {/* Category pie */}
          <Card style={{ padding: "20px 24px" }}>
            <div style={{ fontFamily: T.fontSerif, fontSize: 16, fontWeight: 600, marginBottom: 8, letterSpacing: "-0.02em" }}>
              Spending by Category
            </div>
            {catData.length === 0 ? (
              <div style={{ fontSize: 13, color: T.muted, padding: "24px 0", textAlign: "center" }}>No data for this period.</div>
            ) : (
              <div style={{ display: "flex", alignItems: "center" }}>
                <ResponsiveContainer width="48%" height={160}>
                  <PieChart>
                    <Pie data={catData} cx="50%" cy="50%" innerRadius={40} outerRadius={64} paddingAngle={3} dataKey="value" strokeWidth={0}>
                      {catData.map((e, i) => <Cell key={i} fill={e.color}/>)}
                    </Pie>
                    <Tooltip content={<CustomTooltip/>}/>
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ flex: 1 }}>
                  {[...catData].sort((a, b) => b.value - a.value).map(c => (
                    <div key={c.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 7 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                        <div style={{ width: 8, height: 8, borderRadius: "50%", background: c.color, boxShadow: `0 0 6px ${c.color}30` }}/>
                        <span style={{ fontSize: 12, color: T.muted }}>{c.name}</span>
                      </div>
                      <span style={{ fontFamily: T.fontMono, fontSize: 11, fontWeight: 500 }}>{fmtRupee(c.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {/* Trend */}
          <Card style={{ padding: "20px 24px" }}>
            <div style={{ fontFamily: T.fontSerif, fontSize: 16, fontWeight: 600, marginBottom: 14, letterSpacing: "-0.02em" }}>
              Monthly Trend
            </div>
            <ResponsiveContainer width="100%" height={110}>
              <AreaChart data={trendData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="tealGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={T.teal} stopOpacity={0.3}/>
                    <stop offset="100%" stopColor={T.teal} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: T.muted }} axisLine={false} tickLine={false}/>
                <YAxis hide/>
                <Tooltip content={<CustomTooltip/>}/>
                <Area type="monotone" dataKey="amount" stroke={T.teal} strokeWidth={2.5} fill="url(#tealGrad)"/>
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </div>
      </div>
    </div>
  )
}
