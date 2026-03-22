// Settings.jsx
import { useState } from "react"
import { T } from "./theme.js"
import { Card, SectionTitle, Btn, Tag, Toggle, StatusDot, INPUT_STYLE } from "./components.jsx"

export default function Settings() {
  const [ollama,  setOllama ] = useState({ model:"llama3.2", url:"http://localhost:11434" })
  const [storage, setStorage] = useState({ local:"~/Documents/Lagoon", export:"~/Documents/Lagoon/exports" })
  const [cloud,   setCloud  ] = useState({ connected:false, autobackup:false })

  function SectionCard({ title, children }) {
    return (
      <Card style={{ marginBottom:16 }}>
        <div style={{ fontFamily:"'Playfair Display', serif", fontSize:16, fontWeight:600, color:T.text, paddingBottom:14, marginBottom:14, borderBottom:`1px solid ${T.border}` }}>
          {title}
        </div>
        {children}
      </Card>
    )
  }

  function Field({ label, children }) {
    return (
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"8px 0", borderBottom:`1px solid ${T.border}` }}>
        <span style={{ fontSize:13, color:T.text, minWidth:180 }}>{label}</span>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>{children}</div>
      </div>
    )
  }

  const inp = { ...INPUT_STYLE, width:200, fontSize:13 }

  return (
    <div style={{ animation:"fadeIn 0.3s ease" }}>
      <SectionTitle>Settings</SectionTitle>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>

        <div>
          <SectionCard title="Ollama Configuration">
            <Field label="Model">
              <select value={ollama.model} onChange={e => setOllama(o => ({ ...o, model:e.target.value }))} style={{ ...inp, width:150, appearance:"none" }}>
                {["llama3.2","llama3.1","mistral","gemma2","phi3","qwen2.5"].map(m => <option key={m}>{m}</option>)}
              </select>
            </Field>
            <Field label="URL">
              <input value={ollama.url} onChange={e => setOllama(o => ({ ...o, url:e.target.value }))} style={inp}/>
            </Field>
            <Field label="Status">
              <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                <StatusDot on={true}/>
                <span style={{ fontSize:12, color:T.teal }}>Connected</span>
              </div>
            </Field>
          </SectionCard>

          <SectionCard title="Cloud Backup">
            <Field label="Google Drive">
              <Btn small variant={cloud.connected ? "ghost" : "primary"} onClick={() => setCloud(c => ({ ...c, connected:!c.connected }))}>
                {cloud.connected ? "Disconnect" : "Connect Drive"}
              </Btn>
            </Field>
            <Field label="Auto-backup exports">
              <Toggle on={cloud.autobackup} onChange={v => setCloud(c => ({ ...c, autobackup:v }))}/>
            </Field>
            {cloud.connected && (
              <Field label="Last sync">
                <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                  <StatusDot on={true}/>
                  <span style={{ fontSize:12, color:T.teal }}>Mar 1, 2026</span>
                </div>
              </Field>
            )}
          </SectionCard>
        </div>

        <div>
          <SectionCard title="Storage">
            <Field label="Local data folder">
              <input value={storage.local} onChange={e => setStorage(s => ({ ...s, local:e.target.value }))} style={inp}/>
            </Field>
            <Field label="Export folder">
              <input value={storage.export} onChange={e => setStorage(s => ({ ...s, export:e.target.value }))} style={inp}/>
            </Field>
            <Field label="Export format"><Tag label="expenses_YYYY_MM.xlsx" color={T.teal}/></Field>
          </SectionCard>

          <SectionCard title="Security">
            <Field label="Encryption"><Tag label="End-to-end encrypted" color={T.teal}/></Field>
            <Field label="Change password"><Btn small variant="ghost">Change</Btn></Field>
            <Field label="Re-encrypt database"><Btn small variant="ghost">Re-encrypt</Btn></Field>
          </SectionCard>

          <SectionCard title="Local Server (Mobile)">
            <Field label="LAN server">
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <StatusDot on={true}/>
                <span style={{ fontSize:12, color:T.teal }}>Running on :7654</span>
              </div>
            </Field>
            <Field label="Endpoints"><Tag label="POST /expense · GET /expenses" color={T.muted}/></Field>
          </SectionCard>
        </div>
      </div>
    </div>
  )
}
