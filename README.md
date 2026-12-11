# StockPilot - Fullstack Product Dashboard

A complete inventory dashboard built with **React + Redux** (frontend) and **Node.js + Express + MongoDB** (backend).
Login, products and users come from a **free live API (DummyJSON)**, and everything you create is stored in your own MongoDB.
If DummyJSON cannot be reached (no internet, firewall, proxy), the app **automatically falls back to bundled offline demo data**, so it always works.

---

## 1. Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, JavaScript, Redux Toolkit, React Router, Axios, Recharts, plain CSS (no Tailwind / Bootstrap), Vite |
| Backend | Node.js 18+, Express, Mongoose, JWT, Multer (image upload), Helmet, CORS, rate limiting |
| Database | MongoDB (local with Compass, or Atlas) |
| Free live API | DummyJSON (https://dummyjson.com): login verification, users, products |

## 2. Features

- Sign-in page: live validation, show/hide password, Caps Lock warning, remember me, shake animation, demo auto-fill
- Dashboard: 6 stat cards, category donut, price chart, stock chart, low-stock list, top rated, recent products, activity feed
- Products: MongoDB CRUD, debounced search, category and stock filters, sorting, pagination, details drawer, CSV export, import from DummyJSON
- Users: live users list, search, pagination, details popup
- Profile: edit details, avatar upload (JPG/PNG/WEBP, max 2 MB), activity log
- Settings: table density, rows per page, sidebar default, reduce motion, low-stock alerts and threshold, data import/export, live system status (the Appearance section was removed on purpose; the theme toggle is in the top bar)
- Light and dark theme, Ctrl + K global search, notification bell, toasts, skeleton loaders, hover animations
- Fully responsive: phone (drawer sidebar, table rows become cards), tablet, desktop
- **Offline fallback:** if DummyJSON is unreachable, login works with demo accounts and products/users load from bundled data

---

## 3. Setup, step by step

### What you need first
- Node.js **18.12 or newer** (`node -v`)
- MongoDB running locally (Compass is only a viewer, the MongoDB Server must be running) **or** a free MongoDB Atlas cluster

### Step 1: Prepare MongoDB
**Local:** make sure MongoDB Server is running. In Compass, connecting to `mongodb://127.0.0.1:27017` should show a green dot. You do not need to create the database; `product_dashboard` is created automatically on first write.

**Atlas:**
1. Create a free M0 cluster at https://www.mongodb.com/atlas
2. Database Access: create a user (use a simple password with letters and numbers only)
3. Network Access: add your IP (or `0.0.0.0/0` for testing)
4. Connect > Drivers: copy the connection string, replace `<db_password>`, and add the database name before the `?`:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/product_dashboard?retryWrites=true&w=majority`

### Step 2: Start the backend
```bash
cd backend
npm install
cp .env.example .env      # Windows: copy .env.example .env
# open .env and set MONGODB_URI and the two JWT secrets
npm run dev
```
Expected output:
```
MongoDB connected: 127.0.0.1/product_dashboard
Products collection was empty, imported 194 products from DummyJSON.
API server running: http://localhost:5000/api/health
```
(If DummyJSON is unreachable you will see a warning and 40 offline demo products are imported instead.)

Open `http://localhost:5000/api/health` and check for `"status":"ok"`.

### Step 3: Start the frontend (new terminal)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

### Step 4: Sign in
Demo account: username `emilys`, password `emilyspass` (the "Auto fill" button fills it for you).
When DummyJSON is offline, these demo accounts work: `emilys`, `michaelw`, `sophiab`, `jamesd`, `emmaj`, `oliviaw`, `alexanderj`, `avam`, `ethanm`, `isabellad`, `liamg`, `miat`. The password is always the username followed by `pass` (for example `michaelwpass`).

---

## 4. If DummyJSON cannot be reached (502 / "unreachable" message)

The backend now handles this itself: it falls back to offline demo data, shows an info toast after sign-in, and the Settings page shows **DummyJSON live API: Offline (demo data)**. The live API is retried automatically after one minute.

To make the live API work again, find the real cause:

1. Open `https://dummyjson.com/users/1` in your browser. If JSON shows, the internet is fine.
2. In the `backend` folder run:
   `node -e "fetch('https://dummyjson.com/users/1').then(r=>console.log('OK',r.status)).catch(e=>console.log('FAIL',e.cause||e))"`
3. Fix by result:

| Result | Fix |
|---|---|
| `OK 200` | Restart the backend |
| `ENOTFOUND` / `EAI_AGAIN` | DNS problem. Switch Wi-Fi or use a mobile hotspot |
| `ETIMEDOUT` / `ECONNRESET` | Firewall or network block. Try a mobile hotspot |
| `UNABLE_TO_VERIFY_LEAF_SIGNATURE` | Corporate SSL certificate. Ask IT for the root `.pem` and set `NODE_EXTRA_CA_CERTS` in `.env` (never disable certificate checks) |
| Needs a proxy | Set `HTTPS_PROXY=http://proxy-host:8080` in `backend/.env` and run `npm install` (uses the `undici` package) |
| `fetch is not a function` | Node is too old. Install Node 18 or newer |

Tip for the interview: try the full flow once on the venue-like network (or a hotspot) beforehand. Even if it is blocked, the offline fallback keeps the demo running.

---

## 5. Folder structure

```
fullstack-product-dashboard/
├── backend/
│   ├── server.js                       Entry: connect DB, auto-seed, start server
│   ├── .env.example                    Template for environment variables
│   ├── uploads/avatars/                Uploaded profile photos
│   └── src/
│       ├── app.js                      Express app: helmet, cors, routes, error handler
│       ├── config/env.js, db.js        Environment values, MongoDB connection
│       ├── routes/index.js             All API routes in one place
│       ├── middleware/                 authMiddleware (JWT check), errorHandler, uploadAvatar (multer)
│       ├── models/                     User, Product, ActivityLog (Mongoose schemas)
│       ├── validators/                 Server-side validation for auth, products, profile
│       ├── controllers/                auth, product, dashboard, user, profile logic
│       ├── services/                   dummyJsonService (external API + offline fallback), seedService, activityService
│       ├── data/                       fallbackUsers, fallbackProducts (offline demo data)
│       └── utils/                      ApiError, asyncHandler, tokens (JWT), helpers
└── frontend/
    ├── index.html                      Includes a tiny script that prevents a theme flash
    ├── vite.config.js                  Dev proxy: /api -> localhost:5000
    └── src/
        ├── main.jsx                    App start, Redux + Router + CSS imports
        ├── App.jsx                     All routes
        ├── api/                        axiosClient (token + auto refresh), services (one function per endpoint)
        ├── store/                      authSlice (session), uiSlice (theme, preferences, toasts)
        ├── hooks/                      useApiData, useDebounce, useClickOutside, useToast
        ├── utils/                      formatters, validators (form rules), tokenStorage
        ├── components/
        │   ├── common/                 Modal, Pagination, Toaster, ThemeToggle, Avatar, FormField ...
        │   ├── layout/                 AppLayout, Sidebar, Topbar, NotificationBell, CommandPalette, UserMenu
        │   ├── dashboard/              StatCard, DashboardCharts
        │   └── products/               ProductFormModal, ProductDetailsDrawer
        ├── pages/                      Login, Dashboard, Products, Users, Profile, Settings, NotFound
        └── styles/                     theme.css (colors, light/dark), base, controls, feedback, layout, one file per page
```

---

## 6. Technical flow

### Sign-in flow
1. `LoginPage.jsx` validates the form (username 3+ characters, no spaces; password 6+ characters)
2. `authSlice.loginUser` calls `POST /api/auth/login`
3. Backend `authController.login`: validate input, verify credentials with **DummyJSON `/auth/login`** (or the offline demo users if unreachable), upsert the user in MongoDB, issue our own JWT access (15 min) and refresh (7 days) tokens
4. The frontend stores the session in localStorage (remember me ON) or sessionStorage (OFF)
5. `axiosClient` adds `Authorization: Bearer <token>` to every request
6. When the token expires the API returns 401, `axiosClient` calls `POST /api/auth/refresh` once and retries the failed request. If refresh also fails the user is sent to the sign-in page.
7. Signing out increments `tokenVersion`, which invalidates all older refresh tokens

### Data flow
React page -> function in `api/services.js` -> Express route -> controller -> Mongoose (MongoDB) -> JSON response -> page state (`useApiData` hook).

---

## 7. API timeline: which API runs when

### A. External API (DummyJSON), called by the backend only

| When | DummyJSON endpoint | Why |
|---|---|---|
| Sign in | `POST /auth/login` | Verify username and password |
| Right after sign-in | `GET /users/:id` | Fetch phone, company, role (login still works if this fails) |
| First server start with an empty DB, or Settings > Import now | `GET /products?limit=0` | Import all products into MongoDB |
| Users page open / search / page change | `GET /users`, `GET /users/search` | Team directory |
| Dashboard load (cached 10 min) | `GET /users?limit=1` | Total users count |

If any of these cannot be reached, the bundled offline data is used instead.

### B. Our backend API (`/api/...`)

| When in the UI | Endpoint | What it does |
|---|---|---|
| Settings page / Re-check status | `GET /health` | Server, database and DummyJSON status |
| Sign in | `POST /auth/login` | Verify with DummyJSON and issue JWT |
| Token expired | `POST /auth/refresh` | New tokens (automatic) |
| Sign out | `POST /auth/logout` | Invalidate refresh tokens |
| Dashboard | `GET /dashboard/summary` | Stats, charts, lists (one MongoDB aggregation) |
| Bell icon (every page) | `GET /products/low-stock` | Low-stock alerts |
| Products page | `GET /products?page&limit&search&category&stock&sort&order` | Filtered list |
| Products filter dropdown and form | `GET /products/categories` | Category list |
| Add product | `POST /products` | Create |
| Edit product | `PUT /products/:id` | Update |
| Confirm delete | `DELETE /products/:id` | Delete |
| Export CSV | `GET /products/export` | CSV download |
| Settings > Import now | `POST /products/import` | Import from DummyJSON |
| Users page | `GET /users`, `GET /users/:id` | DummyJSON proxy |
| Ctrl + K search | `GET /products?search=` | Global product search |
| Profile page | `GET /profile/activity` | Activity log |
| Profile > Save | `PUT /profile` | Update details |
| Profile > camera icon | `POST /profile/avatar` | Upload photo |
| Settings > Save | `PUT /profile/preferences` | Save preferences |

Every route except login, refresh and health requires a JWT.

---

## 8. Quick functional guide

- **Sign in:** errors appear under each field. A wrong password shakes the card and shows a red alert. Login is limited to 20 attempts per 15 minutes.
- **Dashboard:** greeting, Refresh button, stat cards, charts and lists. The low-stock threshold comes from Settings.
- **Products:** filters live in the URL, so refreshing or sharing the link keeps the same view. Click a product name for the details drawer.
- **Users:** click a card for full details.
- **Profile:** the camera icon changes the photo. Saving updates both Redux and MongoDB.
- **Settings:** change values, then press "Save settings". Preferences are saved to your MongoDB account, so they follow you to other devices.

## 9. UI notes

- Theme: sun/moon button in the top bar (and on the sign-in page). The choice is remembered; the first visit follows the system theme. All colors come from CSS variables in `styles/theme.css`, including charts.
- Breakpoints: 1100px (tablet), 900px (sidebar becomes a drawer), 720px (table becomes cards), 640px (phone).
- Animations: page fade-up, stat card stagger, hover lift, sidebar slide, modal/drawer/toast entrance, skeleton shimmer. "Reduce motion" in Settings turns them off.

## 10. Interview talking points

1. **Architecture:** React SPA + REST API + MongoDB, JWT access/refresh tokens, a single-flight token refresh in the axios interceptor.
2. **Backend design:** routes -> controllers -> services are separate; central error handler; server-side validation; Helmet, CORS and rate limiting.
3. **Third-party integration:** DummyJSON login is verified by the backend, not the browser; the user is stored in MongoDB and we issue our own JWT. Network failures fall back to offline data, with a cooldown and optional proxy support.
4. **MongoDB:** one `$facet` aggregation powers the whole dashboard, text/category indexes, idempotent import with `bulkWrite` and `$setOnInsert` (user edits are never overwritten).
5. **Frontend:** Redux Toolkit for auth and UI state, custom hooks (`useApiData`, `useDebounce`), debounced search, URL-driven filters, skeletons and toasts.
6. **Security and UX:** protected routes, remember me (local vs session storage), upload validation on both client and server.

## 11. Deploying

- Backend: `NODE_ENV=production`, strong `JWT_*` secrets, `CLIENT_URL=https://your-frontend`
- Frontend: set `VITE_API_URL=https://your-backend/api` and `VITE_ASSET_URL=https://your-backend`, then `npm run build`
- Avatars are stored on local disk; on hosts like Render or Heroku use S3 or Cloudinary instead.

## 12. Troubleshooting

| Problem | Solution |
|---|---|
| `Could not connect to MongoDB` | Is MongoDB running? Is `MONGODB_URI` in `.env` correct? On Atlas, is your IP allowed? |
| Sign-in says "Could not connect to the server" | Is the backend running on port 5000? |
| "DummyJSON is unreachable" | See section 4. The offline fallback should already let you sign in with the demo accounts. |
| Products are empty | Settings > Import now |
| Port already in use | Change `PORT` in `.env` and the proxy target in `frontend/vite.config.js` |
| Avatar not showing | Backend must be running and `backend/uploads/avatars` must be writable |
| `.env` has no effect | The file must be named exactly `.env` and sit inside `backend/`. Restart the backend. |

Note: build output and test files are intentionally not included.
