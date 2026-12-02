# Assignment 12 — E-Commerce Application using Redux Toolkit (FluxMart)

A modern, full-featured **E-Commerce Web Application** built with **React 18**, **Redux Toolkit (`@reduxjs/toolkit`)**, **React Redux**, **React Router v7**, and **Vitest**, connected live to the **Fake Store API** (`https://fakestoreapi.com`) with INR (`₹`) pricing by default. Designed around scalable centralized state management, it demonstrates `configureStore()`, `createEntityAdapter()`, `createAsyncThunk()` with `extraReducers`, memoized `createSelector()` pipelines, custom Redux middlewares (`analyticsMiddleware` + `persistenceMiddleware`), protected checkout routes, and an interactive in-app **Redux Middleware Action Logger & Store Inspector**.

---

## 🚀 Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- npm

### Quick Start
```bash
# 1. Navigate to the project directory
cd Assignment_12_Redux_Ecommerce

# 2. Install dependencies
npm install

# 3. Start the Vite development server
npm run dev
```

Open the printed localhost URL in your browser (typically **http://localhost:5173**).

### Run Automated Tests & Production Build
```bash
# Run all Vitest unit tests
npm test

# Build for production
npm run build

# Preview the production bundle locally
npm run preview
```

---

## ✨ Redux Toolkit Architecture & Features

### 1. Centralized Store Configuration (`src/store/store.js`)
- Configured with **`configureStore()`** combining five modular slices: `products`, `cart`, `auth`, `orders`, and `preferences`.
- Hydrates persisted `cart`, `auth`, `orders`, and `preferences` slices automatically from `localStorage` via `preloadedState` (`src/store/storage.js`).
- Attaches two custom Redux middlewares alongside RTK's default middleware chain (`analyticsMiddleware` and `persistenceMiddleware`).

### 2. Normalized Entity State (`src/store/slices/productsSlice.js`)
- Uses **`createEntityAdapter()`** (`productsAdapter`) to normalize live products fetched from `https://fakestoreapi.com/products` into `{ ids, entities }`, paired with cohesive custom studio photography under `public/products/` (`product-1.jpg`–`product-20.jpg`).
- Exports entity selectors (`selectAllProducts`, `selectProductById`, `selectProductIds`, `selectTotalProducts`).
- Manages category lists, live keyword search, category selection, dynamic maximum price slider, multi-mode sorting (`featured`, `price-asc`, `price-desc`, `title-asc`), and a 1-click **`Simulate API Error`** switch for evaluating error states and retry flows.

### 3. Asynchronous Thunks & `extraReducers`
- **`fetchProducts`**: Fetches live catalog products from `https://fakestoreapi.com/products` (with `simulateApiError` support for deterministic error/retry testing).
- **`fetchProductById`**: Fetches single products from `https://fakestoreapi.com/products/:id` and upserts them into the entity adapter cache via `productsAdapter.upsertOne` so deep links like `/product/5` work seamlessly.
- **`fetchCategories`**: Loads dynamic storefront categories from `https://fakestoreapi.com/products/categories`.
- **`loginUser`** (`src/store/slices/authSlice.js`): Simulated 450ms async authentication thunk with email/password validation and custom sign-in/registration support.
- **`placeOrder`** (`src/store/slices/ordersSlice.js`): Simulated 650ms async checkout thunk creating an immutable order receipt (`ORD-...`, timestamp, estimated delivery, items snapshot, pricing breakdown, shipping & payment details). `cartSlice` listens to `placeOrder.fulfilled` in `extraReducers` to clear the cart automatically.
- All `pending`, `fulfilled`, and `rejected` states are cleanly reflected in UI skeletons, loading spinners, toast feedback, and error cards with Retry actions.

### 4. Memoized Selectors (`src/store/selectors.js`)
- **`selectFilteredSortedProducts`**: Composes `selectAllProducts` with category, keyword search (`title` + `description` + `category`), max price, and sort order.
- **`selectCartSummary`**: Computes `itemCount`, `uniqueItems`, `subtotal`, `discountRate`, `discountAmount` (supporting promo codes `REDUX10`, `SAVE20`, `FREESHIP`, plus an automatic **5% Bulk Tier Discount** on 5+ items or orders reaching the ₹21,000 / $250 base threshold), **18% GST tax**, shipping (`FREE` at or above the ₹8,400 / $100 base threshold or with `FREESHIP`, else standard shipping converted to the active currency), and `finalTotal`.
- **`selectOrdersSummary`**: Derives `totalOrders`, `totalSpent`, `totalItemsOrdered`, and `recentOrders` sorted newest-first.
- **`selectRelatedProducts`**, **`selectCatalogPriceBounds`**, **`selectCartQuantityMap`**, and **`selectWishlistLookup`** prevent redundant recalculations across renders.

### 5. Custom Middleware (`src/store/middleware/`)
- **`analyticsMiddleware.js`**: Intercepts every dispatched Redux action, classifies its lifecycle (`sync`, `pending`, `fulfilled`, `rejected`), measures reducer execution latency in milliseconds, writes structured debug logs to the console, and streams events live to the toggleable **Redux Middleware Inspector (`RTK Log`) Drawer** in the Navbar.
- **`persistenceMiddleware.js`**: Automatically synchronizes `cart`, `auth`, `orders`, and `preferences` slices to `localStorage` only when persisted state references change, so the shopping cart, currency preference, catalog view mode, wishlist, and order history persist across page reloads without unnecessary writes.

### 6. Multi-Page Routing & Protected Views (`react-router-dom` v7)
- **`/`** — Product Catalog with category tabs, live search, max-price filter, sort dropdown, grid/list layout switcher, wishlist filter, Quick View modal, loading skeletons, empty state, and 1-click API Error Simulation + Retry card.
- **`/product/:id`** — Full Product Details showcase with studio frame, quantity selector, Add to Cart / Buy Now actions, wishlist toggle, and memoized Related Products grid.
- **`/cart`** — Shopping Cart with quantity steppers, free-shipping progress tracker, promo code entry with 1-click hint chips, full subtotal/discount/shipping/GST breakdown, and Checkout CTA.
- **`/login`** — Simulated Sign In / Register page with validation and automatic redirect back to the originally requested protected route.
- **`/checkout`** *(ProtectedRoute)* — Multi-section Checkout Workflow (Shipping Details, Payment Method selector for Card / UPI / COD, Order Review summary, async Place Order submission).
- **`/order-confirmation/:orderId`** *(ProtectedRoute)* — Confirmed Order Receipt with Order ID, estimated delivery date, itemized summary, and shipping/payment metadata.
- **`/orders`** *(ProtectedRoute)* — Order History dashboard with lifetime KPI cards (`Total Orders`, `Total Spent`, `Items Ordered`) and expandable itemized order cards.
- Includes `vercel.json` SPA rewrites so direct route refreshes work cleanly on Vercel deployments.

---

## 📖 Quick Testing & Evaluator Guide

### Demo Promo Codes (Cart Page `/cart`)
| Code | Effect |
| :--- | :--- |
| `REDUX10` | 10% off cart subtotal |
| `SAVE20` | 20% off cart subtotal |
| `FREESHIP` | Free express shipping on any order total |
| *Automatic Bulk Tier* | 5% off automatically when cart reaches 5+ items or ₹21,000 ($250 base) subtotal (when no percentage promo is active) |

### Authentication (`/login`)
Sign in or register using your own email address and any 6+ character password.

### Suggested Walkthrough
1. **Inspect Custom Middleware Live**: Click **RTK Log** in the top-right Navbar to open the slide-over **Redux Middleware Inspector** and watch `pending` / `fulfilled` / `rejected` / `sync` actions stream with millisecond timings, or switch to the **Live Store State** tab.
2. **Test Error & Retry Handling**: Click **Simulate API Error** on the Catalog hero banner to trigger a rejected `fetchProducts` thunk, inspect the error UI, then click **Disable Error Sim & Retry** to restore live products.
3. **Verify `localStorage` Persistence**: Add items to your cart, switch display currency (`INR` / `USD` / `EUR`), or toggle **Grid/List** view, then refresh the browser — your cart and preferences remain intact.
4. **Complete Protected Checkout**: Click **Proceed to Checkout** from `/cart` while signed out to verify the `ProtectedRoute` redirect to `/login`, sign in or register with your email, fill in your shipping & payment details, and place an order to see your confirmation receipt and updated `/orders` history.

---

## 🧪 Automated Unit Tests (`Vitest`)

Run `npm test` to execute all unit test suites under `src/__tests__/`:
- **`cartSlice.test.js`**: Tests adding/updating/removing items, promo code validation (`REDUX10`, `SAVE20`, `FREESHIP`), bulk 5% tier discount, 18% GST + shipping math, and `selectCartSummary` selector memoization.
- **`productsSlice.test.js`**: Tests `createEntityAdapter` normalization, `fetchProducts` async lifecycle (`pending`, `fulfilled`, `rejected` with mocked `fetch` and error simulation), `fetchProductById` cache upserts, and memoized `selectFilteredSortedProducts` filtering & sorting.
- **`authAndOrders.test.js`**: Tests `loginUser` async thunk validation & logout, `placeOrder` end-to-end checkout flow + automatic cart clearing + `selectOrdersSummary`, `analyticsMiddleware` action capture, and `persistenceMiddleware` hydration.

---

## 🛠️ Tech Stack

- **React 18** + **Vite 6**
- **Redux Toolkit (`@reduxjs/toolkit`)** & **React Redux (`react-redux`)**
- **React Router DOM (`react-router-dom` v7)**
- **Lucide React (`lucide-react`)** icons
- **Vitest (`vitest`)** unit test runner
- **Custom Vanilla CSS** dark glassmorphism design system (`Plus Jakarta Sans` + `JetBrains Mono`)

---

## 📁 Project Structure

```
Assignment_12_Redux_Ecommerce/
├── src/
│   ├── __tests__/
│   │   ├── authAndOrders.test.js          # Auth, checkout, orders & middleware unit tests
│   │   ├── cartSlice.test.js              # Cart reducer, promos & selectCartSummary tests
│   │   └── productsSlice.test.js          # Entity adapter, thunks & filter selector tests
│   ├── components/
│   │   ├── ActionLoggerDrawer.jsx         # Live Redux Middleware Inspector & Store State viewer
│   │   ├── Footer.jsx                     # Storefront footer with RTK architecture badges
│   │   ├── Navbar.jsx                     # Sticky nav, live cart summary, currency & RTK Log toggle
│   │   ├── ProductCard.jsx                # Grid/List product card with quick-add & wishlist
│   │   ├── ProductSkeleton.jsx            # Shimmer skeletons for catalog & details views
│   │   ├── ProtectedRoute.jsx             # Auth route guard with return-path redirect
│   │   ├── QuickViewModal.jsx             # Modal product preview with quantity picker
│   │   └── ToastHost.jsx                  # Animated toast notification stack
│   ├── pages/
│   │   ├── CartPage.jsx                   # Cart line items, promo codes & price summary
│   │   ├── CatalogPage.jsx                # Storefront catalog, filters, sort & error simulation
│   │   ├── CheckoutPage.jsx               # Protected shipping, payment & async order placement
│   │   ├── LoginPage.jsx                  # Async login/register with validation & return redirect
│   │   ├── OrderConfirmationPage.jsx      # Itemized receipt & delivery summary
│   │   ├── OrdersPage.jsx                 # Order history KPIs & expandable receipts
│   │   └── ProductDetailsPage.jsx         # Full product view & related products
│   ├── store/
│   │   ├── middleware/
│   │   │   ├── analyticsMiddleware.js     # Action lifecycle timer, logger & live subscriber feed
│   │   │   └── persistenceMiddleware.js   # Selective localStorage sync for persisted slices
│   │   ├── slices/
│   │   │   ├── authSlice.js               # loginUser thunk & session state
│   │   │   ├── cartSlice.js               # Cart items, promos & checkout-fulfilled cart reset
│   │   │   ├── ordersSlice.js             # placeOrder thunk & immutable order history
│   │   │   ├── preferencesSlice.js        # Persisted viewMode, currency & wishlist IDs
│   │   │   └── productsSlice.js           # createEntityAdapter, Fake Store API thunks & filters
│   │   ├── selectors.js                   # Memoized createSelector derivations
│   │   ├── storage.js                     # Safe localStorage load/save helpers
│   │   └── store.js                       # configureStore() with middleware & preloadedState
│   ├── utils/
│   │   ├── pricing.js                     # Promo codes, GST, shipping, bulk discount & formatting
│   │   └── toastBus.js                    # Lightweight pub/sub toast notification bus
│   ├── App.jsx                            # BrowserRouter route tree & layout shell
│   ├── index.css                          # Dark glassmorphism design system & responsive CSS
│   └── main.jsx                           # React 18 + Redux Provider entry point
├── index.html
├── package.json
├── README.md
├── vercel.json
└── vite.config.js
```
