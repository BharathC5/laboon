// ─── INSIGHTS VIEW ───────────────────────────────────────────────
import { useState, useEffect } from "react"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts"
import { T } from "../theme"
import { INIT_PROMPTS } from "../constants"
import { fmtRupee } from "../helpers"
import { Card, Btn, SectionTitle, FieldLabel, Tag, Spinner, StatusDot, Toggle } from "../components/primitives"

export function Insights() {
  const [prompts] = useState(INIT_PROMPTS)
  const [active,  setActive ] = useState(prompts[0])
  const [state,   setState  ] = useState("idle") // idle | loading | done
  const [output,  setOutput ] = useState(null)

  function runInsight() {
    setState("loading"); setOutput(null)
    // TODO: await invoke("run_ollama", { prompt: active.prompt, data: JSON.stringify(transactions) })
    setTimeout(() => {
      setOutput({
        text: [
          "Your top category in the last 30 days is Food (₹3,770 — 33% of total), followed by Utilities at ₹3,200.",
          "Recommendation: Food spending is 22% above your 6-month average. Reducing delivery orders by 2 per week could save ₹600-800 monthly.",
        ],
        chart: [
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
    <div style={{ animation: "fadeIn 0.3s ease" }}>
      <SectionTitle>Insights</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: 22 }}>

        {/* Prompt list */}
        <div>
          <div style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>Saved Prompts</div>
          {prompts.map(p => (
            <div key={p.id} onClick={() => { setActive(p); setState("idle"); setOutput(null) }} style={{
              padding: "12px 14px", borderRadius: 10, marginBottom: 8, cursor: "pointer",
              background: active.id === p.id ? T.tealLight : T.card,
              border: `1px solid ${active.id === p.id ? T.teal : T.border}`, transition: "all 0.15s",
            }}>
              <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 6 }}>{p.title}</div>
              <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>{p.tags.map(t => <Tag key={t} label={t}/>)}</div>
              {p.lastRun && <div style={{ fontSize: 10, color: T.muted, marginTop: 5, fontFamily: "'DM Mono', monospace" }}>ran {p.lastRun}</div>}
            </div>
          ))}
        </div>

        {/* Output panel */}
        <div>
          <Card style={{ marginBottom: 16 }}>
            <FieldLabel>Prompt</FieldLabel>
            <div style={{ fontSize: 14, lineHeight: 1.7, marginBottom: 14 }}>{active.prompt}</div>
            <Btn onClick={runInsight} variant={state === "loading" ? "ghost" : "primary"}>
              {state === "loading" ? "Running…" : "▶ Run Prompt"}
            </Btn>
          </Card>

          {state === "loading" && (
            <Card style={{ background: T.tealLight, border: "none" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Spinner/>
                <span style={{ fontSize: 13, color: T.teal }}>Ollama is thinking…</span>
              </div>
            </Card>
          )}

          {state === "done" && output && (
            <div style={{ animation: "fadeIn 0.3s ease" }}>
              <Card style={{ marginBottom: 16 }}>
                <FieldLabel>AI Analysis</FieldLabel>
                {output.text.map((p, i) => (
                  <p key={i} style={{ fontSize: 14, lineHeight: 1.75, marginBottom: i < output.text.length - 1 ? 10 : 0 }}>{p}</p>
                ))}
              </Card>
              <Card>
                <FieldLabel>This Period vs Last Period</FieldLabel>
                <ResponsiveContainer width="100%" height={210}>
                  <BarChart data={output.chart} barGap={3} barCategoryGap="30%">
                    <XAxis dataKey="cat" tick={{ fontSize: 11, fill: T.muted }} axisLine={false} tickLine={false}/>
                    <YAxis hide/>
                    <Tooltip formatter={v => fmtRupee(v)} contentStyle={{ borderRadius: 8, border: `1px solid ${T.border}`, fontSize: 12 }}/>
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }}/>
                    <Bar dataKey="prev" fill={T.sand} stroke={T.border} strokeWidth={0.5} radius={[3,3,0,0]} name="Last period"/>
                    <Bar dataKey="now"  fill={T.teal} radius={[3,3,0,0]} name="This period"/>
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


// ─── PROMPTS VIEW ────────────────────────────────────────────────
export function Prompts() {
  const [prompts, setPrompts] = useState(INIT_PROMPTS)
  const [showNew, setShowNew] = useState(false)
  const [draft,   setDraft  ] = useState({ title: "", tags: "", prompt: "" })

  function save() {
    if (!draft.title || !draft.prompt) return
    setPrompts(p => [...p, {
      id: Date.now(), title: draft.title,
      tags: draft.tags.split(",").map(t => t.trim()).filter(Boolean),
      prompt: draft.prompt, lastRun: null,
    }])
    setDraft({ title: "", tags: "", prompt: "" }); setShowNew(false)
  }

  const INPUT_STYLE_LOCAL = { width: "100%", padding: "9px 12px", borderRadius: 8, border: `1px solid ${T.border}`, fontSize: 14, color: T.text, background: T.bg, fontFamily: "'DM Sans', sans-serif" }

  return (
    <div style={{ animation: "fadeIn 0.3s ease" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 24 }}>
        <SectionTitle>Prompt Library</SectionTitle>
        <Btn small onClick={() => setShowNew(!showNew)}>+ New Prompt</Btn>
      </div>

      {showNew && (
        <Card style={{ marginBottom: 20, borderLeft: `3px solid ${T.teal}`, animation: "fadeIn 0.2s ease" }}>
          <FieldLabel>Title</FieldLabel>
          <input value={draft.title} onChange={e => setDraft(d => ({ ...d, title: e.target.value }))} placeholder="e.g. Weekend Spending Check" style={{ ...INPUT_STYLE_LOCAL, marginBottom: 10 }}/>
          <FieldLabel>Tags (comma separated)</FieldLabel>
          <input value={draft.tags} onChange={e => setDraft(d => ({ ...d, tags: e.target.value }))} placeholder="Monthly, Trip…" style={{ ...INPUT_STYLE_LOCAL, marginBottom: 10 }}/>
          <FieldLabel>Prompt Text</FieldLabel>
          <textarea value={draft.prompt} onChange={e => setDraft(d => ({ ...d, prompt: e.target.value }))} placeholder="What should Ollama analyze?" rows={3} style={{ ...INPUT_STYLE_LOCAL, resize: "none", lineHeight: 1.6, marginBottom: 12 }}/>
          <div style={{ display: "flex", gap: 8 }}>
            <Btn small onClick={save}>Save</Btn>
            <Btn small variant="ghost" onClick={() => setShowNew(false)}>Cancel</Btn>
          </div>
        </Card>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {prompts.map(p => (
          <Card key={p.id} style={{ borderLeft: `3px solid ${T.teal}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 17, fontWeight: 600, marginBottom: 6 }}>{p.title}</div>
                <div style={{ fontSize: 13, color: T.muted, lineHeight: 1.7, marginBottom: 10 }}>{p.prompt}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  {p.tags.map(t => <Tag key={t} label={t}/>)}
                  {p.lastRun && <span style={{ fontSize: 10, color: T.mutedLight, fontFamily: "'DM Mono', monospace" }}>last run {p.lastRun}</span>}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, marginLeft: 16, flexShrink: 0 }}>
                <Btn small>▶ Run</Btn>
                <Btn small variant="ghost" onClick={() => setPrompts(x => x.filter(q => q.id !== p.id))}>✕</Btn>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}


// ─── SETTINGS VIEW ───────────────────────────────────────────────
export function Settings() {
  const [ollama,  setOllama ] = useState({ model: "llama3.2", url: "http://localhost:11434" })
  const [ollamaStatus, setOllamaStatus] = useState("checking") // checking | connected | disconnected
  const [storage, setStorage] = useState({ local: "~/Documents/Lagoon", export: "~/Documents/Lagoon/exports" })
  const [cloud,   setCloud  ] = useState({ connected: false, autobackup: false })

  useEffect(() => {
    let mounted = true
    async function checkOllama() {
      try {
        setOllamaStatus("checking")
        const res = await fetch(ollama.url, { method: "HEAD", signal: AbortSignal.timeout(2000) })
        if (mounted) setOllamaStatus(res.ok ? "connected" : "disconnected")
      } catch (err) {
        if (mounted) setOllamaStatus("disconnected")
      }
    }
    checkOllama()
    const interval = setInterval(checkOllama, 10000)
    return () => { mounted = false; clearInterval(interval) }
  }, [ollama.url])

  const inp = { width: "100%", padding: "9px 12px", borderRadius: 8, border: `1px solid ${T.border}`, fontSize: 13, color: T.text, background: T.bg, fontFamily: "'DM Sans', sans-serif", maxWidth: 200 }
  const SectionCard = ({ title, children }) => (
    <Card style={{ marginBottom: 16 }}>
      <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 16, fontWeight: 600, paddingBottom: 14, marginBottom: 14, borderBottom: `1px solid ${T.border}` }}>{title}</div>
      {children}
    </Card>
  )
  const Field = ({ label, children }) => (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: `1px solid ${T.border}` }}>
      <span style={{ fontSize: 13, minWidth: 180 }}>{label}</span>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>{children}</div>
    </div>
  )


  return (
    <div style={{ animation: "fadeIn 0.3s ease" }}>
      <SectionTitle>Settings</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div>
          <SectionCard title="Ollama">
            <Field label="Model">
              <select value={ollama.model} onChange={e => setOllama(o => ({ ...o, model: e.target.value }))} style={{ ...inp, maxWidth: 150 }}>
                {["llama3.2","llama3.1","mistral","gemma2","phi3","qwen2.5","deepseek-r1","deepseek-coder"].map(m => <option key={m}>{m}</option>)}
              </select>
            </Field>
            <Field label="URL"><input value={ollama.url} onChange={e => setOllama(o => ({ ...o, url: e.target.value }))} style={inp}/></Field>
            <Field label="Status">
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                {ollamaStatus === "checking" ? <Spinner size={12}/> : <StatusDot on={ollamaStatus === "connected"}/>}
                <span style={{ fontSize: 12, color: ollamaStatus === "connected" ? T.teal : ollamaStatus === "checking" ? T.muted : T.coral }}>
                  {ollamaStatus === "connected" ? "Connected" : ollamaStatus === "checking" ? "Checking…" : "Disconnected"}
                </span>
              </div>
            </Field>
          </SectionCard>
          <SectionCard title="Cloud Backup">
            <Field label="Google Drive">
              <Btn small variant={cloud.connected ? "ghost" : "primary"} onClick={() => setCloud(c => ({ ...c, connected: !c.connected }))}>
                {cloud.connected ? "Disconnect" : "Connect Drive"}
              </Btn>
            </Field>
            <Field label="Auto-backup exports"><Toggle on={cloud.autobackup} onChange={v => setCloud(c => ({ ...c, autobackup: v }))}/></Field>
          </SectionCard>
        </div>
        <div>
          <SectionCard title="Storage">
            <Field label="Local data folder"><input value={storage.local} onChange={e => setStorage(s => ({ ...s, local: e.target.value }))} style={inp}/></Field>
            <Field label="Export folder"><input value={storage.export} onChange={e => setStorage(s => ({ ...s, export: e.target.value }))} style={inp}/></Field>
            <Field label="Export format"><Tag label="expenses_YYYY_MM.xlsx" color={T.teal}/></Field>
          </SectionCard>
          <SectionCard title="Security">
            <Field label="Encryption"><Tag label="End-to-end encrypted" color={T.teal}/></Field>
            <Field label="Change password"><Btn small variant="ghost">Change</Btn></Field>
            <Field label="Re-encrypt"><Btn small variant="ghost">Re-encrypt</Btn></Field>
          </SectionCard>
          <SectionCard title="Local Server (Mobile)">
            <Field label="LAN server"><div style={{ display: "flex", alignItems: "center", gap: 8 }}><StatusDot on={true}/><span style={{ fontSize: 12, color: T.teal }}>:7654</span></div></Field>
            <Field label="Endpoints"><Tag label="POST /expense · GET /expenses" color={T.muted}/></Field>
          </SectionCard>
        </div>
      </div>
    </div>
  )
}
