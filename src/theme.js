// ─── LAGOON THEME ────────────────────────────────────────────────
// Edit colors here to retheme the entire app.

export const T = {
  bg:         "#FAF6EF",
  sidebar:    "#0D2535",
  teal:       "#2A9D8F",
  tealLight:  "#E8F7F5",
  coral:      "#E76F51",
  coralLight: "#FDF0EB",
  sand:       "#F5ECD7",
  card:       "#FFFFFF",
  border:     "#EDE8DF",
  text:       "#0D2535",
  muted:      "#6B7A8D",
  mutedLight: "#B0BAC6",
  green:      "#27AE60",
  greenLight: "#EAFAF1",
}

export const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=DM+Sans:wght@400;500&family=DM+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body, #root { height: 100%; background: ${T.bg}; }
  body { font-family: 'DM Sans', sans-serif; color: ${T.text}; font-size: 14px; }
  input, select, textarea, button { font-family: 'DM Sans', sans-serif; outline: none; }
  button { cursor: pointer; }
  select { cursor: pointer; }
  @keyframes spin   { to { transform: rotate(360deg) } }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: translateY(0) } }
  ::-webkit-scrollbar { width: 4px; height: 4px; }
  ::-webkit-scrollbar-thumb { background: ${T.border}; border-radius: 4px; }
`

export const INPUT_STYLE = {
  width: "100%", padding: "9px 12px", borderRadius: 8,
  border: `1px solid ${T.border}`, fontSize: 14, color: T.text,
  background: T.bg, fontFamily: "'DM Sans', sans-serif",
}

export const SELECT_STYLE = {
  width: "100%", padding: "9px 12px", borderRadius: 8,
  border: `1px solid ${T.border}`, fontSize: 14, color: T.text,
  background: T.card, fontFamily: "'DM Sans', sans-serif",
  appearance: "none",
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%236B7A8D' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")`,
  backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center", paddingRight: 32,
}
