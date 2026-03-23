// ─── LAGOON THEME — PREMIUM ──────────────────────────────────────
// Refined design tokens with glassmorphism, gradients, and micro-animations.

export const T = {
  // Surfaces
  bg:         "#F8F5EE",
  sidebar:    "#0B1D2C",
  card:       "rgba(255,255,255,0.72)",
  cardSolid:  "#FFFFFF",
  border:     "rgba(205,195,180,0.45)",
  borderLight:"rgba(205,195,180,0.25)",
  sand:       "#F0E8D5",
  sandLight:  "#F7F3EA",

  // Text
  text:       "#1A2B3A",
  muted:      "#7A8B9A",
  mutedLight: "#A8B5C2",

  // Accent — teal
  teal:       "#1A8F82",
  tealLight:  "#E4F5F2",
  tealMid:    "#2BB5A5",

  // Semantic
  coral:      "#D95B3F",
  coralLight: "#FCECE6",
  green:      "#22A55A",
  greenLight: "#E6F7EE",
  amber:      "#C99630",
  amberLight: "#FDF5E3",

  // Gradients
  gradTeal:    "linear-gradient(135deg, #1A8F82 0%, #2BB5A5 100%)",
  gradCoral:   "linear-gradient(135deg, #D95B3F 0%, #E8845F 100%)",
  gradGreen:   "linear-gradient(135deg, #22A55A 0%, #34C97A 100%)",
  gradSidebar: "linear-gradient(180deg, #0B1D2C 0%, #0F2A3E 100%)",
  gradCard:    "linear-gradient(145deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.55) 100%)",
  gradAmber:   "linear-gradient(135deg, #C99630 0%, #E0B44A 100%)",

  // Shadows
  shadowSm:   "0 1px 3px rgba(15,30,45,0.05), 0 1px 2px rgba(15,30,45,0.03)",
  shadowMd:   "0 4px 16px rgba(15,30,45,0.07), 0 1px 4px rgba(15,30,45,0.04)",
  shadowLg:   "0 12px 40px rgba(15,30,45,0.10), 0 4px 12px rgba(15,30,45,0.05)",
  shadowXl:   "0 24px 64px rgba(15,30,45,0.14), 0 8px 24px rgba(15,30,45,0.06)",
  shadowGlow: "0 0 20px rgba(26,143,130,0.15)",
  shadowInner:"inset 0 1px 2px rgba(15,30,45,0.04)",

  // Blur
  glass:      "blur(12px) saturate(160%)",

  // Radius
  radius:     16,
  radiusSm:   10,
  radiusXs:   6,

  // Typography
  fontSerif:  "'Playfair Display', serif",
  fontSans:   "'DM Sans', sans-serif",
  fontMono:   "'DM Mono', monospace",
}

export const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700;800&family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700&family=DM+Mono:wght@400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  html, body, #root {
    height: 100%;
    background: ${T.bg};
  }

  body {
    font-family: ${T.fontSans};
    color: ${T.text};
    font-size: 14px;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  /* Subtle background texture */
  body::before {
    content: '';
    position: fixed;
    inset: 0;
    background:
      radial-gradient(ellipse at 20% 50%, rgba(26,143,130,0.04) 0%, transparent 50%),
      radial-gradient(ellipse at 80% 20%, rgba(201,150,48,0.03) 0%, transparent 50%),
      radial-gradient(ellipse at 50% 80%, rgba(217,91,63,0.02) 0%, transparent 50%);
    pointer-events: none;
    z-index: 0;
  }

  #root { position: relative; z-index: 1; }

  input, select, textarea, button { font-family: ${T.fontSans}; outline: none; }
  button { cursor: pointer; }
  select { cursor: pointer; }

  /* Animations */
  @keyframes spin       { to { transform: rotate(360deg) } }
  @keyframes fadeIn     { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: translateY(0) } }
  @keyframes slideUp    { from { opacity: 0; transform: translateY(16px) } to { opacity: 1; transform: translateY(0) } }
  @keyframes scaleIn    { from { opacity: 0; transform: scale(0.95) } to { opacity: 1; transform: scale(1) } }
  @keyframes pulseGlow  {
    0%, 100% { box-shadow: 0 0 0 0 rgba(26,143,130,0.4) }
    50%      { box-shadow: 0 0 0 6px rgba(26,143,130,0) }
  }
  @keyframes shimmer {
    0%   { background-position: -200% 0 }
    100% { background-position: 200% 0 }
  }
  @keyframes float {
    0%, 100% { transform: translateY(0) }
    50%      { transform: translateY(-3px) }
  }

  /* Focus ring */
  input:focus, select:focus, textarea:focus {
    border-color: ${T.teal} !important;
    box-shadow: 0 0 0 3px rgba(26,143,130,0.12), ${T.shadowSm} !important;
    transition: border-color 0.2s, box-shadow 0.2s !important;
  }

  /* Scrollbar */
  ::-webkit-scrollbar { width: 5px; height: 5px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(150,140,125,0.25); border-radius: 10px; }
  ::-webkit-scrollbar-thumb:hover { background: rgba(150,140,125,0.4); }

  /* Selection */
  ::selection { background: rgba(26,143,130,0.15); color: ${T.text}; }
`

export const INPUT_STYLE = {
  width: "100%", padding: "11px 14px", borderRadius: T.radiusSm,
  border: `1.5px solid ${T.border}`, fontSize: 14, color: T.text,
  background: "rgba(255,255,255,0.7)", fontFamily: T.fontSans,
  backdropFilter: "blur(4px)",
  transition: "border-color 0.2s, box-shadow 0.2s, background 0.2s",
}

export const SELECT_STYLE = {
  width: "100%", padding: "11px 14px", borderRadius: T.radiusSm,
  border: `1.5px solid ${T.border}`, fontSize: 14, color: T.text,
  background: "rgba(255,255,255,0.85)", fontFamily: T.fontSans,
  appearance: "none",
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%237A8B9A' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")`,
  backgroundRepeat: "no-repeat", backgroundPosition: "right 14px center", paddingRight: 36,
  transition: "border-color 0.2s, box-shadow 0.2s",
}
