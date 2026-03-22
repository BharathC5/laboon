# Lagoon (Laboon) 🌊

A modern, desktop-first personal finance and expense-splitting application built with **Tauri**, **React**, and **Vite**. Track expenses, split bills with friends, visualize your spending, and get AI-powered financial insights using Ollama.

## Features ✨
- **Comprehensive Dashboard:** View your balance, monthly spending trends, and category distribution at a glance.
- **Split & Settle Up:** Effortlessly divide bills among up to 15 people and track balances over time.
- **Transactions Management:** Filter by custom time periods and categories.
- **AI Insights:** Generate AI-driven insights on your spending using local Ollama models.
- **Modular & Customizable:** Swap out themes, custom categories, or period filters in a few clicks.

## Tech Stack 🛠️
- **Frontend:** React 19, Vite, Recharts (for data visualization)
- **Desktop Framework:** Tauri v2
- **Data Export:** xlsx (Excel/CSV exports)

## Getting Started 🚀

### Prerequisites
- Node.js (v18+)
- Rust & Cargo (for Tauri)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/BharathC5/laboon.git
   cd lagoon
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run the app in development mode:**
   ```bash
   npm run tauri dev
   ```

## Project Structure 📁

- `src/App.jsx`: Root component, shared state, and routing.
- `src/theme.js` & `src/constants.js`: UI tokens, color palettes, and global app configuration.
- `src/helpers.js`: Core logic for balancing, splitting amounts, formatting, and filtering.
- `src/views/`: Main feature pages (`Dashboard`, `Transactions`, `People`, and `Insights`).
- `src/modals/`: Interactive multi-step forms (e.g., `ExpenseModal`, `SettleUpModal`).
- `src/components/`: Reusable UI elements (`primitives.jsx`, `PeriodPicker`, `Sidebar`).

## Connecting to Tauri Backend

Search for `// TODO:` in the codebase to find stubs where Tauri `invoke()` calls should be placed to connect with the Rust or SQLite backend. Key areas include:
- `modals/ExpenseModal.jsx` -> Save/update expenses.
- `modals/SettleUpModal.jsx` -> Record settlement history.
- `App.jsx` -> Persist new friends/people.

## Customization

You can easily modify default behaviors by editing specific files:
- **UI & Themes:** Edit `theme.js`.
- **Defaults:** Change initial data in `constants.js`.
- **New Split Modes:** Update `constants.js` and `helpers.js`.

## License 📄
This project is open-source and free to use.
