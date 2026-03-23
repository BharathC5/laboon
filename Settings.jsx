// Settings.jsx — DVP Design System enhanced
import { useState, useEffect } from "react"
import { T } from "./theme.js"
import { Card, SectionTitle, Btn, Tag, Toggle, StatusDot, INPUT_STYLE } from "./components.jsx"

// ── DVP Design Tokens ──────────────────────────────────────────
const DVP = {
  bg:       "#FAF6EF",
  surface:  "#FFFFFF",
  border:   "#EDE8DF",
  text:     "#0D2535",
  muted:    "#6B7A8D",
  amber:    "#D4A853",
  amberBg:  "#D4A85316",
  green:    "#27AE60",
  greenBg:  "#27AE6014",
  coral:    "#E76F51",
  coralBg:  "#E76F5114",
  teal:     "#2A9D8F",
  tealBg:   "#2A9D8F14",
  mono:     "'DM Mono', monospace",
  serif:    "'Playfair Display', serif",
  sans:     "'DM Sans', sans-serif",
  radius:   14,
}

export default function Settings() {
  // ── Ollama State ─────────────────────────────────────────────
  const [ollama, setOllama] = useState({
    model: "llama3.2",
    url: "http://localhost:11434",
  })
  const [ollamaStatus, setOllamaStatus] = useState("checking") // checking | connected | disconnected
  const [ollamaModels, setOllamaModels] = useState([
    "llama3.2", "llama3.1", "mistral", "gemma2", "phi3", "qwen2.5", "deepseek-r1", "deepseek-coder"
  ])
  const [testingConnection, setTestingConnection] = useState(false)

  // ── Storage State ────────────────────────────────────────────
  const [storage, setStorage] = useState({
    local: "~/Documents/Lagoon",
    export: "~/Documents/Lagoon/exports",
  })

  // ── Google Drive State ───────────────────────────────────────
  const [gdrive, setGdrive] = useState({
    connected: false,
    email: "",
    lastSync: null,
    autoBackup: false,
    syncing: false,
    folderId: "",
  })

  // ── Ollama Health Check ──────────────────────────────────────
  useEffect(() => {
    let mounted = true
    async function checkOllama() {
      try {
        setOllamaStatus("checking")
        const res = await fetch(ollama.url, { method: "HEAD", signal: AbortSignal.timeout(2000) })
        if (mounted) setOllamaStatus(res.ok ? "connected" : "disconnected")
      } catch {
        if (mounted) setOllamaStatus("disconnected")
      }
    }
    checkOllama()
    const interval = setInterval(checkOllama, 15000)
    return () => { mounted = false; clearInterval(interval) }
  }, [ollama.url])

  async function testOllamaConnection() {
    setTestingConnection(true)
    try {
      const res = await fetch(ollama.url + "/api/tags", { signal: AbortSignal.timeout(3000) })
      if (res.ok) {
        const data = await res.json()
        if (data.models && data.models.length > 0) {
          setOllamaModels(data.models.map(m => m.name))
        }
        setOllamaStatus("connected")
      } else {
        setOllamaStatus("disconnected")
      }
    } catch {
      setOllamaStatus("disconnected")
    } finally {
      setTestingConnection(false)
    }
  }

  // ── Google Drive Simulation ──────────────────────────────────
  function connectGoogleDrive() {
    setGdrive(g => ({ ...g, syncing: true }))
    // Simulated OAuth flow
    setTimeout(() => {
      setGdrive({
        connected: true,
        email: "user@gmail.com",
        lastSync: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
        autoBackup: true,
        syncing: false,
        folderId: "Lagoon Backups",
      })
    }, 1800)
  }

  function disconnectGoogleDrive() {
    setGdrive({
      connected: false, email: "", lastSync: null,
      autoBackup: false, syncing: false, folderId: "",
    })
  }

  function syncNow() {
    setGdrive(g => ({ ...g, syncing: true }))
    setTimeout(() => {
      setGdrive(g => ({
        ...g,
        syncing: false,
        lastSync: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
      }))
    }, 2000)
  }

  // ── Reusable Layout Components ───────────────────────────────
  const inp = { ...INPUT_STYLE, width: 200, fontSize: 13 }

  function SectionCard({ title, icon, children, accentColor }) {
    return (
      <Card style={{ marginBottom: 16, overflow: "hidden" }}>
        {/* Header bar */}
        <div style={{
          display: "flex", alignItems: "center", gap: 10,
          paddingBottom: 14, marginBottom: 14,
          borderBottom: `1px solid ${DVP.border}`,
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8, flexShrink: 0,
            background: (accentColor || DVP.teal) + "18",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 16,
          }}>
            {icon}
          </div>
          <div style={{
            fontFamily: DVP.serif, fontSize: 16, fontWeight: 600, color: DVP.text,
          }}>
            {title}
          </div>
        </div>
        {children}
      </Card>
    )
  }

  function Field({ label, children, note }) {
    return (
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "10px 0", borderBottom: `1px solid ${DVP.border}`,
      }}>
        <div>
          <span style={{ fontSize: 13, color: DVP.text, minWidth: 180, display: "block" }}>{label}</span>
          {note && <span style={{ fontSize: 10, color: DVP.muted, display: "block", marginTop: 2 }}>{note}</span>}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>{children}</div>
      </div>
    )
  }

  return (
    <div style={{ animation: "fadeIn 0.3s ease" }}>
      <SectionTitle>Settings</SectionTitle>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>

        {/* ═══════════ LEFT COLUMN ═══════════ */}
        <div>

          {/* ── Ollama Configuration ─────────────────────────── */}
          <SectionCard title="Ollama Configuration" icon="🧠" accentColor={DVP.teal}>
            <Field label="Model" note="Select the LLM to use for AI insights">
              <select
                value={ollama.model}
                onChange={e => setOllama(o => ({ ...o, model: e.target.value }))}
                style={{
                  ...inp, width: 160, appearance: "none",
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%236B7A8D' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")`,
                  backgroundRepeat: "no-repeat", backgroundPosition: "right 10px center", paddingRight: 30,
                }}
              >
                {ollamaModels.map(m => <option key={m}>{m}</option>)}
              </select>
            </Field>

            <Field label="Server URL" note="Default: http://localhost:11434">
              <input
                value={ollama.url}
                onChange={e => setOllama(o => ({ ...o, url: e.target.value }))}
                style={inp}
              />
            </Field>

            <Field label="Status">
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {ollamaStatus === "checking" ? (
                  <div style={{
                    width: 12, height: 12, borderRadius: "50%",
                    border: `2px solid ${DVP.teal}`, borderTopColor: "transparent",
                    animation: "spin 0.8s linear infinite",
                  }}/>
                ) : (
                  <StatusDot on={ollamaStatus === "connected"}/>
                )}
                <span style={{
                  fontSize: 12, fontFamily: DVP.mono,
                  color: ollamaStatus === "connected" ? DVP.green
                    : ollamaStatus === "checking" ? DVP.muted : DVP.coral,
                }}>
                  {ollamaStatus === "connected" ? "Connected"
                    : ollamaStatus === "checking" ? "Checking…" : "Disconnected"}
                </span>
              </div>
            </Field>

            {/* Test Connection Button */}
            <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
              <Btn
                small
                variant={ollamaStatus === "connected" ? "ghost" : "primary"}
                onClick={testOllamaConnection}
                disabled={testingConnection}
              >
                {testingConnection ? "Testing…" : "⟳ Test Connection"}
              </Btn>
              {ollamaStatus === "connected" && (
                <Btn small variant="ghost" onClick={() => window.open(ollama.url, "_blank")}>
                  Open Console ↗
                </Btn>
              )}
            </div>

            {/* Help text for disconnected state */}
            {ollamaStatus === "disconnected" && (
              <div style={{
                marginTop: 12, padding: "10px 14px", borderRadius: 10,
                background: DVP.coralBg, fontSize: 12, color: DVP.coral,
                lineHeight: 1.6, animation: "fadeIn 0.2s ease",
              }}>
                <strong>Ollama not reachable.</strong> Make sure Ollama is running:
                <div style={{ fontFamily: DVP.mono, fontSize: 11, marginTop: 6, padding: "6px 10px", background: "#0D2535", color: "#E8F7F5", borderRadius: 6 }}>
                  $ ollama serve
                </div>
              </div>
            )}
          </SectionCard>

          {/* ── Cloud Backup (Google Drive) ──────────────────── */}
          <SectionCard title="Cloud Backup" icon="☁️" accentColor={DVP.amber}>
            <Field label="Google Drive" note={gdrive.connected ? gdrive.email : "Sync exports to your Drive"}>
              {gdrive.syncing ? (
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{
                    width: 14, height: 14, borderRadius: "50%",
                    border: `2px solid ${DVP.amber}`, borderTopColor: "transparent",
                    animation: "spin 0.8s linear infinite",
                  }}/>
                  <span style={{ fontSize: 12, color: DVP.amber, fontFamily: DVP.mono }}>
                    {gdrive.connected ? "Syncing…" : "Connecting…"}
                  </span>
                </div>
              ) : (
                <Btn
                  small
                  variant={gdrive.connected ? "ghost" : "primary"}
                  onClick={gdrive.connected ? disconnectGoogleDrive : connectGoogleDrive}
                >
                  {gdrive.connected ? "Disconnect" : "🔗 Connect Drive"}
                </Btn>
              )}
            </Field>

            {gdrive.connected && (
              <>
                <Field label="Auto-backup exports" note="Uploads .xlsx after each export">
                  <Toggle
                    on={gdrive.autoBackup}
                    onChange={v => setGdrive(g => ({ ...g, autoBackup: v }))}
                  />
                </Field>

                <Field label="Drive folder" note="Where backups are stored">
                  <Tag label={`📁 ${gdrive.folderId}`} color={DVP.amber}/>
                </Field>

                <Field label="Last sync">
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <StatusDot on={true}/>
                    <span style={{ fontSize: 12, color: DVP.green, fontFamily: DVP.mono }}>
                      {gdrive.lastSync}
                    </span>
                  </div>
                </Field>

                <div style={{ marginTop: 12 }}>
                  <Btn small variant="ghost" onClick={syncNow} disabled={gdrive.syncing}>
                    {gdrive.syncing ? "Syncing…" : "↻ Sync Now"}
                  </Btn>
                </div>
              </>
            )}

            {/* Help text */}
            {!gdrive.connected && (
              <div style={{
                marginTop: 12, padding: "10px 14px", borderRadius: 10,
                background: DVP.amberBg, fontSize: 12, color: "#8B7730",
                lineHeight: 1.6,
              }}>
                Connect your Google account to automatically back up expense exports to Drive.
                Your data stays encrypted and private.
              </div>
            )}
          </SectionCard>
        </div>

        {/* ═══════════ RIGHT COLUMN ═══════════ */}
        <div>

          {/* ── Storage ──────────────────────────────────────── */}
          <SectionCard title="Storage" icon="💾" accentColor={DVP.muted}>
            <Field label="Local data folder" note="SQLite database location">
              <input
                value={storage.local}
                onChange={e => setStorage(s => ({ ...s, local: e.target.value }))}
                style={inp}
              />
            </Field>

            <Field label="Export folder" note="Where .xlsx exports are saved">
              <input
                value={storage.export}
                onChange={e => setStorage(s => ({ ...s, export: e.target.value }))}
                style={inp}
              />
            </Field>

            <Field label="Export format">
              <Tag label="expenses_YYYY_MM.xlsx" color={DVP.teal}/>
            </Field>
          </SectionCard>

          {/* ── Security ─────────────────────────────────────── */}
          <SectionCard title="Security" icon="🔒" accentColor={DVP.green}>
            <Field label="Encryption">
              <Tag label="End-to-end encrypted" color={DVP.green}/>
            </Field>

            <Field label="Change password">
              <Btn small variant="ghost">Change</Btn>
            </Field>

            <Field label="Re-encrypt database" note="Rotate encryption key">
              <Btn small variant="ghost">Re-encrypt</Btn>
            </Field>
          </SectionCard>

          {/* ── Local Server ─────────────────────────────────── */}
          <SectionCard title="Local Server (Mobile)" icon="📱" accentColor={DVP.teal}>
            <Field label="LAN server">
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <StatusDot on={true}/>
                <span style={{ fontSize: 12, color: DVP.teal, fontFamily: DVP.mono }}>Running on :7654</span>
              </div>
            </Field>

            <Field label="Endpoints">
              <Tag label="POST /expense · GET /expenses" color={DVP.muted}/>
            </Field>
          </SectionCard>
        </div>
      </div>
    </div>
  )
}
