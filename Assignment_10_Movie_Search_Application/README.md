# Assignment 10 — Movie Search Application (CinePulse)

A cinema discovery and movie search application built with **React 19**, **Vite 6**, and a dedicated **Node.js backend OMDb proxy**, featuring keystroke debouncing (`useDebounce`), in-memory query/details caching, multi-source critic & audience ratings (**IMDb**, **Rotten Tomatoes**, **Metacritic**), resilient cinema poster fallbacks, OMDb pagination, and a persistent **Favorites** watchlist.

---

## 🔒 Backend API Key Protection

The OMDb API key is stored **exclusively on the backend** inside `.env` (using `OMDB_API_KEY`, **without** a `VITE_` prefix) and is never sent to or exposed in the React frontend:
- The browser only calls `/api/omdb?...` on the local app origin.
- Vite proxies `/api` to the Node.js backend (`server/index.js` on port `3002`), which attaches `apikey` server-side before querying `https://www.omdbapi.com/`.
- `.env` is excluded by `.gitignore` so the secret key is never committed to Git.

---

## 🚀 Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [OMDb API Key](https://www.omdbapi.com/apikey.aspx)

### Quick Start
```bash
# 1. Navigate to the project directory
cd Assignment_10_Movie_Search_Application

# 2. Install dependencies
npm install

# 3. Configure your server-side OMDb API key in .env
# Copy .env.example to .env and set:
# OMDB_API_KEY=your_omdb_api_key_here
# BACKEND_PORT=3002

# 4. Start both the backend OMDb proxy (:3002) and Vite frontend
npm run dev
```

Open the printed localhost URL in your browser.

### Build for Production
```bash
npm run build
npm run server    # Terminal 1: Start backend OMDb proxy
npm run preview   # Terminal 2: Preview built frontend with /api proxy
```

---

## ✨ Features

- **Debounced Movie Search & Search Optimization**:
  - Custom `useDebounce` hook (450ms delay) prevents API spamming on rapid keystrokes.
  - Real-time telemetry pill shows `Debouncing (450ms)...`, `Querying OMDb...`, `Instant Cache Hit`, or `Debounced & Ready`.
  - In-memory `Map` cache (`searchCache` & `detailsCache`) stores responses by `query + type + year + page` and `imdbID` for zero-latency revisits.
  - `AbortController` automatically cancels stale in-flight HTTP requests.
- **Secure Backend OMDb Proxy (`server/index.js`)**:
  - Whitelists OMDb lookup parameters (`s`, `i`, `t`, `type`, `y`, `page`, `plot`) and injects `OMDB_API_KEY` solely on the server.
  - Zero API keys in frontend source, Vite build bundles, `localStorage`, or browser network URLs.
- **Movie Details Modal & Multi-Source Ratings**:
  - Full plot synopsis, Rated badge, Runtime, Release Date, Genre pills, Director, Writers, Cast/Actors, Language, Country, Box Office revenue, Awards callout, and IMDb / Rotten Tomatoes / Metacritic visual scorecards.
- **Resilient Poster Handling & Pagination**:
  - Lazy-loaded posters with skeleton shimmer and custom film-strip fallback artwork when `Poster === "N/A"`.
  - Full numbered pagination bar (`10` results per page) with First/Prev/Next/Last navigation.
- **Favorites — Add to and Select from**:
  - One-click heart button on cards and details modal, persisted in `localStorage`.
  - Quick-select Favorites strip on both the Search page and inside the Movie Details modal, plus a dedicated **Favorites** tab with local search and sorting.

---

## 📁 Project Structure

```
Assignment_10_Movie_Search_Application/
├── server/
│   ├── index.js                  # Node.js backend OMDb proxy (reads OMDB_API_KEY from .env)
│   └── dev.js                    # Launches backend proxy + Vite dev server together
├── src/
│   ├── api/
│   │   └── omdb.js               # Frontend client calling /api/omdb + in-memory cache
│   ├── components/
│   │   ├── FavoritesView.jsx     # Dedicated Favorites watchlist tab with sort & filter
│   │   ├── Header.jsx            # Top navigation bar & Favorites badge
│   │   ├── MovieCard.jsx         # Movie card with poster, rating badge & favorite toggle
│   │   ├── MovieDetailsModal.jsx # Full metadata modal + IMDb/RT/Metacritic scorecard
│   │   ├── MoviePoster.jsx       # Image loader with custom film-strip fallback artwork
│   │   ├── PaginationBar.jsx     # Page navigation bar (10 results per page)
│   │   └── SearchBar.jsx         # Debounced search input, type/year filters & telemetry
│   ├── hooks/
│   │   ├── useDebounce.js        # Custom keystroke debounce hook with live status flag
│   │   └── useLocalStorage.js    # Persistent state hook for favorites & search history
│   ├── App.jsx                   # Root application state & search/details coordinator
│   ├── index.css                 # Cinema dark-mode styles & responsive layout
│   └── main.jsx                  # React 19 entry point
├── .env                          # Backend-only secrets (gitignored)
├── .env.example                  # Template environment variables
├── index.html
├── package.json
├── vite.config.js
└── README.md
```
