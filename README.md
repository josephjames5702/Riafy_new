# Spendly — Personal Expense Tracker

> Practical test submission · Stack: Node.js + Express + SQLite + Vanilla JS

---

## How to Run

**Requirements:** Node.js ≥ 18

```bash
# 1. Install dependencies
npm install

# 2. Start the server
npm start

# 3. Open in browser
open http://localhost:3000
```

**Development (auto-restart on save):**
```bash
npm run dev
```

The SQLite database file is created automatically at `data/expenses.db` on first run — no setup needed.

---

## Features Checklist

| # | Requirement | Status | Notes |
|---|-------------|--------|-------|
| 1 | Add expense (Title, Amount, Category, Date, Note) | ✅ Done | Date defaults to today; Note is optional |
| 2 | View list sorted by date (most recent first) | ✅ Done | All fields displayed |
| 3 | Edit or delete any expense | ✅ Done | Edit re-opens prefilled form; delete requires confirmation |
| 4 | Monthly summary: total + breakdown by category | ✅ Done | Animated category bars + 4 stat cards |
| 5 | Filter by category, date range, title (partial match) | ✅ Done | Debounced search; server-side filtering; validates date range |

---

## Stack Choices & Tradeoffs

### Backend: Node.js + Express
**Why:** Fast to set up, huge ecosystem, non-blocking I/O. Express is minimal and explicit — easier to reason about than a full framework for a small app.

**Tradeoff:** No type safety out of the box. Would add TypeScript for a larger project.

### Database: SQLite via `better-sqlite3`
**Why:** Zero setup — single `.db` file, no server process. `better-sqlite3` is synchronous, which simplifies code flow. Indexes on `date` and `category` keep filter queries fast.

**Tradeoff:** Not suitable for multi-user concurrent writes at scale. For a team app, Postgres would be the next step (minimal schema change needed — just swap the driver).

**Why not a JSON file?** JSON files have no query capability, require loading the whole file to filter, and risk data corruption on concurrent writes. SQLite handles all of this correctly with zero cost.

### Frontend: Vanilla JS (no framework)
**Why:** Zero build step — you open `index.html` and it works. For a CRUD app of this size, React/Vue adds overhead without meaningful benefit. The app is split into three concerns: `api.js` (HTTP), `ui.js` (rendering), `app.js` (controller).

**Tradeoff:** No component reuse across a larger app. Would reach for React + React Query for a project with more views.

---

## Project Structure

```
expense-tracker/
├── backend/
│   ├── server.js     # Express routes + validation
│   └── db.js         # SQLite setup, schema, indexes
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── styles.css
│   └── js/
│       ├── api.js    # All HTTP calls
│       ├── ui.js     # Rendering helpers
│       └── app.js    # Event wiring, state, controller
├── data/             # Auto-created; holds expenses.db
├── package.json
└── README.md
```

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/expenses` | List expenses. Query params: `title`, `category`, `from`, `to` |
| `GET` | `/api/expenses/summary` | Monthly summary. Query param: `month` (YYYY-MM) |
| `POST` | `/api/expenses` | Create expense |
| `PUT` | `/api/expenses/:id` | Update expense |
| `DELETE` | `/api/expenses/:id` | Delete expense |

---

## What's Done vs Skipped

### Done
- All 5 requirements from the spec
- Server-side input validation with descriptive error messages
- Client-side validation (mirrors server rules, so no round-trips for simple mistakes)
- Date range validation (rejects `from > to` with a clear message)
- Empty state, loading state, error state with retry
- Delete confirmation dialog (prevents accidental deletes)
- Debounced title search (300ms) to avoid hammering the server on keystroke
- Keyboard navigation: Escape closes modals
- Responsive layout (works on mobile)

### Skipped (and why)
- **Authentication / multi-user:** Not in scope per spec
- **Test suite:** Not required; validation logic is straightforward and covered by the server's strict input checks
- **Deployment:** Runs locally as specified
- **Pagination:** Dataset is small; all matching results are returned. Would add cursor-based pagination for > 1,000 rows
- **Dark mode:** Not in requirements; clean light theme implemented instead
- **CSV export:** Nice-to-have, cut to stay within time

---

## Known Rough Edges

- `better-sqlite3` requires a native build step (`npm install` handles this via node-gyp). On some systems you may need Python 3 and build tools installed. If `npm install` fails, run: `npm install --ignore-scripts` and use the `better-sqlite3` pre-built binaries.
- The `data/` directory is `.gitignore`d — the SQLite file won't be committed. That's intentional; each developer gets a clean local DB.
- No HTTPS — fine for localhost, not for production.
