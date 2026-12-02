# Assignment 9 — Blog Application using CRUD (Axios & JSON Server)

A full-stack **Multimedia Blog Application** built with **React 19**, **Axios**, and **JSON Server** (`db.json`) demonstrating complete RESTful **CRUD (Create, Read, Update, Delete)** operations, rich multimedia support (**text, multi-image galleries, and embedded HTML5/YouTube videos**), strict **1,000-word limit validation**, real-time **keyword search**, and comprehensive loading/error/empty-state handling.

---

## 🚀 Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- npm

### Quick Start (Recommended: Single Command)
`npm run dev` uses `concurrently` to launch **both** the **JSON Server REST API** (`http://localhost:3001`) and the **Vite React Client** (`http://localhost:5173`) simultaneously:

```bash
# 1. Navigate to the project directory
cd Assignment_9_Blog_Application

# 2. Install dependencies
npm install

# 3. Start both JSON Server (port 3001) and Vite (port 5173) concurrently
npm run dev
```

### Running JSON Server and Vite in Separate Terminals (Optional)
If you prefer to run the mock REST API and frontend client in two separate terminals:

```bash
# Terminal 1 — Start JSON Server watching db.json on port 3001
npm run server

# Terminal 2 — Start the Vite development server
npm run client
```

- **Frontend Application**: `http://localhost:5173`
- **JSON Server REST Endpoint**: `http://localhost:3001/blogs`

### Build for Production
```bash
npm run build
npm run preview
```

---

## ✨ Features & Assignment Specification Mapping

| Requirement | Implementation Details |
| :--- | :--- |
| **JSON Server & `db.json`** | Root [`db.json`](./db.json) contains the `blogs` collection persisted automatically on every create, edit, and delete operation. |
| **Axios CRUD Service Layer** | Centralized Axios client ([`src/api/blogApi.js`](./src/api/blogApi.js)) with request/response interceptors executing `GET /blogs`, `GET /blogs/:id`, `POST /blogs`, `PUT /blogs/:id`, and `DELETE /blogs/:id`. |
| **Add Blog (`POST /blogs`)** | Full-featured studio modal supporting title, excerpt, category, tags, author profile, cover image, dynamic inline image gallery, video URL, and live preview. |
| **Edit Blog (`PUT /blogs/:id`)** | Pre-populates all text and multimedia fields of any existing blog post and persists modifications back to `db.json` via Axios `PUT`. |
| **View Blog (`GET /blogs/:id`)** | Editorial reader view rendering Markdown-formatted sections, code blocks, author attribution, interactive image gallery with lightbox zoom, and embedded HTML5 `<video>` or YouTube/Vimeo `<iframe>` player. |
| **Delete Blog (`DELETE /blogs/:id`)** | Confirmation modal displaying the target resource ID and word count before executing `DELETE /blogs/:id` via Axios. |
| **1,000-Word Content Limit** | Live word count meter (`X / 1000 words`), reading-time calculator, dynamic progress bar (Emerald &rarr; Amber &rarr; Rose), 1-click **Test >1000 Word Limit** stress button, **Auto-Trim to 1,000 Words** helper, and strict form submission blocking when `wordCount > 1000`. |
| **Search Blog on a Keyword** | Real-time search bar matching keywords across blog **title, excerpt, full body text, author name, category, and tags**, paired with category pills, media type filters (`All Media`, `With Video`, `With Gallery`), and sorting. |
| **Error & Information Handling** | 1. **Loading Indicator**: Animated spinner banner + shimmer skeleton cards while Axios requests are in flight.<br>2. **API Error State**: High-visibility error diagnostic banner with a **Retry Axios Request** button, a **Simulate API Error** navbar toggle for instant grading verification, and an **Offline Backup Store** fallback.<br>3. **No Blogs Available State**: Dedicated empty state when the collection has 0 blogs or when a search query matches 0 articles. |

---

## 📖 How to Use & Test Guide

### 1. Inspecting Live Axios CRUD Traffic
Click the **API Log** button in the top navigation bar to open the **Axios HTTP Interceptor Log** drawer. Every `GET`, `POST`, `PUT`, and `DELETE` call against `http://localhost:3001/blogs` is logged in real time with HTTP status codes (`200 OK`, `201 Created`, `503 Simulated Outage`) and latency in milliseconds.

### 2. Creating a Blog Post & Testing the 1,000-Word Limit
1. Click **Publish Blog** in the top-right corner of the navbar.
2. Observe the sticky **Word Count Meter** (`X / 1000 words`) at the top of the editor modal.
3. Click the **Test >1000 Word Limit** button in the meter toolbar:
   - The editor populates 1,060 words.
   - The progress bar turns **Red (Exceeded)**, an alert banner appears, and the **Publish Blog Post (POST)** button is locked.
4. Click **Auto-Trim to 1,000 Words** to automatically trim the content back to exactly 1,000 words and re-enable submission.
5. Add or pick presets for **Cover Image**, **Inline Gallery Images**, and **Embedded Video** (HTML5 `.mp4` or YouTube embed), then click **Publish Blog Post (POST)**.

### 3. Viewing Multimedia Blogs (Text + Images + Video)
1. Click any blog card (or its **Read** button) to execute `GET /blogs/:id` and open the full editorial reader.
2. Scroll through the formatted prose, play the **Featured Video Stream** (HTML5 video player or YouTube embed), and click any image in the **Visual Architecture Gallery** to inspect it in the full-screen lightbox.

### 4. Updating & Deleting Blogs
- **Update (`PUT /blogs/:id`)**: Click the **Edit** icon on any blog card or **Edit Blog (PUT)** inside the article view, modify the title/content/media, and save.
- **Delete (`DELETE /blogs/:id`)**: Click the **Delete** icon on any blog card or **Delete Blog (DELETE)** inside the article view, then click **Confirm Delete** in the confirmation modal.

### 5. Testing Error & Empty States
- **Test API Error State**: Click **Simulate API Error** in the top navbar to trigger a simulated `503 Service Unavailable` failure and verify the error handling UI and **Retry Axios Request** flow.
- **Test "No Blogs Available" State**: On initial launch (when `db.json` has `"blogs": []`) or when a keyword search matches no posts, the app renders a clear empty state with a **Create First Blog Post** CTA.

---

## 🛠️ Tech Stack

- **React 19**: Functional components, custom state orchestration, memoized search & filter pipelines
- **Axios**: Dedicated REST client instance with request/response telemetry interceptors
- **JSON Server (`0.17.4`)**: Full RESTful mock backend persisting changes directly to `db.json`
- **Concurrently**: Parallel execution of `json-server` and `vite` via `npm run dev`
- **Lucide React**: Crisp technical iconography
- **Vanilla CSS**: Dark-mode editorial design system (`Plus Jakarta Sans`, `Newsreader`, and `JetBrains Mono`)

---

## 📁 Project Structure

```
Assignment_9_Blog_Application/
├── db.json                            # JSON Server database with 'blogs' collection
├── index.html                         # App entry HTML with Google Fonts
├── package.json                       # Scripts (dev, server, client, build) & dependencies
├── vite.config.js                     # Vite bundler configuration
└── src/
    ├── api/
    │   └── blogApi.js                 # Axios instance, interceptors & CRUD methods
    ├── components/
    │   ├── ApiInspectorDrawer.jsx     # Live Axios HTTP request & latency inspector
    │   ├── BlogCard.jsx               # Multimedia blog card with word count meter
    │   ├── BlogDetailView.jsx         # Full article view with video player & image lightbox
    │   ├── BlogEditorModal.jsx        # Add/Edit form with 1,000-word limit enforcer
    │   ├── DeleteConfirmModal.jsx     # Delete confirmation modal
    │   ├── Navbar.jsx                 # Sticky header with API status & error simulator
    │   ├── SearchFilterBar.jsx        # Keyword search, category pills & media filter
    │   └── StateBanners.jsx           # Loading skeleton, API error & empty states
    ├── data/
    │   └── seedBlogs.js               # Word counter utilities, media presets & seed backup
    ├── App.jsx                        # Main CRUD controller & search/filter engine
    ├── index.css                      # Editorial dark-mode stylesheet
    └── main.jsx                       # React 19 DOM root mount
```
