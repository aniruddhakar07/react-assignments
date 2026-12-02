# Assignment 8 — Expense Tracker & Financial Analytics (`FinPulse Pro`)

A responsive **Expense Tracker Single Page Application (SPA)** developed with **React 19**, **Recharts**, and **Vite 6**. It enables users to record, categorize, edit, delete, filter, and analyze their income and expenses with three interactive charts, monthly summary KPIs, budget utilization tracking, 1-click CSV export, and automatic `localStorage` persistence.

---

## 🚀 Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- npm

### Quick Start
```bash
# 1. Navigate to the project directory
cd Assignment_8_Expense_Tracker

# 2. Install dependencies
npm install

# 3. Start the Vite development server
npm run dev
```

Open the printed localhost URL in your browser (typically **http://localhost:5176** or **http://localhost:5173**).

### Build for Production
```bash
npm run build
npm run preview
```

---

## ✨ Features

- **Controlled Transaction Form (Add & Edit Expense / Income)**:
  - Full React controlled inputs with real-time validation for **Title / Description**, **Amount**, **Transaction Type** (`Expense` vs `Income`), **Category**, **Payment Method** (`UPI`, `Credit Card`, `Debit Card`, `Net Banking`, `Cash`), **Date**, and optional **Notes**.
  - **Inline Editing**: Click the edit button on any transaction to load its fields into the controlled form and save updates seamlessly.
- **Delete Transactions with 1-Click Undo**:
  - Delete individual transactions with an interactive toast notification featuring a **1-Click Undo** button to restore accidentally deleted items.
  - Includes a **Clear All** utility with 2-step confirmation.
- **Monthly Summary & Budget Goal Tracker**:
  - Period selector in the top navbar supporting individual months (`October 2026`, `September 2026`, etc.) or **All Months (Full History)**.
  - Four Executive KPI cards:
    1. **Net Balance & Savings** (with calculated **Savings Rate %** badge)
    2. **Total Income** (with deposit count)
    3. **Total Expenses** (with transaction count & **Daily Average Spend**)
    4. **Monthly Budget Utilization** (interactive progress bar transitioning from *Safe* `<75%` to *Warning* `75–99%` to *Exceeded* `≥100%`, with a modal to customize the monthly budget target).
- **Three Interactive Charts (powered by `recharts`)**:
  1. **Pie / Donut Chart — Expenses by Category**: Displays spending share per category with custom tooltips, center total spend readout, and an interactive legend (click any slice or category row to filter the ledger).
  2. **Bar Chart — Income vs. Expense Comparison**: Grouped bar chart comparing inflow vs. outflow with a toggle between **Monthly Trend** (across all months) and **Weekly Breakdown** (`Weeks 1–4` of the active period).
  3. **Area / Line Chart — Per-Day Expenses Trend**: Chronological daily spending curve with a dashed **Daily Average** reference benchmark and peak spending day callout.
- **Multi-Dimensional Filtering, Search & Sorting**:
  - Live keyword search across transaction title, category, payment method, and notes.
  - Filter by **Type** (`All`, `Expenses`, `Income`), **Category** (9 Expense + 5 Income categories), and **Payment Method**.
  - Sort by **Date** (`Newest First` / `Oldest First`), **Amount** (`High to Low` / `Low to High`), or **Title** (`A to Z`).
- **1-Click Export to CSV**:
  - Downloads a UTF-8 BOM-encoded `.csv` spreadsheet (`FinPulse_Expenses_<Period>.csv`) compatible with Microsoft Excel and Google Sheets, including all filtered rows plus summary totals (`Total Income`, `Total Expense`, `Net Savings`).
- **Automatic `localStorage` Persistence**:
  - Automatically syncs all user-entered transactions, monthly budget targets, and currency preferences (`₹ INR`, `$ USD`, `€ EUR`, `£ GBP`) to `localStorage`.
  - Starts with a clean ledger so you can immediately record and track your own income and expenses.

---

## 📖 How to Use & Test Guide

### 1. Exploring the Monthly Summary & Switching Periods
1. Upon launch, the dashboard displays the **Current Month Overview** along with all 4 KPI cards and 3 interactive charts.
2. Use the **Month Selector** dropdown in the top header to switch between individual months or select **All Months (Full History)** to inspect multi-month totals.
3. Click **Budget Goal** in the header (or **Edit** on the Budget Utilization card) to open the **Configure Monthly Budget Modal** and test how the progress bar responds to different spending caps.

### 2. Adding & Editing Transactions (Controlled Form)
1. Locate the **Add Transaction** panel on the left side of the workspace.
2. Fill in the controlled fields:
   - **Type**: Toggle between `Expense` and `Income`.
   - **Title / Description**, **Amount**, **Date**, **Category**, **Payment Method**, and **Notes**.
3. Click **Add Expense Entry** (or **Add Income Entry**). Watch the KPI cards, Pie Chart, Bar Chart, Per-Day Line Chart, and Ledger update in real time.
4. Click the **Edit (pencil)** icon on any transaction row in the ledger to load it back into the form, modify its fields, and click **Save Transaction Changes**.

### 3. Interacting with the 3 Recharts Visualizations
- **Pie Chart (Expenses by Category)**: Hover over slices to inspect total spend, percentage share, and item count. Click any slice or category row in the legend to filter the transaction list below by that category.
- **Bar Chart (Income vs. Expense)**: Switch between the **Monthly** and **Weekly** tabs in the top-right corner of the card to compare inflow vs. outflow across months or week-by-week.
- **Per-Day Expenses Line Chart**: Hover along the daily curve to inspect each day's total expense, top item purchased, and how it compares against the dashed **Daily Avg** benchmark line.

### 4. Filtering, Searching, Deleting & Exporting CSV
1. Use the **Filter Bar** above the ledger to search keywords, filter by `Expenses` / `Income`, pick a specific `Category` or `Payment Mode`, or change the sort order.
2. Click the **Delete (trash)** icon on any transaction. A toast notification appears at the bottom-right with an **Undo** button—click **Undo** within 5 seconds to restore the transaction immediately.
3. Click **Export CSV** in the top navbar (or ledger header) to download the currently filtered transactions as a `.csv` spreadsheet.

---

## 📊 Categories Supported

| Type | Categories |
| :--- | :--- |
| **Expense (9)** | `Food & Dining`, `Housing & Rent`, `Transportation`, `Tech & Subscriptions`, `Shopping`, `Utilities & Bills`, `Healthcare`, `Entertainment`, `Education` |
| **Income (5)** | `Salary`, `Freelance`, `Investments`, `Grants & Stipend`, `Other Income` |

---

## 🛠️ Tech Stack

- **React 19**: Custom context provider (`ExpenseContext`), controlled form components, `useMemo` & `useCallback` optimizations
- **Recharts**: `PieChart`, `BarChart`, `AreaChart`, `ResponsiveContainer`, `ReferenceLine`, custom glassmorphism tooltips
- **Lucide React**: Modern financial & UI iconography
- **Vanilla CSS**: Responsive dark-mode glassmorphism design system (`Plus Jakarta Sans` + `JetBrains Mono`)
- **Vite 6**: Fast HMR development server and optimized production bundler

---

## 📁 Project Structure

```
Assignment_8_Expense_Tracker/
├── src/
│   ├── components/
│   │   ├── AnalyticsCharts.jsx    # 3 Recharts visualizations (Category Pie, Income/Expense Bar, Daily Line)
│   │   ├── BudgetModal.jsx        # Modal dialog to configure monthly budget target
│   │   ├── ErrorBoundary.jsx      # Runtime error boundary
│   │   ├── FilterBar.jsx          # Search, type, category, payment method, and sort controls
│   │   ├── Header.jsx             # Sticky top navbar with Month selector, Currency, Budget & CSV Export
│   │   ├── SummaryCards.jsx       # 4 Executive KPI cards (Balance, Income, Expense, Budget progress)
│   │   ├── TransactionForm.jsx    # Controlled Add/Edit form with validation & 1-click quick presets
│   │   └── TransactionList.jsx    # Filtered transaction ledger with inline edit, delete & clear actions
│   ├── context/
│   │   └── ExpenseContext.jsx     # Centralized state, localStorage persistence, metrics & CSV export
│   ├── data/
│   │   └── seedTransactions.js    # Category metadata, payment modes, quick presets & 30-item seed generator
│   ├── utils/
│   │   └── formatters.js          # Currency/date formatting, chart aggregators & UTF-8 BOM CSV builder
│   ├── App.jsx                    # Workspace layout, view tabs & Undo toast notification
│   ├── index.css                  # Dark glassmorphism design system and responsive layout rules
│   └── main.jsx                   # React DOM entry point
├── index.html
├── package.json
├── README.md
└── vite.config.js
```
