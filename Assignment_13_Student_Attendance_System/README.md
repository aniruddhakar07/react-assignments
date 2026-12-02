# Assignment 13 — Student Attendance Management System (Redux Toolkit)

A full-featured, dark-mode **Student Attendance Management System** (**AttendSync Redux**) built with **React 18**, **Redux Toolkit (`@reduxjs/toolkit` + `react-redux`)**, **Recharts**, and **Vitest**. Engineered around centralized Redux state management, it demonstrates **`configureStore()`**, multi-slice architecture (`studentsSlice`, `attendanceSlice`, `subjectsSlice`, `filtersSlice`), **`createAsyncThunk()`** & **`extraReducers`** async workflows, **strict duplicate attendance prevention**, **memoized `createSelector` analytics**, **custom Redux middleware** (live Action Monitor Drawer + `localStorage` auto-persistence), configurable **Low-Attendance Alerts**, interactive **Recharts** dashboards, and filtered **Daily / Monthly / Subject / Student Reports with 1-Click CSV Export**.

---

## 🚀 Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- npm

### Quick Start
```bash
# 1. Navigate to the project directory
cd Assignment_13_Student_Attendance_System

# 2. Install dependencies
npm install

# 3. Start the Vite development server
npm run dev
```

Open the printed localhost URL in your browser (typically **http://localhost:5173**).

### Run Automated Tests & Production Build
```bash
# Run all Vitest Redux Toolkit unit tests
npm test

# Build for production
npm run build

# Preview production bundle locally
npm run preview
```

---

## ✨ Features & Assignment Requirements Coverage

### 1. Centralized Redux Toolkit Architecture (`src/store/`)
- **`configureStore()` (`src/store/store.js`)**: Combines four dedicated feature slices with custom middleware (`persistenceMiddleware` and `actionMonitorMiddleware`) and exports `createAppStore()` for isolated test runs.
- **`studentsSlice` (`src/store/slices/studentsSlice.js`)**:
  - Full CRUD for student records (`id`, `name`, `department`, `semester`, `section`, `email`) with case-insensitive **unique Student ID enforcement**.
  - Async thunks **`fetchStudentsAsync`** and **`saveStudentAsync`** wired via `extraReducers` (`pending` / `fulfilled` / `rejected`).
- **`attendanceSlice` (`src/store/slices/attendanceSlice.js`)**:
  - Normalized record store keyed by composite key `${studentId}::${subject}::${date}`.
  - **Strict Duplicate Prevention**: Attempting to mark or save a duplicate entry for the same `(student, subject, date)` is automatically blocked with structured warning metadata unless **Update Mode** (`allowUpdate: true`) is explicitly enabled.
  - Configurable **Low-Attendance Alert Threshold** (`10%`–`95%`, defaulting to **`45%`**).
  - Async thunk **`saveAttendanceBatchAsync`** persisting an entire class roll-call session via `extraReducers` with loading indicators, error banners, and Retry support.
  - Cross-slice integrity via `extraReducers`: deleting a student automatically cleans up their attendance records, and editing a student's ID seamlessly re-keys their attendance entries.
- **`subjectsSlice` (`src/store/slices/subjectsSlice.js`)**:
  - Pre-configured academic subjects across **BCA**, **Computer Science (CS)**, **Information Technology (IT)**, **Electronics (ECE)**, and **Mechanical (ME)** plus inline **Custom Subject creation**.
- **`filtersSlice` (`src/store/slices/filtersSlice.js`)**:
  - Manages active navigation tab, Student Directory search & filters (`department`, `semester`, `section`), Roll Call session selector (`date`, `subject`, `semester`, `section`, `department`), and Report filters (`reportView`, `studentId`, `subject`, `semester`, `startDate`, `endDate`).

### 2. All Five Attendance Statuses & Formula
| Code | Status | Color | Counts as Attended? |
| :--- | :--- | :--- | :--- |
| **`P`** | **Present** | Emerald Green (`#10b981`) | Yes — on-time attendance |
| **`A`** | **Absent** | Crimson Rose (`#f43f5e`) | No — unexcused absence |
| **`L`** | **Late** | Amber Orange (`#f59e0b`) | Yes — tracked separately in Late KPI |
| **`PL`** | **Internship Placed** | Violet Purple (`#8b5cf6`) | Yes — excused for industry internship |
| **`E`** | **Official Engagement** | Cyan Blue (`#06b6d4`) | Yes — excused for official college duty/event |

**Attendance Percentage Formula:**
```text
Attendance % = (P + L + PL + E) / Total Marked Classes × 100
```

### 3. Memoized Derived State (`createSelector` in `src/store/selectors.js`)
- `selectFilteredStudents`: Real-time search by Student ID / Name / Email combined with Department, Semester, and Section filters.
- `selectClassRollCallRoster`: Merges registered class students with any existing saved attendance entry for `(date, subject)` to power duplicate guards and Update Mode.
- `selectOverallMetrics`: Executive KPI totals for **Total Students**, **Present (`P`)**, **Absent (`A`)**, **Late (`L`)**, **Internship (`PL`)**, **Official Engagement (`E`)**, and overall attendance rate.
- `selectStudentAttendanceSummaries` & `selectLowAttendanceStudents`: Individual percentage calculation (`0–100%`) and automatic `< threshold` flagging (without falsely flagging brand-new students who have 0 marked classes).
- `selectSubjectSummaries` & `selectDateSummaries`: Aggregated breakdowns by Subject and chronological Date.
- `selectDailyReport` & `selectMonthlyReport`: Multi-dimensional filtered Daily and Monthly reports (by Student, Subject, Semester, and Date Range).

### 4. Custom Middleware (`src/store/middleware/`)
- **`actionMonitorMiddleware.js`**: Measures execution time (ms), logs every dispatched Redux action to the console, and streams live action telemetry into the toggleable **Redux Action Monitor Drawer** in the header (filterable by slice & search).
- **`persistenceMiddleware.js`**: Automatically syncs `students`, `attendance.records`, `subjects`, and `lowAttendanceThreshold` to `localStorage` across page refreshes.

### 5. Dashboard, Interactive Recharts Visualizations & Reports
- **Clean-Data Start**: Launches with **0 pre-seeded students** so you can immediately register your own real students, mark attendance, view live charts, and export reports.
- **4 Interactive Recharts Visualizations**:
  1. **Bar Chart — Attendance % by Subject** with a dashed horizontal threshold `ReferenceLine`.
  2. **Bar Chart — Individual Student Attendance %** (bars dynamically colored **Emerald** when `>= threshold` and **Crimson** when `< threshold`).
  3. **Donut / Pie Chart — Status Distribution** (`P`, `A`, `L`, `PL`, `E`).
  4. **Area Chart — Attendance Trend by Date**.
- **Reports & UTF-8 BOM CSV Export**: Switch between **Daily Report** (Detailed Log & Daily Totals), **Monthly Report**, **By Subject Summary**, and **By Student Summary**, filter by Student, Subject, Semester, and Date Range, and download a formatted `.csv` file in 1 click.
- **Simulate API Failure Toggle**: Available in the top **Utilities** menu to intentionally reject `createAsyncThunk` calls and test `extraReducers` error banners + Retry recovery.

---

## 📖 How to Use & Test Guide

1. **Add Your Students**:
   - On first launch, click **Add First Student** to enter your own students with Student ID, Name, Department, Semester, Section, and Email.
2. **Test Configurable Low-Attendance Alerts**:
   - On the **Dashboard**, drag the **Alert Threshold** slider (e.g., from `45%` to `75%` or `30%`) and watch the **Low-Attendance Alert Monitor**, the red dashed `ReferenceLine`, and the Crimson/Emerald student bars update instantaneously.
3. **Test Strict Duplicate Prevention & Update Mode**:
   - Open **Mark Attendance**, pick a `(Date, Subject)` that already has saved records, and click **Attempt Save (Test Duplicate Guard)** while Lock Mode is active — observe Redux rejecting the duplicate submission cleanly.
   - Click **Enable Update Mode**, adjust a student's status (`P`, `A`, `L`, `PL`, or `E`), and save to intentionally update the existing session.
4. **Test Async Thunk Failure & Retry + Redux Action Monitor**:
   - Click **Utilities → Simulate API Failure: ON**, try adding a student or saving attendance, observe the `rejected` error banner, toggle failure back OFF, and click **Retry**.
   - Open **Redux Monitor** in the top bar to inspect every `sync`, `pending`, `fulfilled`, and `rejected` dispatch with execution timings.
5. **Test Reports & CSV Export**:
   - Open **Reports & CSV**, switch across **Daily Report**, **Monthly Report**, **By Subject Summary**, and **By Student Summary**, apply Student/Subject/Semester/Date Range filters, and click **Export CSV**.

---

## 🛠️ Tech Stack

- **React 18.3.1** — Declarative UI & hooks
- **Redux Toolkit (`@reduxjs/toolkit`) & `react-redux`** — `configureStore`, `createSlice`, `createAsyncThunk`, `createSelector`, custom middleware
- **Recharts (`recharts`)** — Interactive `BarChart`, `PieChart`, `AreaChart`, `ReferenceLine`, custom dark tooltips
- **Lucide React (`lucide-react`)** — Crisp vector iconography
- **Vitest (`vitest`)** — Unit tests covering slices, duplicate prevention, async thunks, and memoized selectors
- **Vite 6 & Custom Vanilla CSS** — Dark indigo/slate glassmorphism theme (`Plus Jakarta Sans` + `JetBrains Mono`)

---

## 📁 Project Structure

```text
Assignment_13_Student_Attendance_System/
├── src/
│   ├── __tests__/
│   │   ├── attendanceSlice.test.js    # Statuses, duplicate guard, threshold & async batch thunk tests
│   │   ├── selectors.test.js          # Percentages, alerts, subject/date & daily/monthly report tests
│   │   └── studentsSlice.test.js      # Student CRUD, duplicate ID guard & async thunk tests
│   ├── api/
│   │   └── attendanceApi.js           # Mock async API backed by localStorage + failure simulator
│   ├── components/
│   │   ├── ActionMonitorDrawer.jsx    # Live slide-over Redux Action Monitor Drawer
│   │   ├── AsyncStatusBanner.jsx      # Pending spinners, error banners with Retry & save toasts
│   │   ├── AttendanceCharts.jsx       # 4 Recharts charts (Subject, Student, Status Donut, Date Trend)
│   │   ├── DashboardView.jsx          # Executive KPIs, Low-Attendance Alert panel & charts
│   │   ├── EmptyStateCard.jsx         # Clean-Data Start card with Add First Student CTA
│   │   ├── Header.jsx                 # Sticky dark glass navbar, tabs, Monitor & Utilities menu
│   │   ├── MarkAttendanceView.jsx     # Roll Call roster, 1-click P/A/L/PL/E buttons & duplicate guard
│   │   ├── ReportsView.jsx            # Daily, Monthly, Subject & Student reports + CSV export
│   │   ├── StatusBadge.jsx            # Color-coded status pills & Attendance Formula legend
│   │   ├── StudentDirectoryView.jsx   # Searchable/filterable student directory + cascade delete
│   │   └── StudentFormModal.jsx       # Add/Edit student modal with unique Student ID validation
│   ├── data/
│   │   └── constants.js               # Status metadata, departments, semesters, default subjects
│   ├── store/
│   │   ├── middleware/
│   │   │   ├── actionMonitorMiddleware.js  # Console logger + live Action Monitor stream
│   │   │   └── persistenceMiddleware.js    # Automatic localStorage sync & hydration
│   │   ├── slices/
│   │   │   ├── attendanceSlice.js     # Normalized attendance map, duplicate prevention & async batch
│   │   │   ├── filtersSlice.js        # Directory, Roll Call & Report filter states
│   │   │   ├── studentsSlice.js       # Student registry & async fetch/save thunks
│   │   │   └── subjectsSlice.js       # Academic subjects catalog + custom subject creation
│   │   ├── selectors.js               # Memoized createSelector derived analytics & reports
│   │   └── store.js                   # configureStore() & createAppStore() factory
│   ├── utils/
│   │   └── csvExport.js               # RFC 4180 UTF-8 BOM CSV generator & date formatters
│   ├── App.jsx                        # Main application container wired to Redux Toolkit
│   ├── index.css                      # Dark glassmorphism design system & responsive layouts
│   └── main.jsx                       # React DOM entry point wrapped in <Provider store={store}>
├── index.html
├── package.json
├── README.md
├── vercel.json
└── vite.config.js
```
