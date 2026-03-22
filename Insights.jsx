// Insights.jsx
import { useState } from "react"
import { T } from "./theme.js"
import { fmtRupee, INIT_PROMPTS } from "./helpers.js"
import { Card, SectionTitle, Btn, FieldLabel, Tag } from "./components.jsx"
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts"

export default function Insights() {
  const [active, setActive] = useState(INIT_PROMPTS[0])
  const [state,  setState ] = useState("idle")
  const [output, setOutput] = useState(null)

  function runInsight() {
    setState("loading"); setOutput(null)
    // TODO: await invoke("run_ollama", { prompt: active.prompt })
    setTimeout(() => {
      setOutput({
        text:[
          "Your top category this month is Food (₹3,770 — 33% of total), followed by Utilities at ₹3,200.",
          "Recommendation: Food spending is 22% above your 6-month average. Consider reducing delivery orders.",
        ],
        chart:[
          { cat:"Food",          now:3770, prev:2900 },
          { cat:"Utilities",     now:3200, prev:2800 },
          { cat:"Entertainment", now:1849, prev:2200 },
          { cat:"Groceries",     now:1820, prev:1600 },
          { cat:"Transport",     now:650,  prev:900  },
        ],
      })
      setState("done")
    }, 2000)
  }

  return (
    <div style={{ animation:"fadeIn 0.3s ease" }}>
      <SectionTitle>Insights</SectionTitle>
      <div style={{ display:"grid", gridTemplateColumns:"240px 1fr", gap:22 }}>

        <div>
          <div style={{ fontSize:10, color:T.muted, textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:10 }}>Saved prompts</div>
          {INIT_PROMPTS.map(p => (
            <div key={p.id} onClick={() => { setActive(p); setState("idle"); setOutput(null) }} style={{
              padding:"12px 14px", borderRadius:10, marginBottom:8, cursor:"pointer",
              background: active.id===p.id ? T.tealLight : "#fff",
              border:`1px solid ${active.id===p.id ? T.teal : T.border}`, transition:"all 0.15s",
            }}>
              <div style={{ fontSize:13, fontWeight:500, marginBottom:6, color:T.text }}>{p.title}</div>
              <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>{p.tags.map(t => <Tag key={t} label={t}/>)}</div>
              {p.lastRun && <div style={{ fontSize:10, color:T.muted, marginTop:5, fontFamily:"'DM Mono', monospace" }}>ran {p.lastRun}</div>}
            </div>
          ))}
        </div>

        <div>
          <Card style={{ marginBottom:16 }}>
            <FieldLabel>Prompt</FieldLabel>
            <div style={{ fontSize:14, lineHeight:1.7, color:T.text, marginBottom:14 }}>{active.prompt}</div>
            <Btn onClick={runInsight} variant={state==="loading" ? "ghost" : "primary"}>
              {state==="loading" ? "Running…" : "▶  Run Prompt"}
            </Btn>
          </Card>

          {state==="loading" && (
            <Card style={{ background:T.tealLight, border:"none" }}>
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                <div style={{ width:16, height:16, borderRadius:"50%", border:`2px solid ${T.teal}`, borderTopColor:"transparent", animation:"spin 0.8s linear infinite" }}/>
                <span style={{ fontSize:13, color:T.teal }}>Ollama is thinking…</span>
              </div>
            </Card>
          )}

          {state==="done" && output && (
            <div style={{ animation:"fadeIn 0.3s ease" }}>
              <Card style={{ marginBottom:16 }}>
                <FieldLabel>AI Analysis</FieldLabel>
                {output.text.map((p, i) => <p key={i} style={{ fontSize:14, lineHeight:1.75, color:T.text, marginBottom: i<output.text.length-1?10:0 }}>{p}</p>)}
              </Card>
              <Card>
                <FieldLabel>This month vs last month</FieldLabel>
                <ResponsiveContainer width="100%" height={210}>
                  <BarChart data={output.chart} barGap={3} barCategoryGap="30%">
                    <XAxis dataKey="cat" tick={{ fontSize:11, fill:T.muted }} axisLine={false} tickLine={false}/>
                    <YAxis hide/>
                    <Tooltip formatter={v => fmtRupee(v)} contentStyle={{ borderRadius:8, border:`1px solid ${T.border}`, fontSize:12 }}/>
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize:12 }}/>
                    <Bar dataKey="prev" fill="#F5ECD7" stroke={T.border} strokeWidth={0.5} radius={[3,3,0,0]} name="Last month"/>
                    <Bar dataKey="now"  fill={T.teal} radius={[3,3,0,0]} name="This month"/>
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
