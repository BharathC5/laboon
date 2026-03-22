// theme.js — Lagoon design tokens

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
  body { font-family: 'DM Sans', sans-serif; color: ${T.text}; }
  input, select, textarea, button { font-family: 'DM Sans', sans-serif; outline: none; }
  button { cursor: pointer; }
  select { cursor: pointer; }
  @keyframes spin   { to { transform: rotate(360deg) } }
  @keyframes fadeIn { from { opacity:0; transform:translateY(6px) } to { opacity:1; transform:translateY(0) } }
  ::-webkit-scrollbar { width: 4px }
  ::-webkit-scrollbar-thumb { background: ${T.border}; border-radius: 4px }
`

export const CAT_COLORS = {
  Food: "#E76F51",
  Transport: "#264653",
  Entertainment: "#E9C46A",
  Groceries: "#F4A261",
  Utilities: "#2A9D8F",
  Travel: "#457B9D",
  Health: "#6A994E",
  Other: "#6B7A8D",
}

export const CAT_ICONS = {
  Food: "🍽", Transport: "🚗", Entertainment: "🎬",
  Groceries: "🛒", Utilities: "💡", Travel: "✈", Health: "❤️", Other: "📌",
}

export const CATEGORIES  = ["Food","Transport","Entertainment","Groceries","Utilities","Travel","Health","Other"]
export const SPLIT_MODES = ["Equal","Unequal","Percentage","Shares"]
