// ─── INSIGHTS, PROMPTS, SETTINGS — PREMIUM ──────────────────────
import { useState, useEffect } from "react"
import { invoke } from "@tauri-apps/api/core"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts"
import { T, INPUT_STYLE } from "../theme"
import { INIT_PROMPTS } from "../constants"
import { fmtRupee } from "../helpers"
import { Card, Btn, SectionTitle, FieldLabel, Tag, Spinner, StatusDot, Toggle } from "../components/primitives"


// ═══════════════════════════════════════════════════════════════════
// INSIGHTS
// ═══════════════════════════════════════════════════════════════════
export function Insights() {
  const [prompts] = useState(INIT_PROMPTS)
  const [active,  setActive ] = useState(prompts[0])
  const [state,   setState  ] = useState("idle")
  const [output,  setOutput ] = useState(null)

  const CustomTooltip = ({ active: a, payload, label }) => {
    if (!a || !payload?.length) return null
    return (
      <div style={{
        background: "rgba(255,255,255,0.92)", backdropFilter: "blur(8px)",
        border: `1px solid ${T.borderLight}`, borderRadius: T.radiusSm,
        padding: "10px 14px", boxShadow: T.shadowMd,
      }}>
        <div style={{ fontSize: 11, color: T.muted, marginBottom: 4, fontFamily: T.fontMono }}>{label}</div>
        {payload.map((p, i) => (
          <div key={i} style={{ fontSize: 13, fontWeight: 600, color: p.fill || T.text }}>
            {p.name}: {fmtRupee(p.value)}
          </div>
        ))}
      </div>
    )
  }

  function runInsight() {
    setState("loading"); setOutput(null)
    setTimeout(() => {
      setOutput({
        text: [
          "Your top category in the last 30 days is Food (₹3,770 — 33% of total), followed by Utilities at ₹3,200.",
          "Recommendation: Food spending is 22% above your 6-month average. Reducing delivery orders by 2/week could save ₹600–800/month.",
        ],
        chart: [
          { cat: "Food", now: 3770, prev: 2900 },
          { cat: "Utilities", now: 3200, prev: 2800 },
          { cat: "Entertainment", now: 1849, prev: 2200 },
          { cat: "Groceries", now: 1820, prev: 1600 },
          { cat: "Transport", now: 650, prev: 900 },
        ],
      })
      setState("done")
    }, 2000)
  }

  return (
    <div style={{ animation: "slideUp 0.4s ease" }}>
      <SectionTitle>Insights</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "250px 1fr", gap: 22 }}>

        {/* Prompt list */}
        <div>
          <div style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 12, fontFamily: T.fontMono, fontWeight: 500 }}>
            Saved Prompts
          </div>
          {prompts.map((p, i) => (
            <div key={p.id} onClick={() => { setActive(p); setState("idle"); setOutput(null) }} style={{
              padding: "14px 16px", borderRadius: T.radiusSm, marginBottom: 8, cursor: "pointer",
              background: active.id === p.id
                ? `linear-gradient(135deg, ${T.tealLight} 0%, #F0FAF8 100%)`
                : T.gradCard,
              border: `1.5px solid ${active.id === p.id ? T.teal : T.borderLight}`,
              backdropFilter: T.glass,
              transition: "all 0.2s",
              boxShadow: active.id === p.id ? `0 2px 12px ${T.teal}15` : T.shadowSm,
              animation: `fadeIn 0.3s ease ${i * 0.05}s both`,
            }}>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>{p.title}</div>
              <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>{p.tags.map(t => <Tag key={t} label={t}/>)}</div>
              {p.lastRun && <div style={{ fontSize: 10, color: T.muted, marginTop: 6, fontFamily: T.fontMono }}>ran {p.lastRun}</div>}
            </div>
          ))}
        </div>

        {/* Output panel */}
        <div>
          <Card style={{ marginBottom: 18 }}>
            <FieldLabel>Prompt</FieldLabel>
            <div style={{ fontSize: 14, lineHeight: 1.7, marginBottom: 16, color: T.text }}>{active.prompt}</div>
            <Btn onClick={runInsight} variant={state === "loading" ? "ghost" : "primary"}>
              {state === "loading" ? "Running…" : "▶ Run Prompt"}
            </Btn>
          </Card>

          {state === "loading" && (
            <Card style={{
              background: `linear-gradient(135deg, ${T.tealLight} 0%, #F0FAF8 100%)`,
              border: `1px solid ${T.teal}20`,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <Spinner/>
                <span style={{ fontSize: 13, color: T.teal, fontWeight: 500 }}>Ollama is thinking…</span>
              </div>
            </Card>
          )}

          {state === "done" && output && (
            <div style={{ animation: "slideUp 0.3s ease" }}>
              <Card style={{ marginBottom: 18 }}>
                <FieldLabel>AI Analysis</FieldLabel>
                {output.text.map((p, i) => (
                  <p key={i} style={{ fontSize: 14, lineHeight: 1.75, marginBottom: i < output.text.length - 1 ? 12 : 0 }}>{p}</p>
                ))}
              </Card>
              <Card>
                <FieldLabel>This Period vs Last Period</FieldLabel>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={output.chart} barGap={3} barCategoryGap="30%">
                    <XAxis dataKey="cat" tick={{ fontSize: 11, fill: T.muted }} axisLine={false} tickLine={false}/>
                    <YAxis hide/>
                    <Tooltip content={<CustomTooltip/>}/>
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }}/>
                    <Bar dataKey="prev" fill={T.sand} stroke={T.border} strokeWidth={0.5} radius={[4, 4, 0, 0]} name="Last period"/>
                    <Bar dataKey="now" fill={T.teal} radius={[4, 4, 0, 0]} name="This period"/>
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


// ═══════════════════════════════════════════════════════════════════
// PROMPTS
// ═══════════════════════════════════════════════════════════════════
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

  return (
    <div style={{ animation: "slideUp 0.4s ease" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 24 }}>
        <SectionTitle>Prompt Library</SectionTitle>
        <Btn small onClick={() => setShowNew(!showNew)}>+ New Prompt</Btn>
      </div>

      {showNew && (
        <Card style={{ marginBottom: 22, borderLeft: `3px solid ${T.teal}`, animation: "scaleIn 0.2s ease" }}>
          <FieldLabel>Title</FieldLabel>
          <input value={draft.title} onChange={e => setDraft(d => ({ ...d, title: e.target.value }))} placeholder="e.g. Weekend Spending Check" style={{ ...INPUT_STYLE, marginBottom: 12 }}/>
          <FieldLabel>Tags (comma separated)</FieldLabel>
          <input value={draft.tags} onChange={e => setDraft(d => ({ ...d, tags: e.target.value }))} placeholder="Monthly, Trip…" style={{ ...INPUT_STYLE, marginBottom: 12 }}/>
          <FieldLabel>Prompt Text</FieldLabel>
          <textarea value={draft.prompt} onChange={e => setDraft(d => ({ ...d, prompt: e.target.value }))} placeholder="What should Ollama analyze?" rows={3} style={{ ...INPUT_STYLE, resize: "none", lineHeight: 1.6, marginBottom: 14 }}/>
          <div style={{ display: "flex", gap: 8 }}>
            <Btn small onClick={save}>Save</Btn>
            <Btn small variant="ghost" onClick={() => setShowNew(false)}>Cancel</Btn>
          </div>
        </Card>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {prompts.map((p, i) => (
          <Card key={p.id} style={{
            borderLeft: `3px solid ${T.teal}`,
            animation: `fadeIn 0.3s ease ${i * 0.05}s both`,
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: T.fontSerif, fontSize: 17, fontWeight: 600, marginBottom: 8, letterSpacing: "-0.02em" }}>{p.title}</div>
                <div style={{ fontSize: 13, color: T.muted, lineHeight: 1.7, marginBottom: 12 }}>{p.prompt}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  {p.tags.map(t => <Tag key={t} label={t}/>)}
                  {p.lastRun && <span style={{ fontSize: 10, color: T.mutedLight, fontFamily: T.fontMono }}>last run {p.lastRun}</span>}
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


// ═══════════════════════════════════════════════════════════════════
// SETTINGS
// ═══════════════════════════════════════════════════════════════════
export function Settings() {
  const [ollama,  setOllama ] = useState({ model: "llama3.2", url: "http://localhost:11434" })
  const [ollamaStatus, setOllamaStatus] = useState("checking")
  const [ollamaModels] = useState(["llama3.2","llama3.1","mistral","gemma2","phi3","qwen2.5","deepseek-r1","deepseek-coder"])
  const [testing, setTesting] = useState(false)
  const [storage, setStorage] = useState({ local: "~/Documents/Lagoon", export: "~/Documents/Lagoon/exports" })
  const [cloud,   setCloud  ] = useState(() => {
    const token = localStorage.getItem("lagoon-drive-token")
    const email = localStorage.getItem("lagoon-drive-email")
    const ab = localStorage.getItem("lagoon-drive-autobackup") === "true"
    return { connected: !!token, autobackup: ab, email: email || "", syncing: false }
  })

  useEffect(() => {
    let mounted = true
    async function checkOllama() {
      try {
        setOllamaStatus("checking")
        const res = await fetch(ollama.url, { method: "HEAD", signal: AbortSignal.timeout(2000) })
        if (mounted) setOllamaStatus(res.ok ? "connected" : "disconnected")
      } catch { if (mounted) setOllamaStatus("disconnected") }
    }
    checkOllama()
    const interval = setInterval(checkOllama, 15000)
    return () => { mounted = false; clearInterval(interval) }
  }, [ollama.url])

  async function testConnection() {
    setTesting(true)
    try {
      const res = await fetch(ollama.url + "/api/tags", { signal: AbortSignal.timeout(3000) })
      setOllamaStatus(res.ok ? "connected" : "disconnected")
    } catch { setOllamaStatus("disconnected") }
    finally { setTesting(false) }
  }

  async function connectDrive() {
    setCloud(c => ({ ...c, syncing: true }))
    try {
      const res = await invoke("connect_drive")
      localStorage.setItem("lagoon-drive-token", res.access_token)
      localStorage.setItem("lagoon-drive-email", res.email)
      localStorage.setItem("lagoon-drive-autobackup", "true")
      setCloud({ connected: true, autobackup: true, email: res.email, syncing: false })
    } catch (e) {
      console.error(e)
      setCloud(c => ({ ...c, syncing: false }))
    }
  }

  function disconnectDrive() { 
    localStorage.removeItem("lagoon-drive-token")
    localStorage.removeItem("lagoon-drive-email")
    localStorage.removeItem("lagoon-drive-autobackup")
    setCloud({ connected: false, autobackup: false, email: "", syncing: false }) 
  }

  function toggleAutoBackup(v) {
    localStorage.setItem("lagoon-drive-autobackup", v ? "true" : "false")
    setCloud(c => ({ ...c, autobackup: v }))
  }

  const inp = { ...INPUT_STYLE, maxWidth: 200, fontSize: 13 }

  function SectionCard({ title, icon, accentColor, children }) {
    return (
      <Card style={{ marginBottom: 18, overflow: "hidden" }}>
        <div style={{
          display: "flex", alignItems: "center", gap: 10,
          paddingBottom: 14, marginBottom: 14,
          borderBottom: `1px solid ${T.borderLight}`,
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: T.radiusSm - 2, flexShrink: 0,
            background: `linear-gradient(135deg, ${(accentColor || T.teal)}18 0%, ${(accentColor || T.teal)}08 100%)`,
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16,
            border: `1px solid ${(accentColor || T.teal)}15`,
          }}>{icon}</div>
          <div style={{ fontFamily: T.fontSerif, fontSize: 16, fontWeight: 600, letterSpacing: "-0.02em" }}>{title}</div>
        </div>
        {children}
      </Card>
    )
  }

  function Field({ label, note, children }) {
    return (
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "11px 0", borderBottom: `1px solid ${T.borderLight}`,
      }}>
        <div>
          <span style={{ fontSize: 13, color: T.text, minWidth: 180, display: "block" }}>{label}</span>
          {note && <span style={{ fontSize: 10, color: T.muted, display: "block", marginTop: 2 }}>{note}</span>}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>{children}</div>
      </div>
    )
  }

  return (
    <div style={{ animation: "slideUp 0.4s ease" }}>
      <SectionTitle>Settings</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        <div>
          {/* Ollama */}
          <SectionCard title="Ollama Configuration" icon="🧠" accentColor={T.teal}>
            <Field label="Model" note="LLM for AI insights">
              <select value={ollama.model} onChange={e => setOllama(o => ({ ...o, model: e.target.value }))} style={{ ...inp, maxWidth: 160 }}>
                {ollamaModels.map(m => <option key={m}>{m}</option>)}
              </select>
            </Field>
            <Field label="Server URL" note="Default: localhost:11434">
              <input value={ollama.url} onChange={e => setOllama(o => ({ ...o, url: e.target.value }))} style={inp}/>
            </Field>
            <Field label="Status">
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {ollamaStatus === "checking" ? <Spinner size={12}/> : <StatusDot on={ollamaStatus === "connected"}/>}
                <span style={{
                  fontSize: 12, fontFamily: T.fontMono,
                  color: ollamaStatus === "connected" ? T.green : ollamaStatus === "checking" ? T.muted : T.coral,
                }}>
                  {ollamaStatus === "connected" ? "Connected" : ollamaStatus === "checking" ? "Checking…" : "Disconnected"}
                </span>
              </div>
            </Field>
            <div style={{ marginTop: 14, display: "flex", gap: 8 }}>
              <Btn small variant={ollamaStatus === "connected" ? "ghost" : "primary"} onClick={testConnection} disabled={testing}>
                {testing ? "Testing…" : "⟳ Test Connection"}
              </Btn>
            </div>
            {ollamaStatus === "disconnected" && (
              <div style={{
                marginTop: 14, padding: "12px 16px", borderRadius: T.radiusSm,
                background: `linear-gradient(135deg, ${T.coralLight} 0%, #FFF5F2 100%)`,
                border: `1px solid ${T.coral}15`, fontSize: 12, color: T.coral, lineHeight: 1.6,
                animation: "fadeIn 0.2s ease",
              }}>
                <strong>Ollama not reachable.</strong> Start it with:
                <div style={{
                  fontFamily: T.fontMono, fontSize: 11, marginTop: 8,
                  padding: "8px 12px", background: T.sidebar, color: T.tealMid,
                  borderRadius: T.radiusXs,
                }}>
                  $ ollama serve
                </div>
              </div>
            )}
          </SectionCard>

          {/* Cloud Backup */}
          <SectionCard title="Cloud Backup" icon="☁️" accentColor={T.amber}>
            <Field label="Google Drive" note={cloud.connected ? cloud.email : "Sync exports to your Drive"}>
              {cloud.syncing ? (
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <Spinner size={12} color={T.amber}/>
                  <span style={{ fontSize: 12, color: T.amber, fontFamily: T.fontMono }}>Connecting…</span>
                </div>
              ) : (
                <Btn small variant={cloud.connected ? "ghost" : "primary"} onClick={cloud.connected ? disconnectDrive : connectDrive}>
                  {cloud.connected ? "Disconnect" : "🔗 Connect Drive"}
                </Btn>
              )}
            </Field>
            {cloud.connected && (
              <Field label="Auto-backup exports" note="Uploads .xlsx after each export">
                <Toggle on={cloud.autobackup} onChange={v => setCloud(c => ({ ...c, autobackup: v }))}/>
              </Field>
            )}
          </SectionCard>
        </div>

        <div>
          {/* Storage */}
          <SectionCard title="Storage" icon="💾" accentColor={T.muted}>
            <Field label="Local data folder" note="SQLite database location">
              <input value={storage.local} onChange={e => setStorage(s => ({ ...s, local: e.target.value }))} style={inp}/>
            </Field>
            <Field label="Export folder" note="Where .xlsx exports are saved">
              <input value={storage.export} onChange={e => setStorage(s => ({ ...s, export: e.target.value }))} style={inp}/>
            </Field>
            <Field label="Export format"><Tag label="expenses_YYYY_MM.xlsx" color={T.teal}/></Field>
          </SectionCard>

          {/* Security */}
          <SectionCard title="Security" icon="🔒" accentColor={T.green}>
            <Field label="Encryption"><Tag label="End-to-end encrypted" color={T.green}/></Field>
            <Field label="Change password"><Btn small variant="ghost">Change</Btn></Field>
            <Field label="Re-encrypt database" note="Rotate encryption key"><Btn small variant="ghost">Re-encrypt</Btn></Field>
          </SectionCard>

          {/* Local Server */}
          <SectionCard title="Local Server (Mobile)" icon="📱" accentColor={T.teal}>
            <Field label="LAN server">
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <StatusDot on={true}/>
                <span style={{ fontSize: 12, color: T.teal, fontFamily: T.fontMono }}>Running on :7654</span>
              </div>
            </Field>
            <Field label="Endpoints"><Tag label="POST /expense · GET /expenses" color={T.muted}/></Field>
          </SectionCard>
        </div>
      </div>
    </div>
  )
}
