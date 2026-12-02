# React Assignments Repository

A comprehensive collection of production-quality React applications demonstrating component design, unidirectional data flow, deep state management, external REST APIs, enterprise e-commerce with a custom PC builder, and multi-page single-page applications with React Router and JWT authentication.

---

## 📚 Assignments Overview

| Assignment | Directory | Core Features | Tech Stack |
| :--- | :--- | :--- | :--- |
| **Assignment 1** | [`Assignment_1_Personal_portfolio`](./Assignment_1_Personal_portfolio) | **Personal Portfolio**<br>Engineering-notebook dark aesthetic, responsive sticky navbar, categorized interactive skill pills, and a controlled contact form with real-time validation. | React 19, Vite, Custom CSS |
| **Assignment 2** | [`Assignment_2_Student_information_portal`](./Assignment_2_Student_information_portal) | **Student Information Portal**<br>Dual view modes (Cards & Table), interactive 8-semester grade editor, automatic CGPA calculation, live search, dynamic department filtering, and localStorage persistence. | React 19, Vite, Vanilla CSS |
| **Assignment 3** | [`Assignment_3_Employee_Directory`](./Assignment_3_Employee_Directory) | **Farm Employee Directory**<br>Agricultural staff management, multi-field validation (10-digit phone, dual addresses), real-time department statistics, 5-minute live expiring "New" badge ticker, and search/sort controls. | React 18, CRA (`react-scripts`), CSS |
| **Assignment 4** | [`Assignment_4_Weather_dashboard`](./Assignment_4_Weather_dashboard) | **Weather Dashboard**<br>Real-time atmospheric telemetry, dual-engine geocoding (OpenWeatherMap + Nominatim), GPS location, solar trajectory arc with countdown, 24h timeline with custom SVG sparkline, and animated weather backdrops. | React 19, Vite, Custom SVGs, CSS |
| **Assignment 5** | [`Assignment_5_Online_shopping_cart`](./Assignment_5_Online_shopping_cart) | **Modern Hardware Storefront & PC Builder**<br>10-category hardware catalog, live market price ticker, custom PC builder with socket & wattage compatibility checks, multi-currency switcher (₹, $, €, £), promo coupons, and complete simulated checkout. | React 19, Vite, Tailwind CSS 3, React Router v7 |
| **Assignment 6** | [`Assignment_6_Task_Manager`](./Assignment_6_Task_Manager) | **Task Manager with Routing**<br>Nested layout routing, dynamic deep links (`/tasks/:id`), URL search parameter sync, task lifecycle workflow (`Raised` → `Pending` → `Closed`), completed archive with 1-click restore, and route guard toggle. | React 19, Vite, Lucide Icons, Vanilla CSS, React Router v7 |
| **Assignment 7** | [`Assignment_7_Authentication_System`](./Assignment_7_Authentication_System) | **Authentication System & Route Protection**<br>Complete user authentication (Login / Register / Logout), simulated RFC 7519 JWT tokens, interactive JWT debugger modal, live password strength meter, Remember Me persistence, and strict route guarding. | React 19, Vite, Lucide Icons, Custom CSS, React Router v7 |
| **Assignment 8** | [`Assignment_8_Expense_Tracker`](./Assignment_8_Expense_Tracker) | **Expense Tracker (`FinPulse Pro`)**<br>Controlled expense & income forms, monthly summary KPIs & budget utilization tracker, category/method filtering, Recharts visualizations (Category Pie, Income vs. Expense Bar, Daily Trend Line), UTF-8 CSV export, and `localStorage` persistence. | React 19, Vite, Recharts, Lucide Icons, Custom CSS |
| **Assignment 9** | [`Assignment_9_Blog_Application`](./Assignment_9_Blog_Application) | **Blog Application using CRUD**<br>Full CRUD blog platform backed by JSON Server (`db.json`) & Axios with rich text, multi-image galleries, embedded YouTube/HTML5 video players, strict 1,000-word limit progress bar, keyword search, and loading/error/empty state handling. | React 19, Vite, Axios, JSON Server, Lucide Icons, Custom CSS |
| **Assignment 10** | [`Assignment_10_Movie_Search_Application`](./Assignment_10_Movie_Search_Application) | **Movie Search Application (`CinePulse`)**<br>OMDb API cinema explorer with a Node.js backend API proxy (keeping `OMDB_API_KEY` hidden server-side), custom `useDebounce` hook (450ms), in-memory query & detail caching, multi-source ratings (IMDb, Rotten Tomatoes, Metacritic), resilient poster fallback artwork, pagination, and `localStorage` Favorites. | React 19, Vite, Node.js Proxy, OMDb API, Lucide Icons, Custom CSS |
| **Assignment 11** | [`Assignment_11_React_Dashboard`](./Assignment_11_React_Dashboard) | **React Analytics Dashboard (`NexusOMS`)**<br>Enterprise order management analytics dashboard featuring KPI widgets (Revenue, Sales, Orders, Customers), Recent Orders table, Recharts Revenue/Sales Trend Line Chart & Order Status Pie Chart, 4-state colored status indicators, and Date Range/Category/Status filters. | React 18, Vite, Material UI (MUI v6), Recharts |
| **Assignment 12** | [`Assignment_12_Redux_Ecommerce`](./Assignment_12_Redux_Ecommerce) | **E-Commerce Application using Redux Toolkit (`FluxMart`)**<br>Full-featured Redux Toolkit storefront (`configureStore`, `createEntityAdapter`, `createAsyncThunk`, memoized `createSelector`, custom analytics & persistence middleware) connected live to Fake Store API with INR (`₹`) pricing, promo codes, GST/shipping calculation, protected checkout, order history, live RTK Action Logger drawer, and 19 Vitest tests. | React 18, Vite, Redux Toolkit, React Router v7, Vitest |
| **Assignment 13** | [`Assignment_13_Student_Attendance_System`](./Assignment_13_Student_Attendance_System) | **Student Attendance Management System (`AttendSync Redux`)**<br>Centralized Redux Toolkit attendance platform with student CRUD, class roll call (`P`, `A`, `L`, `PL`, `E`) with duplicate prevention & update mode, configurable 45% low-attendance alert monitor, daily/monthly/subject/student reports, lazy-loaded Recharts visualizations, UTF-8 CSV export, live Redux Action Monitor, and 31 Vitest tests. | React 18, Vite, Redux Toolkit, Recharts, Vitest |

---

## 🛠️ Quick Start Guide

Each assignment is a standalone project with its own `package.json` and dependency tree.

To run any assignment locally:

```bash
# 1. Clone the repository
git clone https://github.com/aniruddhakar07/react-assignments.git
cd react-assignments

# 2. Navigate into any assignment folder, e.g., Assignment 5:
cd Assignment_5_Online_shopping_cart

# 3. Install dependencies
npm install

# 4. Start the development server
npm run dev     # (or 'npm start' for Assignment 3)
```

Refer to each assignment's individual `README.md` for complete feature breakdowns, step-by-step usage instructions, and configuration options.

---

## 👤 Author

**Aniruddha Kar**  
BCA Student, Techno India University, Kolkata  
- **GitHub**: [@aniruddhakar07](https://github.com/aniruddhakar07)
- **LinkedIn**: [aniruddhakar-dev](https://www.linkedin.com/in/aniruddhakar-dev/)
