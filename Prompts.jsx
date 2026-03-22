// Prompts.jsx
import { useState } from "react"
import { T } from "./theme.js"
import { INIT_PROMPTS } from "./helpers.js"
import { Card, SectionTitle, Btn, FieldLabel, Tag, INPUT_STYLE } from "./components.jsx"

export default function Prompts() {
  const [prompts, setPrompts] = useState(INIT_PROMPTS)
  const [showNew, setShowNew] = useState(false)
  const [draft,   setDraft  ] = useState({ title:"", tags:"", prompt:"" })

  function save() {
    if (!draft.title || !draft.prompt) return
    setPrompts(p => [...p, {
      id: Date.now(), title: draft.title,
      tags: draft.tags.split(",").map(t => t.trim()).filter(Boolean),
      prompt: draft.prompt, lastRun: null,
    }])
    setDraft({ title:"", tags:"", prompt:"" })
    setShowNew(false)
  }

  return (
    <div style={{ animation:"fadeIn 0.3s ease" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <SectionTitle>Prompt Library</SectionTitle>
        <Btn small onClick={() => setShowNew(!showNew)}>+ New Prompt</Btn>
      </div>

      {showNew && (
        <Card style={{ marginBottom:20, borderLeft:`3px solid ${T.teal}`, borderTopLeftRadius:0, borderBottomLeftRadius:0, animation:"fadeIn 0.2s ease" }}>
          <FieldLabel>Title</FieldLabel>
          <input value={draft.title} onChange={e => setDraft(d => ({ ...d, title:e.target.value }))}
            placeholder="e.g. Weekend spending check" style={{ ...INPUT_STYLE, marginBottom:10 }}/>
          <FieldLabel>Tags (comma separated)</FieldLabel>
          <input value={draft.tags} onChange={e => setDraft(d => ({ ...d, tags:e.target.value }))}
            placeholder="Monthly, Trip, Dining…" style={{ ...INPUT_STYLE, marginBottom:10 }}/>
          <FieldLabel>Prompt text</FieldLabel>
          <textarea value={draft.prompt} onChange={e => setDraft(d => ({ ...d, prompt:e.target.value }))}
            placeholder="What should Ollama analyze or generate?" rows={3}
            style={{ ...INPUT_STYLE, resize:"none", lineHeight:1.6, marginBottom:12 }}/>
          <div style={{ display:"flex", gap:8 }}>
            <Btn small onClick={save}>Save</Btn>
            <Btn small variant="ghost" onClick={() => setShowNew(false)}>Cancel</Btn>
          </div>
        </Card>
      )}

      <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
        {prompts.map(p => (
          <Card key={p.id} style={{ borderLeft:`3px solid ${T.teal}`, borderTopLeftRadius:0, borderBottomLeftRadius:0 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
              <div style={{ flex:1 }}>
                <div style={{ fontFamily:"'Playfair Display', serif", fontSize:17, fontWeight:600, color:T.text, marginBottom:6 }}>{p.title}</div>
                <div style={{ fontSize:13, color:T.muted, lineHeight:1.7, marginBottom:10 }}>{p.prompt}</div>
                <div style={{ display:"flex", gap:8, flexWrap:"wrap", alignItems:"center" }}>
                  {p.tags.map(t => <Tag key={t} label={t}/>)}
                  {p.lastRun && <span style={{ fontSize:10, color:T.mutedLight, fontFamily:"'DM Mono', monospace" }}>last run {p.lastRun}</span>}
                </div>
              </div>
              <div style={{ display:"flex", gap:8, marginLeft:16, flexShrink:0 }}>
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
