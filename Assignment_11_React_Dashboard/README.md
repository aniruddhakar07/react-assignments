# Assignment 11 — Order Management Analytics Dashboard

An enterprise-grade **Order Management System (OMS) & Revenue Analytics Dashboard** built with **React 18**, **Material UI (MUI v6)**, and **Recharts**. Designed for real-time executive telemetry, it features multi-dimensional filtering (**Date Range**, **Product Category**, **Order Status**, and **Search**), four KPI summary widgets (**Revenue**, **Sales**, **Orders**, **Customers**) with embedded sparklines, an interactive **Revenue & Sales Trend Line Chart**, an interactive **Order Status Distribution Pie Chart**, colored status indicators across all four fulfillment states (`Completed`, `Processing`, `Pending`, `Cancelled`), and a sortable, paginated **Recent Orders** Material UI table with live status transitions and order creation.

---

## 🚀 Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- npm

### Quick Start
```bash
# 1. Navigate to the project directory
cd Assignment_11_React_Dashboard

# 2. Install dependencies
npm install

# 3. Start the Vite development server
npm run dev
```

Open the printed localhost URL in your browser (typically **http://localhost:5173**).

### Build for Production
```bash
npm run build
npm run preview
```

---

## ✨ Features & Assignment Requirements Coverage

### 1. Four Executive KPI Widgets (`KpiWidgetsGrid.jsx`)
- **Revenue Widget**: Displays recognized net revenue (`$`), gross order volume (`$`), period-over-period growth badge (`+X.X%`), and an embedded Recharts mini-sparkline.
- **Sales Widget**: Displays total units sold (`Units`), Average Order Value (`AOV $`), period-over-period growth badge, and an embedded Recharts sparkline.
- **Orders Widget**: Displays total filtered order count, completion rate percentage (`%`), fulfilled vs. active queue summary, and a multi-segment colored status bar.
- **Customers Widget**: Displays unique active customers count, returning customer rate (`%`), and Average Revenue Per Customer (`ARPU $`).

### 2. Graphical Analytics with Recharts
- **Revenue / Sales Trend → Line Chart (`RevenueSalesLineChart.jsx`)**:
  - Built with Recharts (`ResponsiveContainer`, `LineChart`, `Line`, `XAxis`, `YAxis`, `CartesianGrid`, `Tooltip`, `Legend`, `ReferenceLine`).
  - Supports toggling between **Dual Metric (Revenue $ + Sales Units)**, **Revenue ($)** (Net Recognized Revenue, Gross Order Volume, Average Order Value), and **Units & Orders** (Units Sold, Total Orders, Completed Orders).
  - Supports switching time-bucket granularity between **Daily**, **Weekly**, and **Monthly** intervals.
- **Order Status → Pie Chart (`OrderStatusPieChart.jsx`)**:
  - Built with Recharts (`ResponsiveContainer`, `PieChart`, `Pie`, `Cell`, `Tooltip`).
  - Visualizes the real-time distribution of orders across `Completed`, `Processing`, `Pending`, and `Cancelled` with a center KPI readout and interactive 2×2 status cards.
  - Clicking any pie slice or status card filters the entire dashboard by that status.

### 3. Colored Status Indicators (`StatusIndicator.jsx`)
- **Completed**: Emerald Green (`#10b981`) glowing indicator dot + Material UI pill badge.
- **Processing**: Electric Blue (`#3b82f6`) animated pulsing indicator dot + Material UI pill badge.
- **Pending**: Amber Gold (`#f59e0b`) indicator dot + Material UI pill badge.
- **Cancelled**: Crimson Rose (`#ef4444`) indicator dot + Material UI pill badge.
- Includes inline status dropdowns (`InteractiveStatusSelect`) directly inside the Recent Orders table and Order Inspector Dialog so changing any order's status recalculates KPIs, the Line Chart, and the Pie Chart immediately.

### 4. Multi-Dimensional Filtering (`FilterToolbar.jsx`)
- **Date Range**:
  - Quick date preset chips (`All Time (90D)`, `Last 7 Days`, `Last 14 Days`, `Last 30 Days`, `Last 60 Days`, `Custom Range`).
  - Explicit **Start Date (`From`)** and **End Date (`To`)** Material UI date pickers (`TextField type="date"`).
- **Category**:
  - Filter by product category (`All Categories`, `Computing & Hardware`, `Electronics`, `Audio & Peripherals`, `Smart Home`, `Enterprise Software`, `Accessories`) via Material UI `Select` or interactive Category Performance cards.
- **Status**:
  - Filter by order fulfillment status (`All Statuses`, `Completed`, `Processing`, `Pending`, `Cancelled`) via Material UI `Select`, quick status indicator pills with live badge counts, or the Order Status Pie Chart.
- **Instant Search & 1-Click Reset**:
  - Filter by Order ID (`ORD-9048`), Customer Name, Email, Company, Product, or SKU, and reset all active filters with a single click.

### 5. Recent Orders Material UI Table & Interactive Modals
- **Recent Orders Table (`RecentOrdersTable.jsx`)**:
  - Sortable columns (`Order ID`, `Order Date`, `Customer`, `Product & Category`, `Qty`, `Amount`, `Payment`, `Order Status`), customer avatars, SKU/category chips, inline status selector, and pagination (`8`, `10`, `15`, `25`, `50` rows per page).
- **Order Details Inspector Modal (`OrderDetailsDialog.jsx`)**:
  - Click any table row or the eye icon to inspect full customer account details, logistics metadata, itemized financial breakdown, and 1-click status transitions.
- **Create New Order Modal (`CreateOrderDialog.jsx`)**:
  - Create custom orders with your own customer details, product name, quantity, unit price, category, status, and payment method, and watch all KPI widgets and Recharts graphs update in real time.
- **CSV Export & `localStorage` Persistence**:
  - Starts with a clean dashboard ready for your own order records, automatically persisted to `localStorage`, with 1-click CSV export for filtered orders.

---

## 📖 How to Use & Test Guide

1. **Test Date Range, Category, and Status Filters**:
   - Click **Last 7 Days**, **Last 14 Days**, or **Last 30 Days** in the filter bar, or pick custom **Start Date** and **End Date** values.
   - Select a **Product Category** (e.g., `Computing & Hardware` or `Enterprise Software`) from the dropdown or click one of the category cards in the **Category Revenue & Sales Breakdown** strip.
   - Click any of the colored **Quick Status Filter** pills (`Completed`, `Processing`, `Pending`, `Cancelled`) or click a slice in the **Order Status Pie Chart**.
   - Observe how all 4 KPI widgets, the Recharts Line Chart, the Recharts Pie Chart, and the Recent Orders table update instantaneously.
2. **Test the Recharts Line Chart Modes**:
   - In the **Revenue & Sales Trend (Line Chart)** header, toggle between **Revenue + Sales**, **Revenue ($)**, and **Units & Orders**, and switch granularity between **Daily**, **Weekly**, and **Monthly**.
3. **Test Live Order Status Updates**:
   - In the **Recent Orders Directory** table, click any order's colored status badge (e.g., change `#ORD-9045` from `Pending` to `Completed` or `Cancelled`) and watch the Revenue KPI, Completion Rate, and Pie Chart slices update in real time.
4. **Create a New Order**:
   - Click **New Order** in the top navigation bar, enter a customer name and email, pick a category and product, and submit.

---

## 🛠️ Tech Stack

- **React 18**: Component state management, memoized analytics pipelines (`useMemo`), and `localStorage` persistence
- **Material UI (`@mui/material`, `@mui/icons-material`, `@emotion/react`, `@emotion/styled`)**: Dark theme design system, `Table`, `TableSortLabel`, `TablePagination`, `Dialog`, `Select`, `TextField`, `Chip`, `Avatar`, `Snackbar`, `Alert`
- **Recharts (`recharts`)**: Interactive `LineChart`, `PieChart`, `AreaChart` sparklines, `ResponsiveContainer`, custom tooltips, and dual-axis series
- **Vite 6**: Fast ES module bundler and development server

---

## 📁 Project Structure

```
Assignment_11_React_Dashboard/
├── src/
│   ├── components/
│   │   ├── CategoryPerformanceBar.jsx # Interactive category revenue & share cards
│   │   ├── CreateOrderDialog.jsx      # Material UI modal for adding new orders
│   │   ├── DashboardHeader.jsx        # Sticky top AppBar with CSV export & New Order
│   │   ├── FilterToolbar.jsx          # Date Range, Category, Status & Search controls
│   │   ├── KpiWidgetsGrid.jsx         # Revenue, Sales, Orders & Customers KPI widgets
│   │   ├── OrderDetailsDialog.jsx     # Full order breakdown & status switcher modal
│   │   ├── OrderStatusPieChart.jsx    # Recharts PieChart for order status distribution
│   │   ├── RecentOrdersTable.jsx      # Sortable, paginated Material UI Table
│   │   ├── RevenueSalesLineChart.jsx  # Recharts LineChart for revenue & sales trends
│   │   └── StatusIndicator.jsx        # Colored status dots, badges & inline selectors
│   ├── data/
│   │   └── mockOrders.js              # 43 pre-seeded orders, product catalog & status meta
│   ├── theme/
│   │   └── muiTheme.js                # Custom Material UI dark enterprise theme
│   ├── utils/
│   │   └── analytics.js               # Filter engine, KPI calculator, time-series & CSV export
│   ├── App.jsx                        # Main dashboard container & state orchestration
│   ├── index.css                      # Global dark theme & status pulse animations
│   └── main.jsx                       # React DOM entry point
├── index.html
├── package.json
├── README.md
└── vite.config.js
```
